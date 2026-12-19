const mongoose = require('mongoose');
 
const ProjectSchema = new mongoose.Schema({
  userId: {
    type:     mongoose.Schema.Types.ObjectId,
    ref:      'User',
    required: true
  },
  title: {
    type:    String,
    default: 'Untitled Project',
    trim:    true
  },
  code: {
    type:    String,
    default: ''
  },
  language: {
    type:    String,
    default: 'javascript'
  }
}, { timestamps: true });
 
module.exports = mongoose.model('Project', ProjectSchema);
 
 
 