const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  artist: {
    type: String,
    required: [true, 'Artist is required'],
    trim: true,
  },
  album: {
    type: String,
    required: [true, 'Album is required'],
    trim: true,
  },
  genre: {
    type: String,
    required: [true, 'Genre is required'],
    trim: true,
  },
  language: {
    type: String,
    default: 'English',
    trim: true,
  },
  year: {
    type: Number,
    default: 2024,
  },
  isIndianStar: {
    type: Boolean,
    default: false,
  },
  isFullTrack: {
    type: Boolean,
    default: false,
  },
  imageUrl: {
    type: String,
    default: '',
    trim: true,
  },
  artistImageUrl: {
    type: String,
    default: '',
    trim: true,
  },
  videoUrl: {
    type: String,
    default: '',
    trim: true,
  },
  youtubeId: {
    type: String,
    default: '',
    trim: true,
  },
  moodTags: {
    type: [String],
    required: true,
    default: [],
  },
  duration: {
    type: Number,
    required: [true, 'Duration in seconds is required'],
    min: 1,
  },
  audioUrl: {
    type: String,
    required: [true, 'Audio URL is required'],
    trim: true,
  },
  color: {
    type: String,
    required: [true, 'Cover gradient color is required'],
    trim: true,
  },
  plays: {
    type: Number,
    default: 0,
    min: 0,
  },
});

songSchema.index({ moodTags: 1 });
songSchema.index({ title: 1 });

module.exports = mongoose.model('Song', songSchema);
