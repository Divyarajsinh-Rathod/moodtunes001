const Mood = require('../models/Mood');
const Song = require('../models/Song');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

async function getMoods(req, res, next) {
  try {
    const [moods, counts] = await Promise.all([
      Mood.find({}).lean(),
      Song.aggregate([
        { $unwind: '$moodTags' },
        { $group: { _id: '$moodTags', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toLowerCase(), c.count]));
    const enrichedMoods = moods.map((mood) => ({
      ...mood,
      songCount: countMap.get(mood.name.toLowerCase()) || 0,
    }));

    return res.status(200).json({
      success: true,
      message: 'Moods retrieved successfully',
      data: enrichedMoods,
    });
  } catch (err) {
    return next(err);
  }
}

async function getMoodSongs(req, res, next) {
  try {
    const rawMoodName = (req.params.moodName || '').trim();
    if (!rawMoodName) {
      return res.status(400).json({
        success: false,
        message: 'Mood name is required',
        data: null,
      });
    }

    const moodRegex = new RegExp(`^${escapeRegex(rawMoodName)}$`, 'i');
    const mood = await Mood.findOne({ name: moodRegex }).lean();
    if (!mood) {
      return res.status(404).json({
        success: false,
        message: `Mood "${rawMoodName}" not found`,
        data: null,
      });
    }

    const parsedLimit = parseInt(req.query.limit, 10);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 12;
    const shouldShuffle = req.query.shuffle === 'true';

    let songs = await Song.find({ moodTags: moodRegex })
      .sort({ plays: -1, title: 1 })
      .limit(shouldShuffle ? 50 : limit)
      .lean();

    if (shouldShuffle) {
      songs = shuffleArray(songs).slice(0, limit);
    }

    return res.status(200).json({
      success: true,
      message: `Generated ${mood.name} playlist with ${songs.length} tracks`,
      data: {
        mood,
        songs,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getMoods, getMoodSongs };
