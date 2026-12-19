const express = require('express');
const axios   = require('axios');
const { protect } = require('../middleware/auth');
const router  = express.Router();

const COMPILER_MAP = {
  python: 'python-3.14',
  java:   'openjdk-25',
  cpp:    'g++-15'
};

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

router.post('/', protect, async function (req, res) {
  const language = req.body.language;
  const code     = req.body.code;
  const input    = req.body.input || '';

  const compiler = COMPILER_MAP[language];
  if (!compiler) {
    return res.status(400).json({ success: false, message: 'Unsupported language for execution.' });
  }

  let attempt = 1;
  while (true) {
    try {
      const response = await axios.post(
        'https://api.onlinecompiler.io/api/run-code-sync/',
        { compiler: compiler, code: code, input: input },
        {
          headers: {
            'Authorization': process.env.COMPILER_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      );

      const result = response.data;

      return res.json({
        success: true,
        stdout: result.output,
        stderr: result.error,
        status: result.status,
        time: result.time,
        memory: result.memory
      });

    } catch (error) {
      const status = error.response && error.response.status;

      // The compiler API allows only 4 concurrent sync requests - a brief burst
      // can get a 429 even though the code itself is fine. Retry a couple of times.
      if (status === 429 && attempt < 3) {
        attempt++;
        await sleep(600 * attempt);
        continue;
      }

      console.error('Execute error:', error.response ? error.response.data : error.message);
      return res.status(500).json({
        success: false,
        message: status === 429
          ? 'The compiler is busy right now - please try again in a moment.'
          : 'Code execution failed.'
      });
    }
  }
});

module.exports = router;