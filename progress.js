// Simple progress tracking using localStorage
const STORAGE_KEY = 'cs-learning-progress';

function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgress(progress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  updateUI();
}

function markDone(id) {
  const progress = getProgress();
  progress[id] = true;
  saveProgress(progress);

  const btn = document.getElementById('btn-' + id);
  if (btn) {
    btn.classList.add('done');
    btn.textContent = '✓ Done';
    btn.disabled = true;
  }
}

function isDone(id) {
  return !!getProgress()[id];
}

function updateUI() {
  const progress = getProgress();
  const doneIds = Object.keys(progress).filter(k => progress[k]);

  // Update buttons
  doneIds.forEach(id => {
    const btn = document.getElementById('btn-' + id);
    if (btn && !btn.classList.contains('done')) {
      btn.classList.add('done');
      btn.textContent = '✓ Done';
      btn.disabled = true;
    }
  });

  // Update path progress bars
  const paths = {
    programming: ['prog-variables', 'prog-datatypes', 'prog-input', 'prog-conditionals', 'prog-loops', 'prog-functions', 'prog-lists', 'prog-dicts', 'prog-files', 'prog-error', 'prog-modules', 'prog-project'],
    web: ['web-html', 'web-css', 'web-layout', 'web-responsive', 'web-js', 'web-dom', 'web-events', 'web-fetch', 'web-project', 'web-deploy'],
    data: ['data-arrays', 'data-lists', 'data-stacks', 'data-queues', 'data-sorting', 'data-searching', 'data-recursion', 'data-complexity'],
    ai: ['ai-what', 'ai-types', 'ai-data', 'ai-supervised', 'ai-unsupervised', 'ai-nn', 'ai-ml-project', 'ai-ethics']
  };

  Object.entries(paths).forEach(([path, lessons]) => {
    const done = lessons.filter(id => progress[id]).length;
    const pct = Math.round((done / lessons.length) * 100);
    const bar = document.getElementById('prog-' + path);
    if (bar) bar.style.width = pct + '%';
  });

  // Update hero stats
  const totalLessons = Object.values(paths).flat().length + 3; // +3 for intro items
  const completedModules = doneIds.length;
  const hoursContent = Math.round(totalLessons * 0.75);

  const elCompleted = document.getElementById('completedModules');
  const elTotal = document.getElementById('totalLessons');
  const elHours = document.getElementById('hoursContent');

  if (elCompleted) elCompleted.textContent = completedModules;
  if (elTotal) elTotal.textContent = totalLessons;
  if (elHours) elHours.textContent = hoursContent;
}

// Checkbox tracking
document.addEventListener('change', function(e) {
  if (e.target.matches('.check-list input[type="checkbox"]')) {
    const id = e.target.dataset.id;
    if (!id) return;
    const progress = getProgress();
    progress[id] = e.target.checked;
    saveProgress(progress);
  }
});

// Init on load
document.addEventListener('DOMContentLoaded', updateUI);
