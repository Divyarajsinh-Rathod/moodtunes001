const mongoose = require('mongoose');
const History = require('../models/History');
const Song = require('../models/Song');

async function logPlay(req, res, next) {
  try {
    const { songId } = req.body;

    if (!songId || !mongoose.Types.ObjectId.isValid(songId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid songId is required',
        data: null,
      });
    }

    const updatedSong = await Song.findByIdAndUpdate(
      songId,
      { $inc: { plays: 1 } },
      { new: true }
    ).lean();

    if (!updatedSong) {
      return res.status(404).json({
        success: false,
        message: 'Song not found',
        data: null,
      });
    }

    const historyEntry = await History.create({
      user: req.user._id,
      song: updatedSong._id,
    });

    return res.status(201).json({
      success: true,
      message: 'Play logged successfully',
      data: {
        history: historyEntry,
        plays: updatedSong.plays,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { logPlay };
