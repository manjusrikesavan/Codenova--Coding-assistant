const express     = require('express');
const axios       = require('axios');
const { protect } = require('../middleware/auth');
const router      = express.Router();

const OLLAMA_URL   = process.env.OLLAMA_URL   || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5-coder:1.5b';


// Warm-up: load the model into memory when the server starts, so the first
// real prompt does not have to wait for the model to load.
axios.post(OLLAMA_URL + '/api/generate',
  { model: OLLAMA_MODEL, prompt: 'hi', stream: false, keep_alive: '30m', options: { num_predict: 1 } },
  { timeout: 300000 })
  .then(function () { console.log('[Ollama] model ' + OLLAMA_MODEL + ' is loaded and ready'); })
  .catch(function () { console.log('[Ollama] warm-up skipped (Ollama not running or model not installed)'); });

const LANGUAGES = {
  javascript: 'JavaScript',
  python:     'Python',
  java:       'Java',
  cpp:        'C++',
  html:       'HTML',
  css:        'CSS'
};

// Removes ```lang fences if the model adds them anyway
function cleanCode(text) {
  let t = String(text || '').trim();
  const fenced = t.match(/```[a-zA-Z+]*\n([\s\S]*?)```/);
  if (fenced) t = fenced[1];
  return t.replace(/^```[a-zA-Z+]*\n?/, '').replace(/```\s*$/, '').trim();
}

// POST /api/generate   body: { prompt, language }
router.post('/', protect, async (req, res) => {
  try {
    const prompt   = String(req.body.prompt   || '').trim();
    const language = String(req.body.language || '').toLowerCase().trim();

    if (!prompt)                 return res.status(400).json({ success: false, message: 'Prompt is required.' });
    if (prompt.length > 500)     return res.status(400).json({ success: false, message: 'Prompt is too long (max 500 characters).' });
    if (!LANGUAGES[language])    return res.status(400).json({ success: false, message: 'Unsupported language.' });

    const langName = LANGUAGES[language];

    const ollamaRes = await axios.post(
      OLLAMA_URL + '/api/generate',
      {
        model:  OLLAMA_MODEL,
        stream: false,
        system: 'You are a coding assistant for beginners. Reply in exactly this format: ' +
                'the first line must start with "DESCRIPTION:" followed by ONE short sentence explaining what the code does. ' +
                'After that line write ONLY ' + langName + ' code with short comments. No markdown fences and no other text.',
        prompt: 'Write ' + langName + ' code for this request: ' + prompt,
        keep_alive: '30m',
        options: { temperature: 0.2, num_predict: 350, num_ctx: 2048 }
      },
      { timeout: 300000 }
    );

    let raw = String((ollamaRes.data && ollamaRes.data.response) || '');

    // Pull out the one-line description, then clean the code that is left
    let description = '';
    const dm = raw.match(/^[ \t]*DESCRIPTION:[ \t]*(.+)$/im);
    if (dm) {
      description = dm[1].replace(/[*`]/g, '').trim();
      raw = raw.replace(dm[0], '');
    }
    const code = cleanCode(raw);
    if (!description) description = 'Code generated for your request: ' + prompt.slice(0, 80);
    if (description.length > 200) description = description.slice(0, 197) + '...';
    if (!code) {
      return res.status(502).json({ success: false, message: 'The AI model returned an empty answer. Try rephrasing.' });
    }

    console.log('[Ollama] ' + OLLAMA_MODEL + ' generated ' + code.split('\n').length + ' lines of ' + language + ' for prompt: "' + prompt + '"');
    res.json({ success: true, code, description, language, model: OLLAMA_MODEL });

  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ECONNRESET') {
      return res.status(503).json({ success: false, message: 'Ollama is not running. Start it with "ollama serve" and try again.' });
    }
    if (err.response && err.response.status === 404) {
      return res.status(503).json({ success: false, message: 'Model "' + OLLAMA_MODEL + '" is not installed. Run: ollama pull ' + OLLAMA_MODEL });
    }
    if (err.code === 'ECONNABORTED') {
      return res.status(504).json({ success: false, message: 'The model took too long to answer. Try a shorter prompt.' });
    }
    console.error('Generate error:', err.message);
    res.status(500).json({ success: false, message: 'Code generation failed.' });
  }
});

module.exports = router;
