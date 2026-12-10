const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    return res.status(400).json({
      success: false,
      message: firstError.msg || 'Validation failed',
      data: { errors: errors.array() },
    });
  }
  return next();
}

function validateObjectId(paramName = 'id') {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} identifier`,
        data: null,
      });
    }
    return next();
  };
}

module.exports = { validateRequest, validateObjectId };
