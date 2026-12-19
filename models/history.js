const mongoose = require('mongoose');
 
const HistorySchema = new mongoose.Schema({
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true
  },
  command: {
    type:     String,
    required: true,
    trim:     true
  },
  language: {
    type:    String,
    default: 'javascript'
  },
  generatedCode: {
    type:    String,
    default: ''
  }
}, { timestamps: true });
 
module.exports = mongoose.model('History', HistorySchema);
 
 