const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
  topic: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    default: 'javascript'
  },
  question: {
    type: String,
    required: true
  },
  options: {
    type: [String],
    required: true
  },
  correctIndex: {
    type: Number,
    required: true
  }
});

module.exports = mongoose.model('Assessment', AssessmentSchema);