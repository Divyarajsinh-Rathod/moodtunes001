const express = require('express');
const { getMoods, getMoodSongs } = require('../controllers/moodController');

const router = express.Router();

router.get('/', getMoods);
router.get('/:moodName/songs', getMoodSongs);

module.exports = router;
