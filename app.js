let currentUser = null;

// ==== THEME ====
// Set up theme toggles for both login/registration and dashboard
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  // set toggle state for both login/dashboard
  if (window.themeToggle) themeToggle.classList.toggle("active", theme === "dark");
  if (window.themeToggleDashboard) themeToggleDashboard.classList.toggle("active", theme === "dark");
  if (window.themeToggle) themeToggle.querySelector('input') && (themeToggle.querySelector('input').checked = (theme === "dark"));
  if (window.themeToggleDashboard) themeToggleDashboard.querySelector('input') && (themeToggleDashboard.querySelector('input').checked = (theme === "dark"));
}
const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

// Theme toggle buttons
const themeToggle = document.getElementById('theme-toggle');
const themeToggleDashboard = document.getElementById('theme-toggle-dashboard');
if (themeToggle) {
  themeToggle.onclick = () => applyTheme(getCurrentTheme() === "light" ? "dark" : "light");
}
if (themeToggleDashboard) {
  themeToggleDashboard.onclick = () => applyTheme(getCurrentTheme() === "light" ? "dark" : "light");
}
function getCurrentTheme() {
  return document.documentElement.getAttribute('data-theme') === "dark" ? "dark" : "light";
}

// ==== AUTH ====
const loginToggle = document.getElementById('login-toggle');
const registerToggle = document.getElementById('register-toggle');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const loginError = document.getElementById('login-error');
const regError = document.getElementById('reg-error');
const authContainer = document.getElementById('auth-container');
const appScreen = document.getElementById('app-screen');
const userIdDisplay = document.getElementById('user-id-display');
const logoutBtn = document.getElementById('logout-btn');

function clearErrors() { loginError.textContent = ''; regError.textContent = ''; }
loginToggle.onclick = () => {
  loginToggle.classList.add('active'); registerToggle.classList.remove('active');
  loginForm.classList.add('active'); loginForm.hidden = false;
  registerForm.classList.remove('active'); registerForm.hidden = true;
  clearErrors();
};
registerToggle.onclick = () => {
  registerToggle.classList.add('active'); loginToggle.classList.remove('active');
  registerForm.classList.add('active'); registerForm.hidden = false;
  loginForm.classList.remove('active'); loginForm.hidden = true;
  clearErrors();
};

function simpleHash(str) { let h = 0; for (let i = 0; i < str.length; i++) { h = (h << 5) - h + str.charCodeAt(i); h |= 0; } return h.toString(); }
function loadUsers() { return JSON.parse(localStorage.getItem('users') || '{}'); }
function saveUsers(u) { localStorage.setItem('users', JSON.stringify(u)); }

registerForm.onsubmit = e => {
  e.preventDefault();
  const u = document.getElementById('reg-username').value.trim();
  const p = document.getElementById('reg-password').value;
  const c = document.getElementById('reg-password-confirm').value;
  const users = loadUsers();
  if (u.length < 3) return regError.textContent = 'Username too short';
  if (p.length < 6) return regError.textContent = 'Password too short';
  if (p !== c) return regError.textContent = 'Passwords do not match';
  if (users[u]) return regError.textContent = 'Username exists';
  users[u] = simpleHash(p); saveUsers(users);
  regError.textContent = 'Registered! Please login.'; registerForm.reset(); loginToggle.click();
};

loginForm.onsubmit = e => {
  e.preventDefault();
  const u = document.getElementById('login-username').value.trim();
  const p = document.getElementById('login-password').value;
  const users = loadUsers();
  if (!users[u] || users[u] !== simpleHash(p)) return loginError.textContent = 'Invalid login';
  currentUser = u;
  userIdDisplay.textContent = `Logged in as: ${currentUser}`;
  authContainer.style.display = 'none';
  appScreen.style.display = 'block';
  if (themeToggleDashboard) themeToggleDashboard.classList.toggle("active", getCurrentTheme() === "dark");
  loadAppData();
};

logoutBtn.onclick = () => {
  currentUser = null;
  appScreen.style.display = 'none';
  authContainer.style.display = 'block';
};

// ==== Storage Helpers ====
function saveList(key, list) { if (!currentUser) return; localStorage.setItem(currentUser + '_' + key, JSON.stringify(list)); }
function loadList(key) { if (!currentUser) return []; return JSON.parse(localStorage.getItem(currentUser + '_' + key) || '[]'); }

// ==== TIMETABLE ====
const timetableGrid = document.getElementById('timetable-grid');
const timeHourSelect = document.getElementById('time-hour');
const timetableForm = document.getElementById('timetable-form');
let timetableData = [];
for (let h = 8; h <= 18; h++) {
  let opt = document.createElement('option');
  opt.value = h; opt.textContent = `${h}:00 - ${h + 1}:00`;
  timeHourSelect.appendChild(opt);
}
function renderTimetable() {
  timetableData = loadList('timetable');
  timetableGrid.innerHTML = '';
  for (let h = 8; h <= 18; h++) {
    const entry = timetableData.find(e => e.hour == h);
    const block = document.createElement('div');
    block.className = 'timetable-block';
    block.textContent = `${h}:00 - ${h + 1}:00 : ${entry ? entry.subject : 'Free'}`;
    block.onclick = () => {
      const next = timetableData.find(e => e.hour == (h + 1));
      if (entry && next && next.subject === entry.subject) {
        timetableData = timetableData.filter(e => e.hour != (h + 1));
        saveList('timetable', timetableData); renderTimetable();
      }
    };
    timetableGrid.appendChild(block);
  }
}
if (timetableForm) {
  timetableForm.onsubmit = e => {
    e.preventDefault();
    const hour = parseInt(timeHourSelect.value);
    const subj = document.getElementById('subject').value.trim();
    timetableData = timetableData.filter(e => e.hour !== hour);
    timetableData.push({ hour, subject: subj });
    saveList('timetable', timetableData); renderTimetable(); timetableForm.reset();
  };
}

