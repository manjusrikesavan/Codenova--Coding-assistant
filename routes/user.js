const express     = require('express');
const User        = require('../models/user');
const { protect } = require('../middleware/auth');
const router      = express.Router();

router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 
router.put('/profile', protect, async (req, res) => {
  const { name } = req.body;
  try {
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    await user.save();
    res.json({ success: true, message: 'Profile updated.', user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});
 
module.exports = router;