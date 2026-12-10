const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Mood name is required'],
    unique: true,
    trim: true,
  },
  icon: {
    type: String,
    required: [true, 'Mood icon is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Mood description is required'],
    trim: true,
  },
});

module.exports = mongoose.model('Mood', moodSchema);
