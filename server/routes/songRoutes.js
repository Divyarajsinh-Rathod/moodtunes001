const express = require('express');
const { getSongs, getArtists, getLikedSongs, toggleLikeSong } = require('../controllers/songController');
const { protect } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validate');

const router = express.Router();

router.get('/', getSongs);
router.get('/artists', getArtists);
router.get('/liked', protect, getLikedSongs);
router.post('/:id/like', protect, validateObjectId('id'), toggleLikeSong);

module.exports = router;
