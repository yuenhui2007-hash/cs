// Progress tracking using localStorage
const STORAGE_KEY = 'cs-learning-progress';
const HOURS_KEY = 'cs-learning-hours';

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

// ── Weekly Study Hours ──────────────────────────────────────────

function getWeeklyHours() {
  try {
    return JSON.parse(localStorage.getItem(HOURS_KEY)) || { goal: 5, actual: 0, weekStart: getWeekStart() };
  } catch {
    return { goal: 5, actual: 0, weekStart: getWeekStart() };
  }
}

function saveWeeklyHours(data) {
  localStorage.setItem(HOURS_KEY, JSON.stringify(data));
}

function getWeekStart() {
  const d = new Date();
  const day = d.getDay(); // 0 = Sunday
  const diff = d.getDate() - day;
  const start = new Date(d.setDate(diff));
  start.setHours(0, 0, 0, 0);
  return start.toISOString();
}

function isCurrentWeek(storedWeekStart) {
  return storedWeekStart === getWeekStart();
}

function setWeeklyGoal(hours) {
  const h = getWeeklyHours();
  h.goal = Math.max(0, Math.min(168, parseFloat(hours) || 0));
  if (!isCurrentWeek(h.weekStart)) {
    h.actual = 0;
    h.weekStart = getWeekStart();
  }
  saveWeeklyHours(h);
  updateStudyHoursUI();
}

function addStudyHours(hours) {
  const h = getWeeklyHours();
  if (!isCurrentWeek(h.weekStart)) {
    h.actual = 0;
    h.weekStart = getWeekStart();
  }
  h.actual += Math.max(0, parseFloat(hours) || 0);
  saveWeeklyHours(h);
  updateStudyHoursUI();
}

function setStudyHoursActual(hours) {
  const h = getWeeklyHours();
  h.actual = Math.max(0, parseFloat(hours) || 0);
  if (!isCurrentWeek(h.weekStart)) {
    h.weekStart = getWeekStart();
  }
  saveWeeklyHours(h);
  updateStudyHoursUI();
}

function updateStudyHoursUI() {
  const h = getWeeklyHours();
  if (!isCurrentWeek(h.weekStart)) {
    h.actual = 0;
    h.weekStart = getWeekStart();
    saveWeeklyHours(h);
  }

  const goalEl = document.getElementById('studyGoal');
  const actualEl = document.getElementById('studyActual');
  const barEl = document.getElementById('studyBar');
  const pctEl = document.getElementById('studyPct');
  const inputGoalEl = document.getElementById('inputGoal');
  const inputActualEl = document.getElementById('inputActual');

  if (goalEl) goalEl.textContent = h.goal;
  if (actualEl) actualEl.textContent = h.actual.toFixed(1);
  if (pctEl) pctEl.textContent = Math.min(100, Math.round((h.actual / h.goal) * 100)) + '%';
  if (barEl) {
    const pct = Math.min(100, Math.round((h.actual / h.goal) * 100));
    barEl.style.width = pct + '%';
    barEl.style.background = pct >= 100 ? '#34d399' : '#60a5fa';
  }
  if (inputGoalEl) inputGoalEl.value = h.goal;
  if (inputActualEl) inputActualEl.value = h.actual.toFixed(1);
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
document.addEventListener('DOMContentLoaded', () => {
  updateUI();
  updateStudyHoursUI();
});
