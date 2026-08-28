// Progress tracking using localStorage
const STORAGE_KEY = 'cs-learning-progress';

function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function markLessonDone(lessonId) {
  const p = getProgress();
  p[lessonId] = { done: true, date: new Date().toISOString() };
  saveProgress(p);
  updateUI();
}

function isLessonDone(lessonId) {
  return !!getProgress()[lessonId]?.done;
}

function recordQuizScore(quizId, score, total) {
  const p = getProgress();
  if (!p.quizzes) p.quizzes = {};
  p.quizzes[quizId] = { score, total, date: new Date().toISOString() };
  saveProgress(p);
  updateUI();
}

function recordCodeRun() {
  const p = getProgress();
  p.codeRuns = (p.codeRuns || 0) + 1;
  saveProgress(p);
  updateUI();
}

function getCompletedLessons() {
  const p = getProgress();
  return Object.keys(p).filter(k => p[k].done).length;
}

function getAverageQuizScore() {
  const p = getProgress();
  if (!p.quizzes) return 0;
  const quizzes = Object.values(p.quizzes);
  if (quizzes.length === 0) return 0;
  const total = quizzes.reduce((sum, q) => sum + (q.score / q.total), 0);
  return Math.round((total / quizzes.length) * 100);
}

function getCodeRuns() {
  return getProgress().codeRuns || 0;
}

function updateUI() {
  // Update hero stats
  const completedEl = document.getElementById('completedModules');
  const quizEl = document.getElementById('quizScore');
  const runsEl = document.getElementById('codeRuns');

  if (completedEl) completedEl.textContent = getCompletedLessons();
  if (quizEl) quizEl.textContent = getAverageQuizScore() + '%';
  if (runsEl) runsEl.textContent = getCodeRuns();

  // Update progress bars on path cards
  const paths = {
    programming: ['prog-hello', 'prog-variables', 'prog-input', 'prog-ifelse', 'prog-loops', 'prog-functions', 'prog-lists', 'prog-dicts'],
    algorithms: ['algo-sorting', 'algo-searching', 'algo-big-o', 'algo-stacks', 'algo-queues', 'algo-recursion'],
    web: ['web-html', 'web-css', 'web-js', 'web-dom', 'web-events', 'web-fetch', 'web-project'],
    ai: ['ai-what', 'ai-ml', 'ai-perceptron', 'ai-training', 'ai-project']
  };

  for (const [path, lessons] of Object.entries(paths)) {
    const bar = document.getElementById('prog-' + path);
    if (bar) {
      const done = lessons.filter(l => isLessonDone(l)).length;
      const pct = Math.round((done / lessons.length) * 100);
      bar.style.width = pct + '%';
    }
  }

  // Update lesson checkboxes
  document.querySelectorAll('[data-lesson]').forEach(el => {
    const id = el.dataset.lesson;
    if (isLessonDone(id)) {
      el.classList.add('done');
      el.textContent = '✓ Completed';
    }
  });
}

// Initialize
document.addEventListener('DOMContentLoaded', updateUI);
