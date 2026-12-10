const express = require('express');
const { body } = require('express-validator');
const { logPlay } = require('../controllers/historyController');
const { protect } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  [body('songId').notEmpty().withMessage('songId is required')],
  validateRequest,
  logPlay
);

module.exports = router;
