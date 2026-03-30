'use strict';

/* ══════════════════════════════════════════════════
   CONSTANTS
══════════════════════════════════════════════════ */
const GH_USER = 'noorahmadstudent2024-sketch';
const LANG_COLORS = {
  HTML: '#e34c26', CSS: '#563d7c', JavaScript: '#f1e05a',
  TypeScript: '#3178c6', Python: '#3572A5', Shell: '#89e051',
  Vue: '#41b883', React: '#61DAFB', Markdown: '#083fa1',
};

/* ══════════════════════════════════════════════════
   STATE (LocalStorage)
══════════════════════════════════════════════════ */
function ls(key, def) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : def; } catch { return def; }
}
function lsSave(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

/* ══════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════ */
const pageTitles = {
  dashboard: 'Dashboard', projects: 'Projects', tasks: 'Task Manager',
  github: 'GitHub Panel', skills: 'Skills Showcase', notes: 'Dev Notes',
  goals: 'Goal Tracker', portfolio: 'Portfolio',
};

function navigate(pageId) {
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const link = document.querySelector(`.nav-link[data-page="${pageId}"]`);
  const page = document.getElementById(`page-${pageId}`);
  if (link) link.classList.add('active');
  if (page) page.classList.add('active');
  document.getElementById('topbar-page').textContent = pageTitles[pageId] || pageId;

  // Lazy init per page
  if (pageId === 'github' && !window._ghLoaded) { loadGitHub(); window._ghLoaded = true; }
  if (pageId === 'skills') animateSkillBars();
  if (pageId === 'goals') renderGoals();
  if (pageId === 'portfolio') renderPortfolioProjects();
}

document.querySelectorAll('.nav-link[data-page]').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); navigate(link.dataset.page); });
});

document.querySelectorAll('[data-page-go]').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.pageGo));
});

/* ══════════════════════════════════════════════════
   SIDEBAR TOGGLE
══════════════════════════════════════════════════ */
const sidebar = document.getElementById('sidebar');
const main = document.getElementById('main');

document.getElementById('menu-btn').addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
  main.classList.toggle('expanded');
});

/* ══════════════════════════════════════════════════
   THEME TOGGLE
══════════════════════════════════════════════════ */
const html = document.documentElement;
const savedTheme = localStorage.getItem('db-theme') || 'dark';
html.setAttribute('data-theme', savedTheme);

document.getElementById('theme-btn').addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('db-theme', next);
  showToast(next === 'dark' ? '🌙 Dark Mode ON' : '☀️ Light Mode ON', 'info');
});

/* ══════════════════════════════════════════════════
   LIVE CLOCK & GREETING
══════════════════════════════════════════════════ */
function updateClock() {
  const now = new Date();
  const h = now.getHours();
  const greet = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  const greetEl = document.getElementById('greeting');
  if (greetEl) greetEl.textContent = `${greet}, Noor Ahmad 👋`;

  const timeEl = document.getElementById('live-time');
  if (timeEl) timeEl.textContent = `> ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}  //  ${now.toLocaleDateString('en-US', { weekday: 'long' })}`;

  const dateBadge = document.getElementById('date-badge');
  if (dateBadge) dateBadge.textContent = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

updateClock();
setInterval(updateClock, 1000);

/* ══════════════════════════════════════════════════
   DEV QUOTE API
══════════════════════════════════════════════════ */
async function fetchQuote() {
  const quotes = [
    { content: "First, solve the problem. Then, write the code.", author: "John Johnson" },
    { content: "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.", author: "Martin Fowler" },
    { content: "The best way to get a project done faster is to start sooner.", author: "Jim Highsmith" },
    { content: "Code is like humor. When you have to explain it, it's bad.", author: "Cory House" },
    { content: "Make it work, make it right, make it fast.", author: "Kent Beck" },
    { content: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
    { content: "It's not a bug – it's an undocumented feature.", author: "Anonymous Dev" },
  ];

  try {
    const res = await fetch('https://api.quotable.io/random?tags=technology|programming|success', { signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const data = await res.json();
      document.getElementById('quote-text').textContent = `"${data.content}"`;
      document.getElementById('quote-author').textContent = `— ${data.author}`;
      return;
    }
  } catch {}

  // Fallback
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  document.getElementById('quote-text').textContent = `"${q.content}"`;
  document.getElementById('quote-author').textContent = `— ${q.author}`;
}

/* ══════════════════════════════════════════════════
   WEEKLY ACTIVITY CHART
══════════════════════════════════════════════════ */
function initWeeklyChart() {
  const ctx = document.getElementById('weeklyChart').getContext('2d');
  const isDark = html.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#8B949E' : '#636C76';
  const gridColor = isDark ? 'rgba(48,54,61,0.8)' : 'rgba(208,215,222,0.5)';

  const grad = ctx.createLinearGradient(0, 0, 0, 180);
  grad.addColorStop(0, 'rgba(88,166,255,0.4)');
  grad.addColorStop(1, 'rgba(88,166,255,0)');

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Commits',
        data: [4, 8, 3, 12, 7, 5, 2],
        backgroundColor: 'rgba(88,166,255,0.7)',
        borderRadius: 5,
        borderSkipped: false,
      }, {
        label: 'Tasks',
        data: [5, 3, 7, 4, 6, 2, 1],
        backgroundColor: 'rgba(63,185,80,0.7)',
        borderRadius: 5,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { color: textColor, font: { size: 11, family: "'Fira Code', monospace" }, boxWidth: 10 } },
        tooltip: {
          backgroundColor: isDark ? '#161B22' : '#FFFFFF',
          titleColor: isDark ? '#E6EDF3' : '#1F2328',
          bodyColor: textColor,
          borderColor: isDark ? '#30363D' : '#D0D7DE',
          borderWidth: 1,
          padding: 10, cornerRadius: 8,
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: textColor, font: { size: 11 } } },
        y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } } }
      }
    }
  });
}

