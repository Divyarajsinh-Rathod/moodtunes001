const express = require('express');
const { body } = require('express-validator');
const {
  createPlaylist,
  getPlaylists,
  getPlaylistById,
  updatePlaylist,
  addSongsToPlaylist,
  removeSongsFromPlaylist,
  deletePlaylist,
} = require('../controllers/playlistController');
const { protect, optionalAuth } = require('../middleware/auth');
const { validateRequest, validateObjectId } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Playlist name is required')
      .isLength({ max: 100 })
      .withMessage('Playlist name cannot exceed 100 characters'),
    body('songs').optional().isArray().withMessage('songs must be an array of song IDs'),
    body('status')
      .optional()
      .isIn(['draft', 'saved'])
      .withMessage('Status must be either "draft" or "saved"'),
    body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean'),
  ],
  validateRequest,
  createPlaylist
);

router.get('/', protect, getPlaylists);

router.get('/:id', optionalAuth, validateObjectId('id'), getPlaylistById);

router.put(
  '/:id',
  protect,
  validateObjectId('id'),
  [
    body('name')
      .optional()
      .trim()
      .notEmpty()
      .withMessage('Playlist name cannot be empty')
      .isLength({ max: 100 })
      .withMessage('Playlist name cannot exceed 100 characters'),
    body('songs').optional().isArray().withMessage('songs must be an array'),
    body('status')
      .optional()
      .isIn(['draft', 'saved'])
      .withMessage('Status must be either "draft" or "saved"'),
    body('isPublic').optional().isBoolean().withMessage('isPublic must be a boolean'),
  ],
  validateRequest,
  updatePlaylist
);

router.patch(
  '/:id/songs',
  protect,
  validateObjectId('id'),
  addSongsToPlaylist
);

router.delete(
  '/:id/songs',
  protect,
  validateObjectId('id'),
  [
    body('songIds')
      .isArray({ min: 1 })
      .withMessage('songIds must be a non-empty array'),
  ],
  validateRequest,
  removeSongsFromPlaylist
);

router.delete('/:id', protect, validateObjectId('id'), deletePlaylist);

module.exports = router;
