const express     = require('express');
const Stats       = require('../models/stats');
const { protect } = require('../middleware/auth');
const router      = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    let stats = await Stats.findOne({ userId: req.user._id });
    if (!stats) {
      stats = await Stats.create({ userId: req.user._id });
    }
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.put('/', protect, async (req, res) => {
  const { codeGenerated, linesGenerated } = req.body;
  try {
    const stats = await Stats.findOneAndUpdate(
      { userId: req.user._id },
      {
        $inc: { codeGenerated: codeGenerated || 0, linesGenerated: linesGenerated || 0 },
        $set: { lastVisit: new Date() }
      },
      { upsert: true, new: true }
    );
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 
module.exports = router;