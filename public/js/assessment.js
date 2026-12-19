var assessTopics   = [];   
var assessQuestions = [];
var assessAnswers   = {};  
var assessIndex     = 0;
var assessTopicsLoaded = false;

async function loadAssessmentTopics() {
  if (assessTopicsLoaded) return;
  var topicSel = document.getElementById('assessTopicSelect');
  var langSel  = document.getElementById('assessLangSelect');
  if (!topicSel || !langSel) return;

  try {
    var data = await apiCall('/assessment/meta/topics');
    assessTopics = data.topics || [];
    assessTopicsLoaded = true;

    if (!assessTopics.length) {
      document.getElementById('assessSetup').innerHTML =
        '<div class="assess-empty"><i class="fa-solid fa-circle-question"></i><br>No assessment questions available yet.</div>';
      return;
    }

    topicSel.innerHTML = assessTopics.map(function (t) {
      return '<option value="' + t.topic + '">' + t.topic.replace(/\b\w/g, function (c) { return c.toUpperCase(); }) + '</option>';
    }).join('');

    populateAssessLanguages();
    topicSel.onchange = populateAssessLanguages;

  } catch (error) {
    var el = document.getElementById('assessSetup');
    if (el) el.innerHTML = '<div class="assess-empty">Could not load assessment topics: ' + error.message + '</div>';
  }
}

function populateAssessLanguages() {
  var topicSel = document.getElementById('assessTopicSelect');
  var langSel  = document.getElementById('assessLangSelect');
  if (!topicSel || !langSel) return;

  var current = assessTopics.find(function (t) { return t.topic === topicSel.value; });
  var languages = current ? current.languages : [];

  langSel.innerHTML = languages.map(function (l) {
    return '<option value="' + l + '">' + l.toUpperCase() + '</option>';
  }).join('');
}

async function startAssessment() {
  var topic = document.getElementById('assessTopicSelect').value;
  var lang  = document.getElementById('assessLangSelect').value;
  if (!topic || !lang) return;

  var btn = document.getElementById('assessStartBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Loading...'; }

  try {
    var data = await apiCall('/assessment/' + encodeURIComponent(topic) + '?language=' + encodeURIComponent(lang));
    assessQuestions = data.questions || [];
    assessAnswers   = {};
    assessIndex     = 0;

    if (!assessQuestions.length) {
      showToast('No questions found for that combination.', true);
      return;
    }

    document.getElementById('assessSetup').style.display = 'none';
    document.getElementById('assessResult').style.display = 'none';
    document.getElementById('assessQuiz').style.display   = 'block';
    renderAssessQuestion();

  } catch (error) {
    showToast(error.message, true);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Start Assessment'; }
  }
}

function renderAssessQuestion() {
  var q = assessQuestions[assessIndex];
  var wrap = document.getElementById('assessQuiz');
  if (!q || !wrap) return;

  var selected = assessAnswers[q._id];

  var optionsHtml = q.options.map(function (opt, i) {
    var cls = 'quiz-option' + (selected === i ? ' selected' : '');
    return '<button class="' + cls + '" onclick="selectAssessOption(\'' + q._id + '\', ' + i + ')">' + opt + '</button>';
  }).join('');

  wrap.innerHTML =
    '<div class="quiz-card">' +
      '<div class="quiz-progress">Question ' + (assessIndex + 1) + ' of ' + assessQuestions.length + '</div>' +
      '<div class="quiz-question">' + q.question + '</div>' +
      '<div class="quiz-options">' + optionsHtml + '</div>' +
      '<div class="quiz-nav">' +
        '<button onclick="prevAssessQuestion()" ' + (assessIndex === 0 ? 'disabled' : '') + '>Back</button>' +
        (assessIndex === assessQuestions.length - 1
          ? '<button class="primary" onclick="submitAssessment()">Finish</button>'
          : '<button class="primary" onclick="nextAssessQuestion()">Next</button>') +
      '</div>' +
    '</div>';
}

function selectAssessOption(questionId, index) {
  assessAnswers[questionId] = index;
  renderAssessQuestion();
}