/* ══════════════════════════════════════════════════
   PROJECTS (KANBAN)
══════════════════════════════════════════════════ */
function getProjects() {
  return ls('db-projects', [
    { id: 'p1', title: 'Hospital Website', tags: ['HTML', 'CSS', 'JS'], deadline: '2026-04-15', progress: 100, status: 'done' },
    { id: 'p2', title: 'LMS Platform', tags: ['HTML', 'CSS', 'JS'], deadline: '2026-04-20', progress: 100, status: 'done' },
    { id: 'p3', title: 'Social Dashboard', tags: ['HTML', 'CSS', 'Chart.js'], deadline: '2026-04-30', progress: 90, status: 'inprogress' },
    { id: 'p4', title: 'DevBoard', tags: ['HTML', 'CSS', 'JS', 'API'], deadline: '2026-05-10', progress: 65, status: 'inprogress' },
    { id: 'p5', title: 'Portfolio v3', tags: ['HTML', 'CSS', 'JS'], deadline: '2026-05-25', progress: 20, status: 'todo' },
    { id: 'p6', title: 'Ecommerce UI', tags: ['React', 'CSS'], deadline: '2026-06-01', progress: 5, status: 'todo' },
  ]);
}

function saveProjects(projects) { lsSave('db-projects', projects); }

let draggedProjectId = null;

function renderKanban() {
  const projects = getProjects();
  ['todo', 'inprogress', 'done'].forEach(status => {
    const col = document.getElementById(`cards-${status}`);
    const count = document.getElementById(`count-${status}`);
    const items = projects.filter(p => p.status === status);
    if (count) count.textContent = items.length;
    if (!col) return;
    col.innerHTML = items.map(p => `
      <div class="proj-card" draggable="true" data-id="${p.id}"
           ondragstart="dragStart(event,'${p.id}')" ondragend="dragEnd(event)">
        <div class="proj-actions">
          <button class="proj-action-btn" onclick="deleteProject('${p.id}')">✕</button>
        </div>
        <div class="proj-title">${p.title}</div>
        <div class="proj-tags">${p.tags.map(t => `<span class="proj-tag">${t}</span>`).join('')}</div>
        <div class="proj-progress-wrap">
          <div class="proj-progress-bar"><div class="proj-progress-fill" style="width:${p.progress}%"></div></div>
        </div>
        <div class="proj-meta">
          <span>📅 ${p.deadline}</span>
          <span>${p.progress}%</span>
        </div>
      </div>
    `).join('') || `<div style="text-align:center;padding:20px;color:var(--text3);font-size:12px">Drop projects here</div>`;
  });
  updateDashboardStats();
}

function dragStart(e, id) {
  draggedProjectId = id;
  setTimeout(() => e.target.classList.add('dragging'), 0);
}

function dragEnd(e) { e.target.classList.remove('dragging'); }

function dropCard(e, newStatus) {
  e.preventDefault();
  if (!draggedProjectId) return;
  const projects = getProjects();
  const p = projects.find(p => p.id === draggedProjectId);
  if (p) {
    p.status = newStatus;
    if (newStatus === 'done') p.progress = 100;
    saveProjects(projects);
    renderKanban();
    showToast(`"${p.title}" moved to ${newStatus === 'inprogress' ? 'In Progress' : newStatus === 'done' ? 'Done' : 'To Do'}`, 'success');
  }
  draggedProjectId = null;
  document.querySelectorAll('.col-cards').forEach(c => c.classList.remove('drag-over'));
}

document.querySelectorAll('.col-cards').forEach(col => {
  col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('drag-over'); });
  col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
});

function deleteProject(id) {
  const projects = getProjects().filter(p => p.id !== id);
  saveProjects(projects);
  renderKanban();
  showToast('Project deleted', 'error');
}

