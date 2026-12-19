const express          = require('express');
const Assessment       = require('../models/assessment');
const AssessmentResult = require('../models/AssessmentResult');
const { protect }      = require('../middleware/auth');
const router           = express.Router();

router.get('/meta/topics', protect, async function (req, res) {
  try {
    const all = await Assessment.find({}, 'topic language');
    const map = {};
    all.forEach(function (q) {
      if (!map[q.topic]) map[q.topic] = new Set();
      map[q.topic].add(q.language);
    });
    const topics = Object.keys(map).sort().map(function (topic) {
      return { topic: topic, languages: Array.from(map[topic]).sort() };
    });
    return res.json({ success: true, topics: topics });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.get('/:topic', protect, async function (req, res) {
  try {
    const topic    = req.params.topic;
    const language = req.query.language;

    const query = { topic: topic };
    if (language) query.language = language;

    const questions = await Assessment.find(query);

    if (!questions.length) {
      return res.status(404).json({ success: false, message: 'No assessment found for this topic yet.' });
    }
    const safeQuestions = questions.map(function (q) {
      return { _id: q._id, question: q.question, options: q.options, language: q.language };
    });

    return res.json({ success: true, topic: topic, language: language || 'all', questions: safeQuestions });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});


router.post('/submit', protect, async function (req, res) {
  try {
    const topic   = req.body.topic;
    const answers = req.body.answers; 

    if (!topic || !answers || !answers.length) {
      return res.status(400).json({ success: false, message: 'Missing topic or answers.' });
    }

    const questionIds = answers.map(function (a) { return a.questionId; });
    const questions    = await Assessment.find({ _id: { $in: questionIds } });

    let score = 0;
    const answerDetails = [];

    questions.forEach(function (q) {
      const userAnswer = answers.find(function (a) { return a.questionId === String(q._id); });
      const selectedIndex = userAnswer ? userAnswer.selectedIndex : null;
      const isCorrect = selectedIndex === q.correctIndex;
      if (isCorrect) score++;

      answerDetails.push({
        questionId:   q._id,
        question:     q.question,
        options:      q.options,
        selectedIndex: selectedIndex,
        correctIndex:  q.correctIndex,
        isCorrect:     isCorrect
      });
    });

    const result = await AssessmentResult.create({
      userId:  req.user._id,
      topic:   topic,
      score:   score,
      total:   questions.length,
      answers: answerDetails
    });

    return res.json({
      success: true,
      score: score,
      total: questions.length,
      breakdown: answerDetails,
      result: result
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.get('/history/all', protect, async function (req, res) {
  try {
    const history = await AssessmentResult.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.json({ success: true, history: history });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});


router.get('/history/:id', protect, async function (req, res) {
  try {
    const attempt = await AssessmentResult.findOne({ _id: req.params.id, userId: req.user._id });
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found.' });
    }
    return res.json({ success: true, attempt: attempt });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;