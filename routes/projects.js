const express     = require('express');
const Project     = require('../models/project');
const { protect } = require('../middleware/auth');
const router      = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    res.json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 

router.post('/', protect, async (req, res) => {
  const { title, code, language } = req.body;
  try {
    const project = await Project.create({
      userId:   req.user._id,
      title:    title    || 'Untitled Project',
      code:     code     || '',
      language: language || 'javascript'
    });
    res.status(201).json({ success: true, message: 'Project saved!', project });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.put('/:id', protect, async (req, res) => {
  const { title, code, language } = req.body;
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { title, code, language },
      { new: true }
    );
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    res.json({ success: true, message: 'Project updated!', project });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 

router.delete('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!project) return res.status(404).json({ success: false, message: 'Project not found.' });
    res.json({ success: true, message: 'Project deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 
module.exports = router;