document.getElementById('add-project-btn').addEventListener('click', () => {
  openModal('Add New Project', `
    <div class="form-group"><label class="form-label">Project Title</label><input class="form-input" id="new-proj-title" placeholder="My Awesome Project" /></div>
    <div class="form-group"><label class="form-label">Tech Stack (comma separated)</label><input class="form-input" id="new-proj-tags" placeholder="HTML, CSS, JavaScript" /></div>
    <div class="form-group"><label class="form-label">Deadline</label><input class="form-input" id="new-proj-deadline" type="date" /></div>
    <div class="form-group"><label class="form-label">Progress %</label><input class="form-input" id="new-proj-progress" type="number" min="0" max="100" value="0" /></div>
    <div class="form-group"><label class="form-label">Status</label>
      <select class="form-select" id="new-proj-status">
        <option value="todo">To Do</option>
        <option value="inprogress">In Progress</option>
        <option value="done">Done</option>
      </select>
    </div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="addProject()">Add Project</button>
    </div>
  `);
});

function addProject() {
  const title = document.getElementById('new-proj-title')?.value.trim();
  if (!title) { showToast('Please enter a project title', 'error'); return; }
  const tags = document.getElementById('new-proj-tags')?.value.split(',').map(t => t.trim()).filter(Boolean) || [];
  const deadline = document.getElementById('new-proj-deadline')?.value || 'No deadline';
  const progress = parseInt(document.getElementById('new-proj-progress')?.value || '0');
  const status = document.getElementById('new-proj-status')?.value || 'todo';
  const projects = getProjects();
  projects.push({ id: 'p' + Date.now(), title, tags, deadline, progress, status });
  saveProjects(projects);
  renderKanban();
  closeModal();
  showToast(`"${title}" added!`, 'success');
}

/* ══════════════════════════════════════════════════
   TASK MANAGER
══════════════════════════════════════════════════ */
function getTasks() {
  return ls('db-tasks', [
    { id: 't1', title: 'Fix navigation hover bug', priority: 'high', deadline: '2026-03-30', done: false },
    { id: 't2', title: 'Add Chart.js to analytics page', priority: 'medium', deadline: '2026-04-02', done: false },
    { id: 't3', title: 'Write README for hospital-website', priority: 'medium', deadline: '2026-04-01', done: false },
    { id: 't4', title: 'Push devboard to GitHub', priority: 'high', deadline: '2026-03-30', done: false },
    { id: 't5', title: 'Learn TypeScript basics', priority: 'low', deadline: '2026-04-15', done: false },
    { id: 't6', title: 'Portfolio update with new projects', priority: 'high', deadline: '2026-03-28', done: true },
  ]);
}

function saveTasks(tasks) { lsSave('db-tasks', tasks); }

let currentFilter = 'all';

function renderTasks() {
  const tasks = getTasks();
  const today = new Date().toISOString().split('T')[0];
  let filtered;
  if (currentFilter === 'active') filtered = tasks.filter(t => !t.done);
  else if (currentFilter === 'completed') filtered = tasks.filter(t => t.done);
  else if (currentFilter === 'overdue') filtered = tasks.filter(t => !t.done && t.deadline < today);
  else filtered = tasks;

  const list = document.getElementById('task-list');
  if (!list) return;

  if (!filtered.length) {
    list.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text3)">No tasks found 👌</div>`;
    return;
  }

  list.innerHTML = filtered.map(t => {
    const isOverdue = !t.done && t.deadline < today;
    return `
      <div class="task-item ${t.done ? 'completed' : ''}" id="task-${t.id}">
        <div class="task-check ${t.done ? 'done' : ''}" onclick="toggleTask('${t.id}')"></div>
        <div class="task-body">
          <div class="task-title">${t.title}</div>
          ${t.deadline ? `<div class="task-deadline ${isOverdue ? 'overdue' : ''}">📅 ${t.deadline}${isOverdue ? ' — OVERDUE' : ''}</div>` : ''}
        </div>
        <span class="priority-badge ${t.priority}">${t.priority}</span>
        <button class="task-del-btn" onclick="deleteTask('${t.id}')">✕</button>
      </div>
    `;
  }).join('');

  updateDashboardStats();
  renderDashboardTasks();
}

function toggleTask(id) {
  const tasks = getTasks();
  const t = tasks.find(t => t.id === id);
  if (t) {
    t.done = !t.done;
    saveTasks(tasks);
    renderTasks();
    showToast(t.done ? '✅ Task completed!' : 'Task marked active', t.done ? 'success' : 'info');
  }
}

