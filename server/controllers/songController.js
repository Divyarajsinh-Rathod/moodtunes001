const Song = require('../models/Song');
const User = require('../models/User');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function getSongs(req, res, next) {
  try {
    const {
      q = '',
      genre = '',
      mood = '',
      language = '',
      artist = '',
      indianStars = '',
      sort = 'plays',
      order = 'desc',
    } = req.query;
    const parsedPage = parseInt(req.query.page, 10);
    const parsedLimit = parseInt(req.query.limit, 10);

    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 12;
    const skip = (page - 1) * limit;

    const filter = {};
    if (q && q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [{ title: regex }, { artist: regex }, { album: regex }, { genre: regex }];
    }
    if (genre && genre.trim() && genre.toLowerCase() !== 'all') {
      filter.genre = new RegExp(`^${escapeRegex(genre.trim())}$`, 'i');
    }
    if (mood && mood.trim() && mood.toLowerCase() !== 'all') {
      filter.moodTags = new RegExp(`^${escapeRegex(mood.trim())}$`, 'i');
    }
    if (language && language.trim() && language.toLowerCase() !== 'all') {
      filter.language = new RegExp(`^${escapeRegex(language.trim())}$`, 'i');
    }
    if (artist && artist.trim() && artist.toLowerCase() !== 'all') {
      filter.artist = new RegExp(escapeRegex(artist.trim()), 'i');
    }
    if (indianStars === 'true') {
      filter.isIndianStar = true;
    }

    const allowedSortFields = ['title', 'artist', 'plays', 'duration', 'year'];
    const sortField = allowedSortFields.includes(sort) ? sort : 'plays';
    const sortOrder = order === 'asc' ? 1 : -1;

    const [songs, total, genres, languages] = await Promise.all([
      Song.find(filter)
        .sort({ [sortField]: sortOrder, _id: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Song.countDocuments(filter),
      Song.distinct('genre'),
      Song.distinct('language'),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Songs retrieved successfully',
      data: {
        songs,
        genres: genres.filter(Boolean).sort(),
        languages: languages.filter(Boolean).sort(),
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function getArtists(req, res, next) {
  try {
    const pipeline = [
      { $sort: { plays: -1 } },
      {
        $group: {
          _id: '$artist',
          trackCount: { $sum: 1 },
          totalPlays: { $sum: '$plays' },
          isIndianStar: { $max: '$isIndianStar' },
          imageUrl: { $max: '$artistImageUrl' },
          fallbackImageUrl: { $max: '$imageUrl' },
          color: { $first: '$color' },
          genres: { $addToSet: '$genre' },
          languages: { $addToSet: '$language' },
          topSongs: { $push: '$$ROOT' },
        },
      },
      { $sort: { isIndianStar: -1, totalPlays: -1, _id: 1 } },
      {
        $project: {
          _id: 0,
          name: '$_id',
          trackCount: 1,
          totalPlays: 1,
          isIndianStar: 1,
          imageUrl: {
            $cond: [
              { $gt: [{ $strLenCP: { $ifNull: ['$imageUrl', ''] } }, 0] },
              '$imageUrl',
              '$fallbackImageUrl',
            ],
          },
          color: 1,
          genres: 1,
          languages: 1,
          topSongs: { $slice: ['$topSongs', 6] },
        },
      },
    ];

    const artists = await Song.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      message: 'Artists retrieved successfully',
      data: artists,
    });
  } catch (err) {
    return next(err);
  }
}

async function getLikedSongs(req, res, next) {
  try {
    const user = await User.findById(req.user._id).populate('likedSongs').lean();
    const songs = (user?.likedSongs || []).filter(Boolean);

    return res.status(200).json({
      success: true,
      message: 'Liked songs retrieved successfully',
      data: songs,
    });
  } catch (err) {
    return next(err);
  }
}

async function toggleLikeSong(req, res, next) {
  try {
    const songId = req.params.id;
    const song = await Song.findById(songId).lean();
    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found',
        data: null,
      });
    }

    const user = await User.findById(req.user._id);
    const exists = (user.likedSongs || []).some((id) => id.toString() === songId);

    let liked;
    if (exists) {
      user.likedSongs = user.likedSongs.filter((id) => id.toString() !== songId);
      liked = false;
    } else {
      user.likedSongs.unshift(song._id);
      liked = true;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: liked ? `Added "${song.title}" to Liked Songs` : `Removed "${song.title}" from Liked Songs`,
      data: {
        liked,
        likedSongs: user.likedSongs.map((id) => id.toString()),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getSongs, getArtists, getLikedSongs, toggleLikeSong };
