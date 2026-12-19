const mongoose = require('mongoose');
 
const StatsSchema = new mongoose.Schema({
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true,
    unique:   true
  },
  codeGenerated: {
    type:    Number,
    default: 0
  },
  linesGenerated: {
    type:    Number,
    default: 0
  },
  streak: {
    type:    Number,
    default: 0
  },
  lastVisit: {
    type:    Date,
    default: Date.now
  }
}, { timestamps: true });
 
module.exports = mongoose.model('Stats', StatsSchema);