function nextAssessQuestion() {
  if (assessIndex < assessQuestions.length - 1) {
    assessIndex++;
    renderAssessQuestion();
  }
}

function prevAssessQuestion() {
  if (assessIndex > 0) {
    assessIndex--;
    renderAssessQuestion();
  }
}

async function submitAssessment() {
  var topic = document.getElementById('assessTopicSelect').value;
  var answers = Object.keys(assessAnswers).map(function (qid) {
    return { questionId: qid, selectedIndex: assessAnswers[qid] };
  });

  try {
    var data = await apiCall('/assessment/submit', 'POST', { topic: topic, answers: answers });

    document.getElementById('assessQuiz').style.display = 'none';
    renderAssessResult(data, topic);
    loadAssessmentHistory();

  } catch (error) {
    showToast(error.message, true);
  }
}

// Renders the final score plus a per-question correct/incorrect review.
function renderAssessResult(data, topic) {
  var resultEl = document.getElementById('assessResult');
  resultEl.style.display = 'block';

  var breakdown = data.breakdown || [];

  var reviewHtml = breakdown.map(function (b, i) {
    var optionsHtml = b.options.map(function (opt, idx) {
      var cls = 'quiz-option';
      if (idx === b.correctIndex) cls += ' correct';
      else if (idx === b.selectedIndex && !b.isCorrect) cls += ' incorrect';
      return '<button class="' + cls + '" disabled>' + opt + '</button>';
    }).join('');

    var status = b.isCorrect
      ? '<span style="color:#16A34A; font-weight:700;"><i class="fa-solid fa-circle-check"></i> Correct</span>'
      : '<span style="color:#DC2626; font-weight:700;"><i class="fa-solid fa-circle-xmark"></i> Incorrect</span>';

    return '<div class="quiz-card" style="text-align:left;">' +
             '<div class="quiz-progress">Question ' + (i + 1) + ' &middot; ' + status + '</div>' +
             '<div class="quiz-question">' + b.question + '</div>' +
             '<div class="quiz-options">' + optionsHtml + '</div>' +
           '</div>';
  }).join('');

  resultEl.innerHTML =
    '<div class="quiz-card quiz-result">' +
      '<div class="score-big">' + data.score + ' / ' + data.total + '</div>' +
      '<p>Here\'s how you did on <strong>' + topic + '</strong>.</p>' +
      '<div class="quiz-nav" style="justify-content:center; gap:12px;">' +
        '<button class="primary" onclick="resetAssessment()">Take Another</button>' +
      '</div>' +
    '</div>' +
    reviewHtml;
}

function resetAssessment() {
  document.getElementById('assessResult').style.display = 'none';
  document.getElementById('assessQuiz').style.display   = 'none';
  document.getElementById('assessSetup').style.display  = 'block';
}

async function loadAssessmentHistory() {
  var list = document.getElementById('assessHistoryList');
  if (!list) return;

  try {
    var data = await apiCall('/assessment/history/all');
    var history = data.history || [];

    if (!history.length) {
      list.innerHTML = '<div class="assess-empty">No attempts yet — take an assessment above.</div>';
      return;
    }

    list.innerHTML = history.map(function (h) {
      var time = new Date(h.createdAt).toLocaleString();
      return '<li onclick="viewPastAttempt(\'' + h._id + '\')" style="cursor:pointer;"><span>' + h.topic + '</span><span class="badge">' + h.score + '/' + h.total + '</span><span class="time">' + time + '</span></li>';
    }).join('');

  } catch (error) {
    list.innerHTML = '<div class="assess-empty">Could not load history.</div>';
  }
}

// Click a past attempt to see its full correct/incorrect breakdown again.
async function viewPastAttempt(id) {
  try {
    var data = await apiCall('/assessment/history/' + id);
    var attempt = data.attempt;

    document.getElementById('assessSetup').style.display = 'none';
    document.getElementById('assessQuiz').style.display   = 'none';

    renderAssessResult(
      { score: attempt.score, total: attempt.total, breakdown: attempt.answers },
      attempt.topic
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });

  } catch (error) {
    showToast(error.message, true);
  }
}