function deleteTask(id) {
  saveTasks(getTasks().filter(t => t.id !== id));
  renderTasks();
  showToast('Task deleted', 'error');
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

document.getElementById('add-task-btn').addEventListener('click', () => {
  openModal('Add New Task', `
    <div class="form-group"><label class="form-label">Task Title</label><input class="form-input" id="new-task-title" placeholder="What needs to be done?" /></div>
    <div class="form-group"><label class="form-label">Priority</label>
      <select class="form-select" id="new-task-priority">
        <option value="high">🔴 High</option>
        <option value="medium" selected>🟡 Medium</option>
        <option value="low">🟢 Low</option>
      </select>
    </div>
    <div class="form-group"><label class="form-label">Deadline</label><input class="form-input" id="new-task-deadline" type="date" /></div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="addTask()">Add Task</button>
    </div>
  `);
});

function addTask() {
  const title = document.getElementById('new-task-title')?.value.trim();
  if (!title) { showToast('Please enter a task title', 'error'); return; }
  const priority = document.getElementById('new-task-priority')?.value || 'medium';
  const deadline = document.getElementById('new-task-deadline')?.value || '';
  const tasks = getTasks();
  tasks.unshift({ id: 't' + Date.now(), title, priority, deadline, done: false });
  saveTasks(tasks);
  renderTasks();
  closeModal();
  showToast('Task added!', 'success');
}

function renderDashboardTasks() {
  const tasks = getTasks().filter(t => !t.done).slice(0, 4);
  const el = document.getElementById('dashboard-tasks-preview');
  if (!el) return;
  if (!tasks.length) { el.innerHTML = `<div style="text-align:center;padding:20px;color:var(--text3)">No pending tasks 🎉</div>`; return; }
  el.innerHTML = tasks.map(t => `
    <div class="task-item" style="animation:none">
      <div class="task-check ${t.done ? 'done' : ''}" onclick="toggleTask('${t.id}');renderDashboardTasks()"></div>
      <div class="task-body"><div class="task-title">${t.title}</div></div>
      <span class="priority-badge ${t.priority}">${t.priority}</span>
    </div>
  `).join('');
}

/* ══════════════════════════════════════════════════
   DASHBOARD STATS
══════════════════════════════════════════════════ */
function updateDashboardStats() {
  const tasks = getTasks();
  const projects = getProjects();
  const today = new Date().toISOString().split('T')[0];

  const qsTasks = document.getElementById('qs-tasks');
  if (qsTasks) qsTasks.textContent = tasks.filter(t => !t.done && t.deadline === today).length;

  const qsProjects = document.getElementById('qs-projects');
  if (qsProjects) qsProjects.textContent = projects.filter(p => p.status === 'inprogress').length;

  const streak = ls('db-streak', { count: 0 });
  const qsStreak = document.getElementById('qs-streak');
  if (qsStreak) qsStreak.textContent = `${streak.count}🔥`;

  const streakDisplay = document.getElementById('streak-display');
  if (streakDisplay) streakDisplay.textContent = streak.count;
}

/* ══════════════════════════════════════════════════
   GITHUB PANEL
══════════════════════════════════════════════════ */
async function loadGitHub() {
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${GH_USER}`),
      fetch(`https://api.github.com/users/${GH_USER}/repos?sort=stars&per_page=6&type=public`)
    ]);

    if (userRes.ok) {
      const user = await userRes.json();
      renderGHProfile(user);
      const qsStars = document.getElementById('qs-stars');
      if (qsStars && user.public_repos) qsStars.textContent = user.public_repos;
    }

    if (reposRes.ok) {
      const repos = await reposRes.json();
      renderRepos(repos);
    }
  } catch {
    document.getElementById('gh-profile').innerHTML = `
      <div style="text-align:center;padding:20px;color:var(--text3)">
        <p>Could not load GitHub data. Check connection.</p>
        <a href="https://github.com/${GH_USER}" target="_blank" class="gh-btn" style="margin:10px auto;display:inline-flex">View on GitHub →</a>
      </div>`;
    renderReposStatic();
  }

  buildHeatmap();
}

