const mongoose = require('mongoose');
const Playlist = require('../models/Playlist');
const History = require('../models/History');

async function getDashboardStats(req, res, next) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);

    const [playlistSummary, listeningCount, topMoods, topGenres, recentPlaysRaw] = await Promise.all([
      Playlist.aggregate([
        { $match: { owner: userId } },
        {
          $project: {
            songCount: { $size: { $ifNull: ['$songs', []] } },
            status: 1,
          },
        },
        {
          $group: {
            _id: null,
            totalPlaylists: { $sum: 1 },
            totalSongsSaved: { $sum: '$songCount' },
            savedPlaylists: {
              $sum: { $cond: [{ $eq: ['$status', 'saved'] }, 1, 0] },
            },
            draftPlaylists: {
              $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] },
            },
          },
        },
      ]),
      History.countDocuments({ user: userId }),
      History.aggregate([
        { $match: { user: userId } },
        {
          $lookup: {
            from: 'songs',
            localField: 'song',
            foreignField: '_id',
            as: 'songDoc',
          },
        },
        { $unwind: '$songDoc' },
        { $unwind: '$songDoc.moodTags' },
        {
          $group: {
            _id: '$songDoc.moodTags',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 6 },
        {
          $project: {
            _id: 0,
            mood: '$_id',
            count: 1,
          },
        },
      ]),
      History.aggregate([
        { $match: { user: userId } },
        {
          $lookup: {
            from: 'songs',
            localField: 'song',
            foreignField: '_id',
            as: 'songDoc',
          },
        },
        { $unwind: '$songDoc' },
        {
          $group: {
            _id: '$songDoc.genre',
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 6 },
        {
          $project: {
            _id: 0,
            genre: '$_id',
            count: 1,
          },
        },
      ]),
      History.find({ user: userId })
        .sort({ playedAt: -1 })
        .limit(10)
        .populate('song')
        .lean(),
    ]);

    const summary = playlistSummary[0] || {
      totalPlaylists: 0,
      totalSongsSaved: 0,
      savedPlaylists: 0,
      draftPlaylists: 0,
    };

    const recentPlays = recentPlaysRaw
      .filter((item) => item && item.song)
      .map((item) => ({
        _id: item._id,
        playedAt: item.playedAt,
        song: item.song,
      }));

    return res.status(200).json({
      success: true,
      message: 'Dashboard analytics retrieved successfully',
      data: {
        totalPlaylists: summary.totalPlaylists,
        totalSongsSaved: summary.totalSongsSaved,
        savedPlaylists: summary.savedPlaylists,
        draftPlaylists: summary.draftPlaylists,
        listeningCount,
        topMoods,
        topGenres,
        recentPlays,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboardStats };
