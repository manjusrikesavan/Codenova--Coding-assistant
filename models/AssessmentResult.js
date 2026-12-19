const mongoose = require('mongoose');

const AssessmentResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  topic: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  answers: [
    {
      questionId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment' },
      question:     { type: String },
      options:      [{ type: String }],
      selectedIndex:{ type: Number },
      correctIndex: { type: Number },
      isCorrect:    { type: Boolean }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('AssessmentResult', AssessmentResultSchema);