function renderGHProfile(user) {
  const el = document.getElementById('gh-profile');
  el.innerHTML = `
    <div class="gh-user-info">
      <img src="${user.avatar_url}" alt="${user.login}" class="gh-avatar" />
      <div>
        <div class="gh-name">${user.name || user.login}</div>
        <div class="gh-login">@${user.login}</div>
        <div class="gh-bio">${user.bio || 'Frontend Developer from Karachi, Pakistan 🇵🇰'}</div>
        <div class="gh-stats">
          <div class="gh-stat"><div class="gh-stat-val">${user.public_repos}</div><div class="gh-stat-lbl">Repos</div></div>
          <div class="gh-stat"><div class="gh-stat-val">${user.followers}</div><div class="gh-stat-lbl">Followers</div></div>
          <div class="gh-stat"><div class="gh-stat-val">${user.following}</div><div class="gh-stat-lbl">Following</div></div>
        </div>
        <a href="${user.html_url}" target="_blank" class="gh-btn">
          <svg viewBox="0 0 24 24" fill="currentColor" style="width:14px;height:14px"><path d="M12 2C6.475 2 2 6.475 2 12C2 16.425 4.8625 20.1625 8.8375 21.4875C9.3375 21.575 9.525 21.275 9.525 21.0125C9.525 20.775 9.5125 19.9875 9.5125 19.15C7 19.6125 6.35 18.5375 6.15 17.975C6.0375 17.6875 5.55 16.8 5.125 16.5625C4.775 16.375 4.275 15.9125 5.1125 15.9C5.9 15.8875 6.4625 16.625 6.65 16.925C7.55 18.4375 8.9875 18.0125 9.5625 17.75C9.65 17.1 9.9125 16.6625 10.2 16.4125C7.975 16.1625 5.65 15.3 5.65 11.475C5.65 10.3875 6.0375 9.4875 6.675 8.7875C6.575 8.5375 6.225 7.5125 6.775 6.1375C6.775 6.1375 7.6125 5.875 9.525 7.1625C10.325 6.9375 11.175 6.825 12.025 6.825C12.875 6.825 13.725 6.9375 14.525 7.1625C16.4375 5.8625 17.275 6.1375 17.275 6.1375C17.825 7.5125 17.475 8.5375 17.375 8.7875C18.0125 9.4875 18.4 10.375 18.4 11.475C18.4 15.3125 16.0625 16.1625 13.8375 16.4125C14.2 16.725 14.5125 17.325 14.5125 18.2625C14.5125 19.6 14.5 20.675 14.5 21.0125C14.5 21.275 14.6875 21.5875 15.1875 21.4875C19.1625 20.1625 22 16.425 22 12C22 6.475 17.525 2 12 2Z"/></svg>
          View Full Profile
        </a>
      </div>
    </div>`;
}

function renderRepos(repos) {
  const grid = document.getElementById('repos-grid');
  if (!grid) return;
  grid.innerHTML = repos.map(r => `
    <a href="${r.html_url}" target="_blank" class="repo-card">
      <div class="repo-name">${r.name}</div>
      <div class="repo-desc">${r.description || 'No description available.'}</div>
      <div class="repo-meta">
        <div class="repo-lang">
          ${r.language ? `<span class="lang-dot" style="background:${LANG_COLORS[r.language] || '#8B949E'}"></span><span>${r.language}</span>` : ''}
        </div>
        <div class="repo-stars">⭐ ${r.stargazers_count}</div>
      </div>
    </a>
  `).join('');
}

function renderReposStatic() {
  const repos = [
    { name: 'hospital-website', description: 'Multi-page hospital website with appointments, doctors, departments.', html_url: 'https://github.com/' + GH_USER + '/hospital-website', language: 'HTML', stargazers_count: 0 },
    { name: 'lms-website', description: 'Learning Management System with courses, quiz, and instructor panels.', html_url: 'https://github.com/' + GH_USER + '/lms-website', language: 'HTML', stargazers_count: 0 },
    { name: 'social-dashboard', description: 'Social Media Dashboard with analytics, charts and platform stats.', html_url: 'https://github.com/' + GH_USER + '/social-dashboard', language: 'JavaScript', stargazers_count: 0 },
    { name: 'devboard', description: 'Personal Developer Dashboard - command center for daily dev work.', html_url: 'https://github.com/' + GH_USER + '/devboard', language: 'JavaScript', stargazers_count: 0 },
    { name: 'ecommerce', description: 'Modern ecommerce frontend with product listings and cart.', html_url: 'https://github.com/' + GH_USER, language: 'HTML', stargazers_count: 0 },
    { name: 'portfolio', description: 'Personal portfolio showcasing frontend development projects.', html_url: 'https://github.com/' + GH_USER, language: 'CSS', stargazers_count: 0 },
  ];
  renderRepos(repos);
}

function buildHeatmap() {
  const grid = document.getElementById('heatmap-grid');
  const monthsEl = document.getElementById('heatmap-months');
  if (!grid) return;

  const weeks = 52;
  const totalContribs = Math.floor(Math.random() * 300) + 400;
  document.getElementById('contrib-total').textContent = `${totalContribs} contributions`;

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - weeks * 7);

  let monthHtml = '';
  let lastMonth = -1;
  let gridHtml = '';
  let totalW = 0;

  for (let w = 0; w < weeks; w++) {
    gridHtml += '<div class="heatmap-week">';
    for (let d = 0; d < 7; d++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + w * 7 + d);
      const month = date.getMonth();
      const isWeekend = d === 5 || d === 6;
      const count = Math.random() < 0.3 ? 0 : Math.floor(Math.random() * (isWeekend ? 3 : 10));
      const opacity = count === 0 ? 0.1 : count < 3 ? 0.3 : count < 6 ? 0.6 : count < 9 ? 0.85 : 1;
      gridHtml += `<div class="h-cell" style="opacity:${opacity}" title="${date.toDateString()}: ${count} contributions"></div>`;

      if (d === 0 && month !== lastMonth) {
        monthHtml += `<span style="flex:1">${monthNames[month]}</span>`;
        lastMonth = month;
      }
    }
    gridHtml += '</div>';
    totalW++;
  }

  monthsEl.innerHTML = monthHtml;
  grid.innerHTML = gridHtml;
}

