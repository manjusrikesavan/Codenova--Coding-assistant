const express = require('express');
const jwt     = require('jsonwebtoken');
const axios   = require('axios');
const User    = require('../models/user');
const Stats   = require('../models/stats');
const router  = express.Router();


function generateToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
async function createDefaultStats(userId) {
  await Stats.create({ userId });
}


router.post('/register', async function (req, res) {
  try {
    const name     = req.body.name;
    const email    = req.body.email;
    const password = req.body.password;
    const securityQuestion = req.body.securityQuestion;
    const securityAnswer   = req.body.securityAnswer;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please fill all fields.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }
    if (!securityQuestion || !securityAnswer) {
      return res.status(400).json({ success: false, message: 'Please select a security question and answer.' });
    }

    const existing = await User.findOne({ email: email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered. Please login.' });
    }

    const user = await User.create({
      name: name,
      email: email,
      password: password,
      securityQuestion: securityQuestion,
      securityAnswer: securityAnswer
    });
    await createDefaultStats(user._id);

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token: token,
      user: { id: user._id, name: user.name, email: user.email }
    });

  } catch (error) {
    console.error('Register error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

router.post('/login', async function (req, res) {
  try {
    const email    = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter email and password.' });
    }

    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.password) {
      return res.status(401).json({ success: false, message: 'This account uses Google Sign-in. Please use Google.' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    user.lastLogin = Date.now();
    await user.save();

    const stats = await Stats.findOne({ userId: user._id });
    if (stats) {
      const now       = new Date();
      const lastVisit = new Date(stats.lastVisit);
      const diffDays  = Math.floor((now - lastVisit) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        stats.streak = stats.streak + 1;
      } else if (diffDays > 1) {
        stats.streak = 1;
      }
      stats.lastVisit = now;
      await stats.save();
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      message: 'Login successful!',
      token: token,
      user: { id: user._id, name: user.name, email: user.email }
    });

  } catch (error) {
    console.error('Login error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});


router.post('/google', async function (req, res) {
  try {
    const googleToken = req.body.token;

    if (!googleToken) {
      return res.status(400).json({ success: false, message: 'Google token missing.' });
    }

    const response = await axios.get(
      'https://oauth2.googleapis.com/tokeninfo?id_token=' + googleToken
    );

    const googleId = response.data.sub;
    const email     = response.data.email;
    const name      = response.data.name;
    const picture   = response.data.picture;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Could not get email from Google.' });
    }

    let user = await User.findOne({ email: email });

    if (user) {
      if (!user.googleId) user.googleId = googleId;
      if (!user.avatar)   user.avatar   = picture;
      user.lastLogin = Date.now();
      await user.save();
    } else {
      user = await User.create({ name: name, email: email, googleId: googleId, avatar: picture, password: null });
      await createDefaultStats(user._id);
    }

    const token = generateToken(user._id);

    return res.json({
      success: true,
      message: 'Google login successful!',
      token: token,
      user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar }
    });

  } catch (error) {
    console.error('Google auth error:', error.message);
    return res.status(401).json({ success: false, message: 'Google authentication failed.' });
  }
});


router.post('/forgot-password', async function (req, res) {
  try {
    const email = req.body.email;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Please enter your email.' });
    }

    const user = await User.findOne({ email: email });

    if (!user || !user.securityQuestion) {
      return res.status(404).json({ success: false, message: 'No account found with a security question set up.' });
    }

    return res.json({ success: true, securityQuestion: user.securityQuestion });

  } catch (error) {
    console.error('Forgot password error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

router.post('/reset-password', async function (req, res) {
  try {
    const email       = req.body.email;
    const answer      = req.body.answer;
    const newPassword = req.body.password;

    if (!email || !answer || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please fill all fields.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    const isMatch = await user.matchSecurityAnswer(answer);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect answer.' });
    }

    user.password = newPassword;
    await user.save();

    return res.json({ success: true, message: 'Password reset successful! Please login.' });

  } catch (error) {
    console.error('Reset password error:', error.message);
    return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
});

module.exports = router;