// ==== HOMEWORK ====
const homeworkList = document.getElementById('homework-list');
const homeworkForm = document.getElementById('homework-form');
const alerts = document.getElementById('alerts');
let homeworkData = [];
if (homeworkForm) {
  homeworkForm.onsubmit = e => {
    e.preventDefault();
    const desc = document.getElementById('hw-desc').value;
    const due = document.getElementById('hw-due').value;
    homeworkData.push({ desc, due, completed: false });
    saveList('homework', homeworkData);
    renderHomework(); homeworkForm.reset();
  };
}
function renderHomework() {
  homeworkData = loadList('homework'); homeworkList.innerHTML = ''; let msgs = [];
  homeworkData.forEach((e, i) => {
    const dueDate = new Date(e.due);
    const li = document.createElement('li');
    if (e.completed) li.classList.add('completed');

    const span = document.createElement('span');
    span.textContent = `${e.desc} - Due: ${dueDate.toLocaleDateString()}`;
    li.appendChild(span);

    const btnComplete = document.createElement('button');
    btnComplete.textContent = e.completed ? 'Undo' : 'Complete';
    btnComplete.className = 'btn-mini complete-btn';
    btnComplete.onclick = () => {
      homeworkData[i].completed = !homeworkData[i].completed;
      saveList('homework', homeworkData);
      renderHomework();
    };
    li.appendChild(btnComplete);

    const btnDelete = document.createElement('button');
    btnDelete.textContent = 'Delete';
    btnDelete.className = 'btn-mini delete-btn';
    btnDelete.onclick = () => {
      homeworkData.splice(i, 1);
      saveList('homework', homeworkData);
      renderHomework();
    };
    li.appendChild(btnDelete);

    homeworkList.appendChild(li);

    let tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
    if (dueDate.toDateString() === tmr.toDateString()) { msgs.push(`${e.desc} due tomorrow!`); }
  });
  if (alerts) {
    if (msgs.length) { alerts.style.display = 'block'; alerts.innerHTML = msgs.join('<br>'); }
    else { alerts.style.display = 'none'; alerts.innerHTML = ''; }
  }
}

// ==== EXAMS ====
const examList = document.getElementById('exam-list');
const examForm = document.getElementById('exam-form');
let examData = [];
if (examForm) {
  examForm.onsubmit = e => {
    e.preventDefault();
    const desc = document.getElementById('exam-desc').value;
    const date = document.getElementById('exam-date').value;
    examData.push({ desc, date, completed: false });
    saveList('exams', examData); renderExams(); examForm.reset();
  };
}
function renderExams() {
  examData = loadList('exams'); examList.innerHTML = '';
  examData.forEach((e, i) => {
    const li = document.createElement('li');
    if (e.completed) li.classList.add('completed');

    const span = document.createElement('span');
    span.textContent = `${e.desc} - ${new Date(e.date).toLocaleDateString()}`;
    li.appendChild(span);

    const btnComplete = document.createElement('button');
    btnComplete.textContent = e.completed ? 'Undo' : 'Complete';
    btnComplete.className = 'btn-mini complete-btn';
    btnComplete.onclick = () => {
      examData[i].completed = !examData[i].completed;
      saveList('exams', examData);
      renderExams();
    };
    li.appendChild(btnComplete);

    const btnDelete = document.createElement('button');
    btnDelete.textContent = 'Delete';
    btnDelete.className = 'btn-mini delete-btn';
    btnDelete.onclick = () => {
      examData.splice(i, 1);
      saveList('exams', examData);
      renderExams();
    };
    li.appendChild(btnDelete);

    examList.appendChild(li);
  });
}

// ==== NOTES ====
const noteList = document.getElementById('note-list');
const noteForm = document.getElementById('note-form');
let noteData = [];
if (noteForm) {
  noteForm.onsubmit = e => {
    e.preventDefault();
    const text = document.getElementById('note-text').value.trim();
    if (!text) return;
    noteData.push({ text, completed: false });
    saveList('notes', noteData);
    renderNotes();
    noteForm.reset();
  };
}
function renderNotes() {
  noteData = loadList('notes'); noteList.innerHTML = '';
  noteData.forEach((note, index) => {
    const li = document.createElement('li');
    if (note.completed) li.classList.add('completed');

    const span = document.createElement('span');
    span.textContent = note.text;
    li.appendChild(span);

    const btnComplete = document.createElement('button');
    btnComplete.textContent = note.completed ? 'Undo' : 'Complete';
    btnComplete.className = 'btn-mini complete-btn';
    btnComplete.onclick = () => {
      noteData[index].completed = !noteData[index].completed;
      saveList('notes', noteData);
      renderNotes();
    };
    li.appendChild(btnComplete);

    const btnDelete = document.createElement('button');
    btnDelete.textContent = 'Delete';
    btnDelete.className = 'btn-mini delete-btn';
    btnDelete.onclick = () => {
      noteData.splice(index, 1);
      saveList('notes', noteData);
      renderNotes();
    };
    li.appendChild(btnDelete);

    noteList.appendChild(li);
  });
}

// ==== LOAD ALL ====
function loadAppData() {
  renderTimetable(); renderHomework(); renderExams(); renderNotes();
}

// ==== INIT: theme sync for toggles ====
function ensureThemeState() {
  const theme = getCurrentTheme();
  if (themeToggle) themeToggle.classList.toggle("active", theme === "dark");
  if (themeToggleDashboard) themeToggleDashboard.classList.toggle("active", theme === "dark");
}
ensureThemeState();