/* ══════════════════════════════════════════════════
   SKILLS
══════════════════════════════════════════════════ */
function animateSkillBars() {
  document.querySelectorAll('.skill-bar-fill').forEach(bar => {
    const pct = bar.dataset.pct;
    setTimeout(() => { bar.style.width = pct + '%'; }, 100);
  });
}

/* ══════════════════════════════════════════════════
   DEV NOTES
══════════════════════════════════════════════════ */
function getNotes() {
  return ls('db-notes', [
    {
      id: 'n1', title: 'Fetch API Pattern',
      code: `async function getData(url) {\n  try {\n    const res = await fetch(url);\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    return await res.json();\n  } catch (err) {\n    console.error(err);\n  }\n}`,
      lang: 'javascript', tag: 'API', date: '2026-03-28'
    },
    {
      id: 'n2', title: 'CSS Glassmorphism',
      code: `.glass {\n  background: rgba(255,255,255,0.1);\n  backdrop-filter: blur(10px);\n  border: 1px solid rgba(255,255,255,0.2);\n  border-radius: 12px;\n}`,
      lang: 'css', tag: 'CSS', date: '2026-03-27'
    },
    {
      id: 'n3', title: 'LocalStorage Helper',
      code: `const ls = {\n  get: (k, d) => JSON.parse(localStorage.getItem(k)) ?? d,\n  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),\n  del: (k) => localStorage.removeItem(k)\n};`,
      lang: 'javascript', tag: 'JavaScript', date: '2026-03-26'
    },
    {
      id: 'n4', title: 'CSS Counter Animation',
      code: `@keyframes countUp {\n  from { opacity: 0; transform: translateY(10px); }\n  to   { opacity: 1; transform: none; }\n}\n\n.counter { animation: countUp 0.5s ease; }`,
      lang: 'css', tag: 'CSS', date: '2026-03-25'
    },
  ]);
}

function saveNotes(notes) { lsSave('db-notes', notes); }

let noteFilter = 'all';
let noteSearch = '';

function renderNotes() {
  const notes = getNotes();
  const grid = document.getElementById('notes-grid');
  if (!grid) return;

  let filtered = notes;
  if (noteFilter !== 'all') filtered = filtered.filter(n => n.tag === noteFilter);
  if (noteSearch) filtered = filtered.filter(n => n.title.toLowerCase().includes(noteSearch) || n.code.toLowerCase().includes(noteSearch));

  if (!filtered.length) { grid.innerHTML = `<div style="color:var(--text3);padding:20px">No notes found.</div>`; return; }

  grid.innerHTML = filtered.map(n => `
    <div class="note-card">
      <div class="note-card-hdr">
        <div class="note-title">${n.title}</div>
        <span class="note-tag">${n.tag}</span>
      </div>
      <pre class="note-code language-${n.lang}"><code class="language-${n.lang}">${escHtml(n.code)}</code></pre>
      <div class="note-footer">
        <span class="note-date">📅 ${n.date}</span>
        <button class="note-del-btn" onclick="deleteNote('${n.id}')">🗑</button>
      </div>
    </div>
  `).join('');

  if (window.Prism) Prism.highlightAll();
}

function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function deleteNote(id) {
  saveNotes(getNotes().filter(n => n.id !== id));
  renderNotes();
  showToast('Note deleted', 'error');
}

document.getElementById('notes-search').addEventListener('input', e => {
  noteSearch = e.target.value.toLowerCase();
  renderNotes();
});

document.querySelectorAll('.tag-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    noteFilter = btn.dataset.tag;
    renderNotes();
  });
});

document.getElementById('add-note-btn').addEventListener('click', () => {
  openModal('New Dev Note', `
    <div class="form-group"><label class="form-label">Title</label><input class="form-input" id="new-note-title" placeholder="Note title" /></div>
    <div class="form-group"><label class="form-label">Tag</label>
      <select class="form-select" id="new-note-tag">
        <option value="JavaScript">JavaScript</option>
        <option value="CSS">CSS</option>
        <option value="API">API</option>
        <option value="Bug Fix">Bug Fix</option>
        <option value="Tip">Tip</option>
      </select>
    </div>
    <div class="form-group"><label class="form-label">Language</label>
      <select class="form-select" id="new-note-lang">
        <option value="javascript">JavaScript</option>
        <option value="css">CSS</option>
        <option value="markup">HTML</option>
      </select>
    </div>
    <div class="form-group"><label class="form-label">Code Snippet</label><textarea class="form-textarea" id="new-note-code" placeholder="// paste your code here" style="min-height:140px"></textarea></div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="addNote()">Save Note</button>
    </div>
  `);
});

