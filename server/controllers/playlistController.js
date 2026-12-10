const mongoose = require('mongoose');
const Playlist = require('../models/Playlist');
const Song = require('../models/Song');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function filterValidObjectIds(ids = []) {
  if (!Array.isArray(ids)) return null;
  const invalid = ids.some((id) => !mongoose.Types.ObjectId.isValid(id));
  if (invalid) return null;
  return ids.map((id) => new mongoose.Types.ObjectId(id));
}

async function createPlaylist(req, res, next) {
  try {
    const { name, songs = [], mood = 'Mixed', isPublic = false, status = 'saved' } = req.body;

    const validSongIds = filterValidObjectIds(songs);
    if (validSongIds === null) {
      return res.status(400).json({
        success: false,
        message: 'One or more song IDs are invalid',
        data: null,
      });
    }

    let orderedExistingIds = [];
    if (validSongIds.length > 0) {
      const existingSongs = await Song.find({ _id: { $in: validSongIds } }).select('_id').lean();
      const existingSet = new Set(existingSongs.map((s) => s._id.toString()));
      orderedExistingIds = validSongIds.filter((id) => existingSet.has(id.toString()));
    }

    const playlist = await Playlist.create({
      name: name.trim(),
      owner: req.user._id,
      songs: orderedExistingIds,
      mood: mood ? mood.trim() : 'Mixed',
      isPublic: Boolean(isPublic),
      status: status === 'draft' ? 'draft' : 'saved',
    });

    const populated = await Playlist.findById(playlist._id)
      .populate('songs')
      .populate('owner', 'name email')
      .lean();

    return res.status(201).json({
      success: true,
      message: 'Playlist created successfully',
      data: populated,
    });
  } catch (err) {
    return next(err);
  }
}

async function getPlaylists(req, res, next) {
  try {
    const { q = '', status = '', mood = '', sort = 'updatedAt', order = 'desc' } = req.query;
    const parsedPage = parseInt(req.query.page, 10);
    const parsedLimit = parseInt(req.query.limit, 10);

    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 20;
    const skip = (page - 1) * limit;

    const filter = { owner: req.user._id };
    if (q && q.trim()) {
      const regex = new RegExp(escapeRegex(q.trim()), 'i');
      filter.$or = [{ name: regex }, { mood: regex }];
    }
    if (status && ['draft', 'saved'].includes(status.toLowerCase())) {
      filter.status = status.toLowerCase();
    }
    if (mood && mood.trim() && mood.toLowerCase() !== 'all') {
      filter.mood = new RegExp(`^${escapeRegex(mood.trim())}$`, 'i');
    }

    const allowedSortFields = ['updatedAt', 'createdAt', 'name'];
    const sortField = allowedSortFields.includes(sort) ? sort : 'updatedAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    const [playlists, total] = await Promise.all([
      Playlist.find(filter)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(limit)
        .populate('songs')
        .populate('owner', 'name email')
        .lean(),
      Playlist.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Playlists retrieved successfully',
      data: {
        playlists,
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

async function getPlaylistById(req, res, next) {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('songs')
      .populate('owner', 'name email')
      .lean();

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found',
        data: null,
      });
    }

    const isOwner =
      req.user &&
      playlist.owner &&
      playlist.owner._id.toString() === req.user._id.toString();

    if (!isOwner && !playlist.isPublic) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this playlist',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Playlist retrieved successfully',
      data: playlist,
    });
  } catch (err) {
    return next(err);
  }
}

async function updatePlaylist(req, res, next) {
  try {
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found',
        data: null,
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the playlist owner can update this playlist',
        data: null,
      });
    }

    const { name, songs, mood, isPublic, status } = req.body;

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Playlist name cannot be empty',
          data: null,
        });
      }
      playlist.name = name.trim();
    }

    if (songs !== undefined) {
      const validSongIds = filterValidObjectIds(songs);
      if (validSongIds === null) {
        return res.status(400).json({
          success: false,
          message: 'Invalid song IDs provided',
          data: null,
        });
      }
      if (validSongIds.length > 0) {
        const existingSongs = await Song.find({ _id: { $in: validSongIds } }).select('_id').lean();
        const existingSet = new Set(existingSongs.map((s) => s._id.toString()));
        playlist.songs = validSongIds.filter((id) => existingSet.has(id.toString()));
      } else {
        playlist.songs = [];
      }
    }

    if (mood !== undefined && typeof mood === 'string') {
      playlist.mood = mood.trim() || playlist.mood;
    }

    if (isPublic !== undefined) {
      playlist.isPublic = Boolean(isPublic);
    }

    if (status !== undefined) {
      if (!['draft', 'saved'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be "draft" or "saved"',
          data: null,
        });
      }
      playlist.status = status;
    }

    await playlist.save();

    const updated = await Playlist.findById(playlist._id)
      .populate('songs')
      .populate('owner', 'name email')
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Playlist updated successfully',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function addSongsToPlaylist(req, res, next) {
  try {
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found',
        data: null,
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the playlist owner can add songs',
        data: null,
      });
    }

    const rawIds = Array.isArray(req.body.songIds)
      ? req.body.songIds
      : req.body.songId
      ? [req.body.songId]
      : [];

    if (rawIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide songIds array or songId to add',
        data: null,
      });
    }

    const validIds = filterValidObjectIds(rawIds);
    if (validIds === null) {
      return res.status(400).json({
        success: false,
        message: 'One or more song IDs are invalid',
        data: null,
      });
    }

    const existingSongs = await Song.find({ _id: { $in: validIds } }).select('_id').lean();
    if (existingSongs.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No matching songs found to add',
        data: null,
      });
    }

    const existingIds = existingSongs.map((s) => s._id);

    const updated = await Playlist.findByIdAndUpdate(
      playlist._id,
      { $addToSet: { songs: { $each: existingIds } } },
      { new: true }
    )
      .populate('songs')
      .populate('owner', 'name email')
      .lean();

    return res.status(200).json({
      success: true,
      message: 'Songs added to playlist',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function removeSongsFromPlaylist(req, res, next) {
  try {
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found',
        data: null,
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the playlist owner can remove songs',
        data: null,
      });
    }

    const { songIds } = req.body;
    const validIds = filterValidObjectIds(songIds);
    if (!validIds || validIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'songIds must be a non-empty array of valid song IDs',
        data: null,
      });
    }

    const updated = await Playlist.findByIdAndUpdate(
      playlist._id,
      { $pull: { songs: { $in: validIds } } },
      { new: true }
    )
      .populate('songs')
      .populate('owner', 'name email')
      .lean();

    return res.status(200).json({
      success: true,
      message: `Removed ${validIds.length} song(s) from playlist`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

async function deletePlaylist(req, res, next) {
  try {
    const playlist = await Playlist.findById(req.params.id);
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found',
        data: null,
      });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: only the playlist owner can delete this playlist',
        data: null,
      });
    }

    await Playlist.findByIdAndDelete(playlist._id);

    return res.status(200).json({
      success: true,
      message: 'Playlist deleted successfully',
      data: { _id: playlist._id },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createPlaylist,
  getPlaylists,
  getPlaylistById,
  updatePlaylist,
  addSongsToPlaylist,
  removeSongsFromPlaylist,
  deletePlaylist,
};
