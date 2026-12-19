const express     = require('express');
const History     = require('../models/history');
const Stats       = require('../models/stats');
const { protect } = require('../middleware/auth');
const router      = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const history = await History.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, history });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/', protect, async (req, res) => {
  const { command, language, generatedCode } = req.body;
 
  if (!command) {
    return res.status(400).json({ success: false, message: 'Command is required.' });
  }
 
  try {
    const entry = await History.create({
      userId: req.user._id,
      command,
      language:      language      || 'javascript',
      generatedCode: generatedCode || ''
    });
 
   const linesCount = generatedCode ? generatedCode.split('\n').length : 0;
    await Stats.findOneAndUpdate(
      { userId: req.user._id },
      { $inc: { codeGenerated: 1, linesGenerated: linesCount }, $set: { lastVisit: new Date() } },
      { upsert: true, new: true }
    );
    
    res.status(201).json({ success: true, message: 'History saved.', entry });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 
router.delete('/', protect, async (req, res) => {
  try {
    await History.deleteMany({ userId: req.user._id });
    res.json({ success: true, message: 'History cleared.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 
module.exports = router;