function addNote() {
  const title = document.getElementById('new-note-title')?.value.trim();
  const code = document.getElementById('new-note-code')?.value.trim();
  if (!title || !code) { showToast('Please fill all fields', 'error'); return; }
  const tag = document.getElementById('new-note-tag')?.value || 'Tip';
  const lang = document.getElementById('new-note-lang')?.value || 'javascript';
  const notes = getNotes();
  notes.unshift({ id: 'n' + Date.now(), title, code, lang, tag, date: new Date().toISOString().split('T')[0] });
  saveNotes(notes);
  renderNotes();
  closeModal();
  showToast('Note saved!', 'success');
}

/* ══════════════════════════════════════════════════
   GOAL TRACKER
══════════════════════════════════════════════════ */
function getGoals() {
  return ls('db-goals', [
    { id: 'g1', title: 'Ship 3 Projects', target: 3, done: 3, period: 'weekly', color: '#58A6FF' },
    { id: 'g2', title: 'Learn TypeScript', target: 10, done: 4, period: 'weekly', color: '#E3B341' },
    { id: 'g3', title: 'Commit Daily', target: 7, done: 5, period: 'weekly', color: '#3FB950' },
    { id: 'g4', title: 'Complete 30 Tasks', target: 30, done: 18, period: 'monthly', color: '#D2A8FF' },
    { id: 'g5', title: 'Build 5 Websites', target: 5, done: 4, period: 'monthly', color: '#F78166' },
    { id: 'g6', title: 'Read 2 Tech Books', target: 2, done: 1, period: 'monthly', color: '#58A6FF' },
  ]);
}

function saveGoals(goals) { lsSave('db-goals', goals); }

let goalPeriod = 'weekly';

function renderGoals() {
  const goals = getGoals().filter(g => g.period === goalPeriod);
  const grid = document.getElementById('goals-grid');
  if (!grid) return;

  grid.innerHTML = goals.map(g => {
    const pct = Math.min(100, Math.round((g.done / g.target) * 100));
    const circ = 2 * Math.PI * 40; // r=40
    const offset = circ - (pct / 100) * circ;
    return `
      <div class="goal-card">
        <div class="goal-ring">
          <svg viewBox="0 0 100 100">
            <circle class="ring-bg" cx="50" cy="50" r="40"/>
            <circle class="ring-fill" cx="50" cy="50" r="40"
              stroke="${g.color}"
              stroke-dasharray="${circ}"
              stroke-dashoffset="${offset}"/>
          </svg>
          <div class="goal-pct-text">${pct}%</div>
        </div>
        <div class="goal-title">${g.title}</div>
        <div class="goal-meta">${g.done} / ${g.target} ${g.period === 'weekly' ? 'this week' : 'this month'}</div>
        <div style="display:flex;gap:8px">
          <button onclick="incrementGoal('${g.id}')" class="btn-primary" style="padding:4px 12px;font-size:11px">+1</button>
          <button onclick="deleteGoal('${g.id}')" class="goal-del">✕ Remove</button>
        </div>
      </div>
    `;
  }).join('') || `<div style="color:var(--text3);padding:30px">No ${goalPeriod} goals. Add one!</div>`;
}

function incrementGoal(id) {
  const goals = getGoals();
  const g = goals.find(g => g.id === id);
  if (g && g.done < g.target) { g.done++; saveGoals(goals); renderGoals(); }
  if (g && g.done >= g.target) showToast(`🎯 "${g.title}" completed!`, 'success');
}

function deleteGoal(id) {
  saveGoals(getGoals().filter(g => g.id !== id));
  renderGoals();
}

document.querySelectorAll('.gtab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.gtab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    goalPeriod = tab.dataset.period;
    renderGoals();
  });
});

document.getElementById('add-goal-btn').addEventListener('click', () => {
  openModal('Add New Goal', `
    <div class="form-group"><label class="form-label">Goal Title</label><input class="form-input" id="new-goal-title" placeholder="What do you want to achieve?" /></div>
    <div class="form-group"><label class="form-label">Target</label><input class="form-input" id="new-goal-target" type="number" min="1" value="7" /></div>
    <div class="form-group"><label class="form-label">Period</label>
      <select class="form-select" id="new-goal-period">
        <option value="weekly">Weekly</option>
        <option value="monthly">Monthly</option>
      </select>
    </div>
    <div class="modal-actions">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="addGoal()">Add Goal</button>
    </div>
  `);
});

function addGoal() {
  const title = document.getElementById('new-goal-title')?.value.trim();
  if (!title) { showToast('Please enter a goal title', 'error'); return; }
  const target = parseInt(document.getElementById('new-goal-target')?.value || '7');
  const period = document.getElementById('new-goal-period')?.value || 'weekly';
  const colors = ['#58A6FF', '#3FB950', '#E3B341', '#D2A8FF', '#F78166'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const goals = getGoals();
  goals.push({ id: 'g' + Date.now(), title, target, done: 0, period, color });
  saveGoals(goals);
  goalPeriod = period;
  document.querySelectorAll('.gtab').forEach(t => {
    t.classList.toggle('active', t.dataset.period === period);
  });
  renderGoals();
  closeModal();
  showToast('Goal added!', 'success');
}

/* ══════════════════════════════════════════════════
   STREAK
══════════════════════════════════════════════════ */
function getStreak() { return ls('db-streak', { count: 5, lastLog: '' }); }

document.getElementById('log-today-btn')?.addEventListener('click', () => {
  const today = new Date().toISOString().split('T')[0];
  const streak = getStreak();
  if (streak.lastLog === today) { showToast('Already logged today! 🔥', 'info'); return; }
  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().split('T')[0];
  streak.count = streak.lastLog === yStr ? streak.count + 1 : 1;
  streak.lastLog = today;
  lsSave('db-streak', streak);
  updateDashboardStats();
  const el = document.getElementById('streak-display');
  if (el) el.textContent = streak.count;
  showToast(`🔥 ${streak.count} day streak! Keep going!`, 'success');
});

/* ══════════════════════════════════════════════════
   PORTFOLIO
══════════════════════════════════════════════════ */
function renderPortfolioProjects() {
  const pfProjects = [
    { title: 'Hospital Website', desc: 'Full multi-page hospital with appointments, doctors, departments & emergency.', stack: ['HTML', 'CSS', 'JS'], live: 'https://hospital-eight-gold.vercel.app', repo: 'https://github.com/' + GH_USER + '/hospital-website' },
    { title: 'LMS Platform', desc: 'Learning Management System with course catalog, quizzes & instructor profiles.', stack: ['HTML', 'CSS', 'JS'], live: 'https://lms-ten-mauve.vercel.app', repo: 'https://github.com/' + GH_USER + '/lms-website' },
    { title: 'Social Dashboard', desc: 'Social media analytics dashboard with Chart.js graphs, platform stats & dark mode.', stack: ['HTML', 'CSS', 'Chart.js'], live: 'https://social-dashboard-khaki.vercel.app', repo: 'https://github.com/' + GH_USER + '/social-dashboard' },
    { title: 'DevBoard', desc: 'Personal developer command center with Kanban, tasks, GitHub panel & goal tracker.', stack: ['HTML', 'CSS', 'JS', 'API'], live: '#', repo: 'https://github.com/' + GH_USER + '/devboard' },
  ];

  const grid = document.getElementById('pf-projects-grid');
  if (!grid) return;
  grid.innerHTML = pfProjects.map(p => `
    <div class="pf-proj-card">
      <div class="pf-proj-title">${p.title}</div>
      <div class="pf-proj-desc">${p.desc}</div>
      <div class="pf-proj-stack">${p.stack.map(s => `<span class="stack-tag">${s}</span>`).join('')}</div>
      <div class="pf-proj-links">
        <a href="${p.live}" target="_blank" class="pf-proj-link live">🌐 Live</a>
        <a href="${p.repo}" target="_blank" class="pf-proj-link repo">📦 Repo</a>
      </div>
    </div>
  `).join('');
}

/* ══════════════════════════════════════════════════
   MODAL
══════════════════════════════════════════════════ */
function openModal(title, bodyHtml) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-overlay').classList.add('open');
  document.querySelector('#modal-body .form-input')?.focus();
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-overlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
});

document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* ══════════════════════════════════════════════════
   TOAST
══════════════════════════════════════════════════ */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/* ══════════════════════════════════════════════════
   GLOBAL SEARCH
══════════════════════════════════════════════════ */
document.getElementById('global-search').addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const q = e.target.value.trim().toLowerCase();
    if (!q) return;
    if ('dashboard'.includes(q)) navigate('dashboard');
    else if ('projects kanban'.includes(q)) navigate('projects');
    else if ('tasks'.includes(q)) navigate('tasks');
    else if ('github'.includes(q)) navigate('github');
    else if ('skills'.includes(q)) navigate('skills');
    else if ('notes'.includes(q)) navigate('notes');
    else if ('goals'.includes(q)) navigate('goals');
    else if ('portfolio'.includes(q)) navigate('portfolio');
    e.target.value = '';
  }
});

/* ══════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════ */
renderKanban();
renderTasks();
renderDashboardTasks();
renderNotes();
updateDashboardStats();
fetchQuote();
initWeeklyChart();
renderPortfolioProjects();

showToast('Welcome back, Noor Ahmad! 👋', 'success');
