
(function () {
  'use strict';

  /* --------------------------------------------------
     1. CONSTANTS & MOTIVATIONAL QUOTES (30 QUOTES)
     -------------------------------------------------- */
  const MOTIVATIONAL_QUOTES = [
    "You don't have to do everything today.",
    "Small progress is still progress.",
    "Your future self will thank you.",
    "Consistency beats perfection.",
    "Start where you are.",
    "Focus on being productive instead of busy.",
    "Action is the foundational key to all success.",
    "Believe you can and you're halfway there.",
    "Rest is a part of productivity.",
    "Done is better than perfect.",
    "Make today count.",
    "Your energy is your most valuable resource.",
    "One task at a time.",
    "Little by little, a little becomes a lot.",
    "Doubt kills more dreams than failure ever will.",
    "Be gentle with yourself; you are doing your best.",
    "Clear space, clear mind.",
    "Build momentum with simple wins.",
    "Quality over quantity in everything.",
    "Trust the process.",
    "Every day is a fresh beginning.",
    "Focus on the step in front of you, not the whole staircase.",
    "You are capable of amazing things.",
    "Prioritize what truly matters.",
    "Protect your peace and your focus.",
    "Progress over perfection, always.",
    "Self-discipline is self-love.",
    "A year from now you may wish you had started today.",
    "Keep showing up for yourself.",
    "You are building your dream day by day."
  ];

  /* --------------------------------------------------
     2. APP STATE & STORAGE CONTROLLER
     -------------------------------------------------- */
  const Storage = {
    KEYS: {
      TASKS: 'workflow_tasks',
      TOMORROW: 'workflow_tomorrow',
      MOODS: 'workflow_moods',
      NOTES: 'workflow_notes',
      ACHIEVEMENTS: 'workflow_achievements',
      REFLECTIONS: 'workflow_reflections',
      SETTINGS: 'workflow_settings'
    },

    get(key, defaultValue) {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      } catch (e) {
        console.error(`Error reading ${key} from localStorage:`, e);
        return defaultValue;
      }
    },

    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.error(`Error saving ${key} to localStorage:`, e);
      }
    },

    clearAll() {
      localStorage.clear();
    }
  };

  // Helper date function (YYYY-MM-DD)
  function getTodayKey() {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getFormattedDate(dateObj = new Date()) {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return dateObj.toLocaleDateString('en-US', options);
  }

  /* --------------------------------------------------
     3. APP STATE INITIALIZATION
     -------------------------------------------------- */
  const state = {
    todayStr: getTodayKey(),
    settings: Storage.get(Storage.KEYS.SETTINGS, { userName: 'Raghd', theme: 'light', notifications: false }),
    tasks: Storage.get(Storage.KEYS.TASKS, []),
    tomorrowTasks: Storage.get(Storage.KEYS.TOMORROW, []),
    moods: Storage.get(Storage.KEYS.MOODS, {}), // { 'YYYY-MM-DD': { mood, emoji, note, time } }
    notes: Storage.get(Storage.KEYS.NOTES, {}), // { 'YYYY-MM-DD': { todayNotes, tomorrowNotes, lastSavedToday, lastSavedTomorrow } }
    achievements: Storage.get(Storage.KEYS.ACHIEVEMENTS, []),
    reflections: Storage.get(Storage.KEYS.REFLECTIONS, {}), // { 'YYYY-MM-DD': { q1, q2, q3, q4, q5 } }
    currentView: 'dashboard',
    calendarDate: new Date()
  };

  /* --------------------------------------------------
     4. DOM ELEMENTS CACHE
     -------------------------------------------------- */
  const DOM = {
    // Nav
    navButtons: document.querySelectorAll('.nav-item, .mobile-nav-item'),
    views: document.querySelectorAll('.view-section'),
    mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
    sidebar: document.querySelector('.sidebar'),

    // Topbar
    headerGreeting: document.getElementById('header-greeting'),
    headerDate: document.getElementById('header-date'),
    themeToggle: document.getElementById('theme-toggle'),
    quickAddTaskBtn: document.getElementById('quick-add-task-btn'),
    globalSearchInput: document.getElementById('global-search-input'),

    // Dashboard
    dashboardScoreVal: document.getElementById('dashboard-score-val'),
    scoreCircleFill: document.getElementById('score-circle-fill'),
    timeBadge: document.getElementById('time-badge'),
    bannerQuoteTitle: document.getElementById('banner-quote-title'),
    dashQuoteBody: document.getElementById('dash-quote-body'),
    refreshQuoteBtn: document.getElementById('refresh-quote-btn'),
    mTasksCount: document.getElementById('m-tasks-count'),
    mTasksProgress: document.getElementById('m-tasks-progress'),
    mCompletedCount: document.getElementById('m-completed-count'),
    mCompletionRate: document.getElementById('m-completion-rate'),
    mCurrentMood: document.getElementById('m-current-mood'),
    mWinsCount: document.getElementById('m-wins-count'),
    dashPriorityTasksList: document.getElementById('dash-priority-tasks-list'),
    dashReflectionStatus: document.getElementById('dash-reflection-status'),
    yesterdayPlanReminder: document.getElementById('yesterday-plan-reminder'),
    importTomorrowBtn: document.getElementById('import-tomorrow-btn'),
    dismissReminderBtn: document.getElementById('dismiss-reminder-btn'),

    // Today Tasks
    tasksList: document.getElementById('tasks-list'),
    taskSearchInput: document.getElementById('task-search-input'),
    taskCategoryFilter: document.getElementById('task-category-filter'),
    taskPriorityFilter: document.getElementById('task-priority-filter'),
    taskSortBy: document.getElementById('task-sort-by'),
    markAllCompleteBtn: document.getElementById('mark-all-complete-btn'),
    clearCompletedBtn: document.getElementById('clear-completed-btn'),
    addTaskMainBtn: document.getElementById('add-task-main-btn'),
    dashboardAddTaskBtn: document.getElementById('dashboard-add-task-btn'),

    // Tomorrow Plan
    tomorrowTasksList: document.getElementById('tomorrow-tasks-list'),
    addTomorrowTaskBtn: document.getElementById('add-tomorrow-task-btn'),
    tomorrowNotesInput: document.getElementById('tomorrow-notes-input'),
    saveTomorrowNotesBtn: document.getElementById('save-tomorrow-notes-btn'),
    tomorrowNotesSavedStatus: document.getElementById('tomorrow-notes-saved-status'),

    // Mood
    moodBtns: document.querySelectorAll('.mood-btn'),
    moodNoteInput: document.getElementById('mood-note-input'),
    saveMoodBtn: document.getElementById('save-mood-btn'),
    moodHistoryList: document.getElementById('mood-history-list'),

    // Notes
    todayMainNotes: document.getElementById('today-main-notes'),
    notesWordCount: document.getElementById('notes-word-count'),
    notesLastSavedTime: document.getElementById('notes-last-saved-time'),

    // Wins
    winsList: document.getElementById('wins-list'),
    addWinBtn: document.getElementById('add-win-btn'),

    // Reflections
    refQ1: document.getElementById('ref-q1'),
    refQ2: document.getElementById('ref-q2'),
    refQ3: document.getElementById('ref-q3'),
    refQ4: document.getElementById('ref-q4'),
    refQ5: document.getElementById('ref-q5'),
    saveReflectionBtn: document.getElementById('save-reflection-btn'),

    // Calendar & History
    calMonthYearTitle: document.getElementById('cal-month-year-title'),
    calendarDaysContainer: document.getElementById('calendar-days-container'),
    calPrevMonth: document.getElementById('cal-prev-month'),
    calNextMonth: document.getElementById('cal-next-month'),
    historyContainer: document.getElementById('history-container'),

    // Settings
    userNameInput: document.getElementById('user-name-input'),
    setLightTheme: document.getElementById('set-light-theme'),
    setDarkTheme: document.getElementById('set-dark-theme'),
    savePreferencesBtn: document.getElementById('save-preferences-btn'),
    enableNotificationsBtn: document.getElementById('enable-notifications-btn'),
    exportDataBtn: document.getElementById('export-data-btn'),
    importFileInput: document.getElementById('import-file-input'),
    clearAllDataBtn: document.getElementById('clear-all-data-btn'),

    // Modals
    taskModal: document.getElementById('task-modal'),
    taskForm: document.getElementById('task-form'),
    taskId: document.getElementById('task-id'),
    taskTargetType: document.getElementById('task-target-type'),
    taskTitleInput: document.getElementById('task-title-input'),
    taskDescInput: document.getElementById('task-desc-input'),
    taskCategorySelect: document.getElementById('task-category-select'),
    taskPrioritySelect: document.getElementById('task-priority-select'),
    taskTimeInput: document.getElementById('task-time-input'),
    closeTaskModal: document.getElementById('close-task-modal'),
    cancelTaskBtn: document.getElementById('cancel-task-btn'),
    taskModalTitle: document.getElementById('task-modal-title'),

    winModal: document.getElementById('win-modal'),
    winForm: document.getElementById('win-form'),
    winTitleInput: document.getElementById('win-title-input'),
    closeWinModal: document.getElementById('close-win-modal'),
    cancelWinBtn: document.getElementById('cancel-win-btn'),

    historyModal: document.getElementById('history-modal'),
    historyModalDate: document.getElementById('history-modal-date'),
    historyModalBody: document.getElementById('history-modal-body'),
    closeHistoryModal: document.getElementById('close-history-modal'),

    confirmModal: document.getElementById('confirm-modal'),
    confirmModalMsg: document.getElementById('confirm-modal-msg'),
    confirmActionBtn: document.getElementById('confirm-action-btn'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
    closeConfirmModal: document.getElementById('close-confirm-modal'),

    // Search View
    closeSearchViewBtn: document.getElementById('close-search-view-btn'),
    searchResultsContainer: document.getElementById('search-results-container'),
    searchQuerySubtitle: document.getElementById('search-query-subtitle'),

    // Toast
    toastContainer: document.getElementById('toast-container')
  };

  /* --------------------------------------------------
     5. TOAST NOTIFICATIONS & CONFIRMATION SYSTEM
     -------------------------------------------------- */
  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    let icon = 'fa-circle-info';
    if (type === 'success') icon = 'fa-circle-check';
    if (type === 'danger') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  let confirmCallback = null;
  function showConfirmModal(message, onConfirm) {
    DOM.confirmModalMsg.textContent = message;
    confirmCallback = onConfirm;
    DOM.confirmModal.classList.add('active');
  }

  DOM.confirmActionBtn.addEventListener('click', () => {
    if (confirmCallback) confirmCallback();
    DOM.confirmModal.classList.remove('active');
  });

  DOM.confirmCancelBtn.addEventListener('click', () => DOM.confirmModal.classList.remove('active'));
  DOM.closeConfirmModal.addEventListener('click', () => DOM.confirmModal.classList.remove('active'));

  /* --------------------------------------------------
     6. THEME & GREETING ENGINE
     -------------------------------------------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    state.settings.theme = theme;
    Storage.set(Storage.KEYS.SETTINGS, state.settings);

    if (theme === 'dark') {
      DOM.themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
      DOM.setDarkTheme.classList.add('active');
      DOM.setLightTheme.classList.remove('active');
    } else {
      DOM.themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
      DOM.setLightTheme.classList.add('active');
      DOM.setDarkTheme.classList.remove('active');
    }
  }

  function updateGreeting() {
    const hour = new Date().getHours();
    let greetingText = 'Good morning';
    let iconHTML = '<i class="fa-solid fa-sun"></i> Morning Energy';

    if (hour >= 12 && hour < 17) {
      greetingText = 'Good afternoon';
      iconHTML = '<i class="fa-solid fa-sun-plant-wilt"></i> Afternoon Focus';
    } else if (hour >= 17) {
      greetingText = 'Good evening';
      iconHTML = '<i class="fa-solid fa-moon"></i> Evening Reflection';
    }

    const name = state.settings.userName || 'Raghd';
    DOM.headerGreeting.textContent = `${greetingText}, ${name} 💜`;
    DOM.headerDate.textContent = getFormattedDate();
    DOM.timeBadge.innerHTML = iconHTML;
  }

  function getRandomQuote() {
    const randomIndex = Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length);
    const quote = MOTIVATIONAL_QUOTES[randomIndex];
    DOM.bannerQuoteTitle.textContent = `"${quote}"`;
    DOM.dashQuoteBody.textContent = `"${quote}"`;
  }

  /* --------------------------------------------------
     7. PRODUCTIVITY SCORE CALCULATOR
     -------------------------------------------------- */
  function calculateProductivityScore() {
    const todayTasks = state.tasks.filter(t => t.dateStr === state.todayStr);
    const totalTasks = todayTasks.length;
    const completedTasks = todayTasks.filter(t => t.completed).length;

    // 1. Task Completion (50% max)
    let taskScore = 0;
    if (totalTasks > 0) {
      taskScore = (completedTasks / totalTasks) * 50;
    } else {
      taskScore = 25; // Base default if no tasks set
    }

    // 2. Mood Check-in (10%)
    const moodScore = state.moods[state.todayStr] ? 10 : 0;

    // 3. Daily Notes (10%)
    const todayNote = state.notes[state.todayStr]?.todayNotes;
    const notesScore = (todayNote && todayNote.trim().length > 10) ? 10 : 0;

    // 4. Daily Reflection (10%)
    const ref = state.reflections[state.todayStr];
    const reflectionScore = (ref && (ref.q1 || ref.q2 || ref.q3 || ref.q4 || ref.q5)) ? 10 : 0;

    // 5. Tomorrow Planning (10%)
    const tomorrowTasksScore = state.tomorrowTasks.length > 0 ? 10 : 0;

    // 6. Achievements (10%)
    const todayWins = state.achievements.filter(a => a.dateStr === state.todayStr);
    const achievementsScore = todayWins.length > 0 ? 10 : 0;

    const totalScore = Math.min(100, Math.round(taskScore + moodScore + notesScore + reflectionScore + tomorrowTasksScore + achievementsScore));

    // Render Score
    DOM.dashboardScoreVal.textContent = `${totalScore}%`;

    // SVG Gauge calculation: Circumference = 2 * PI * 52 = 326.7
    const circumference = 326.7;
    const offset = circumference - (totalScore / 100) * circumference;
    DOM.scoreCircleFill.style.strokeDashoffset = offset;

    // Update Rank Badge in Sidebar
    const rankEl = document.getElementById('sidebar-rank');
    if (totalScore >= 80) rankEl.textContent = 'Superstar 🌟';
    else if (totalScore >= 50) rankEl.textContent = 'Focused 🌸';
    else rankEl.textContent = 'Starting Up 🌱';

    return totalScore;
  }

  /* --------------------------------------------------
     8. DASHBOARD OVERVIEW ENGINE
     -------------------------------------------------- */
  function renderDashboard() {
    calculateProductivityScore();

    // Today Tasks Stats
    const todayTasks = state.tasks.filter(t => t.dateStr === state.todayStr);
    const completedTasks = todayTasks.filter(t => t.completed);
    const totalCount = todayTasks.length;
    const completedCount = completedTasks.length;

    DOM.mTasksCount.textContent = `${completedCount} / ${totalCount}`;
    const taskPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    DOM.mTasksProgress.style.width = `${taskPct}%`;

    DOM.mCompletedCount.textContent = `${completedCount} Tasks`;
    DOM.mCompletionRate.textContent = `${taskPct}% completion rate`;

    // Mood Stat
    const todayMood = state.moods[state.todayStr];
    if (todayMood) {
      DOM.mCurrentMood.textContent = `${todayMood.emoji} ${todayMood.mood}`;
    } else {
      DOM.mCurrentMood.textContent = 'Not Logged';
    }

    // Wins Stat
    const todayWins = state.achievements.filter(a => a.dateStr === state.todayStr);
    DOM.mWinsCount.textContent = `${todayWins.length} Wins`;

    // Priority Tasks Preview
    const priorityTasks = todayTasks.filter(t => !t.completed && t.priority === 'High');
    DOM.dashPriorityTasksList.innerHTML = '';

    if (priorityTasks.length === 0) {
      DOM.dashPriorityTasksList.innerHTML = `
        <div class="empty-state" style="padding: 20px;">
          <p>No high-priority pending tasks right now!</p>
        </div>`;
    } else {
      priorityTasks.forEach(task => {
        const item = document.createElement('div');
        item.className = 'task-item';
        item.innerHTML = `
          <div class="task-left">
            <div class="custom-checkbox" onclick="window.appToggleTask('${task.id}')"></div>
            <div>
              <span class="task-title">${escapeHTML(task.title)}</span>
              <div class="task-tags"><span class="tag tag-prio-High">High Priority</span></div>
            </div>
          </div>`;
        DOM.dashPriorityTasksList.appendChild(item);
      });
    }

    // Reflection Status
    const ref = state.reflections[state.todayStr];
    if (ref && (ref.q1 || ref.q2 || ref.q3 || ref.q4 || ref.q5)) {
      DOM.dashReflectionStatus.innerHTML = `
        <div class="status-indicator complete"><i class="fa-solid fa-circle-check"></i> Reflection logged for today</div>
        <p>Great job taking time to reflect on your day!</p>`;
    } else {
      DOM.dashReflectionStatus.innerHTML = `
        <div class="status-indicator incomplete"><i class="fa-regular fa-circle-question"></i> Not filled today</div>
        <p>Taking 2 minutes to reflect boosts daily focus and clarity.</p>`;
    }

    // Check Yesterday Plan Reminder
    if (state.tomorrowTasks.length > 0) {
      DOM.yesterdayPlanReminder.classList.remove('hidden');
      DOM.yesterdayPlanSummary.textContent = `You have ${state.tomorrowTasks.length} planned item(s) from yesterday waiting for today.`;
    } else {
      DOM.yesterdayPlanReminder.classList.add('hidden');
    }
  }

  /* --------------------------------------------------
     9. TASK MANAGER (TODAY & TOMORROW)
     -------------------------------------------------- */
  function renderTasks() {
    const searchQuery = DOM.taskSearchInput.value.toLowerCase().trim();
    const catFilter = DOM.taskCategoryFilter.value;
    const prioFilter = DOM.taskPriorityFilter.value;
    const sortBy = DOM.taskSortBy.value;

    let filtered = state.tasks.filter(t => t.dateStr === state.todayStr);

    // Filters
    if (searchQuery) {
      filtered = filtered.filter(t => t.title.toLowerCase().includes(searchQuery) || (t.description && t.description.toLowerCase().includes(searchQuery)));
    }
    if (catFilter !== 'all') {
      filtered = filtered.filter(t => t.category === catFilter);
    }
    if (prioFilter !== 'all') {
      filtered = filtered.filter(t => t.priority === prioFilter);
    }

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const pMap = { High: 3, Medium: 2, Low: 1 };
        return pMap[b.priority] - pMap[a.priority];
      }
      if (sortBy === 'time') {
        return (a.time || '23:59').localeCompare(b.time || '23:59');
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return b.createdAt - a.createdAt; // Default created time
    });

    DOM.tasksList.innerHTML = '';

    if (filtered.length === 0) {
      DOM.tasksList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-clipboard-check"></i>
          <h3>No tasks found</h3>
          <p>Click "Add Task" above to plan your day!</p>
        </div>`;
      return;
    }

    filtered.forEach(task => {
      const taskEl = document.createElement('div');
      taskEl.className = `task-item ${task.completed ? 'completed' : ''}`;
      taskEl.innerHTML = `
        <div class="task-left">
          <div class="custom-checkbox" onclick="window.appToggleTask('${task.id}')">
            ${task.completed ? '<i class="fa-solid fa-check"></i>' : ''}
          </div>
          <div class="task-info">
            <div class="task-title-row">
              <span class="task-title">${escapeHTML(task.title)}</span>
              ${task.time ? `<span class="task-time"><i class="fa-regular fa-clock"></i> ${task.time}</span>` : ''}
            </div>
            ${task.description ? `<p class="task-desc">${escapeHTML(task.description)}</p>` : ''}
            <div class="task-tags">
              <span class="tag tag-cat">${task.category}</span>
              <span class="tag tag-prio-${task.priority}">${task.priority} Priority</span>
            </div>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn btn-icon" onclick="window.appEditTask('${task.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
          <button class="btn btn-icon" onclick="window.appDeleteTask('${task.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>`;
      DOM.tasksList.appendChild(taskEl);
    });
  }

  function renderTomorrowTasks() {
    DOM.tomorrowTasksList.innerHTML = '';
    if (state.tomorrowTasks.length === 0) {
      DOM.tomorrowTasksList.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-calendar-plus"></i>
          <h3>No tasks planned for tomorrow yet</h3>
          <p>Add tasks now so you hit the ground running tomorrow!</p>
        </div>`;
      return;
    }

    state.tomorrowTasks.forEach(task => {
      const taskEl = document.createElement('div');
      taskEl.className = 'task-item';
      taskEl.innerHTML = `
        <div class="task-left">
          <div class="task-info">
            <div class="task-title-row">
              <span class="task-title">${escapeHTML(task.title)}</span>
              ${task.time ? `<span class="task-time"><i class="fa-regular fa-clock"></i> ${task.time}</span>` : ''}
            </div>
            <div class="task-tags">
              <span class="tag tag-cat">${task.category}</span>
              <span class="tag tag-prio-${task.priority}">${task.priority} Priority</span>
            </div>
          </div>
        </div>
        <div class="task-actions">
          <button class="btn btn-icon" onclick="window.appDeleteTomorrowTask('${task.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
        </div>`;
      DOM.tomorrowTasksList.appendChild(taskEl);
    });
  }

  // Exposed Task Window Functions
  window.appToggleTask = function (id) {
    const task = state.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      Storage.set(Storage.KEYS.TASKS, state.tasks);
      renderTasks();
      renderDashboard();
      showToast(task.completed ? 'Task completed! 🎉' : 'Task marked pending');
    }
  };

  window.appEditTask = function (id) {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;

    DOM.taskId.value = task.id;
    DOM.taskTargetType.value = 'today';
    DOM.taskTitleInput.value = task.title;
    DOM.taskDescInput.value = task.description || '';
    DOM.taskCategorySelect.value = task.category;
    DOM.taskPrioritySelect.value = task.priority;
    DOM.taskTimeInput.value = task.time || '';

    DOM.taskModalTitle.textContent = 'Edit Task';
    DOM.taskModal.classList.add('active');
  };

  window.appDeleteTask = function (id) {
    showConfirmModal('Are you sure you want to delete this task?', () => {
      state.tasks = state.tasks.filter(t => t.id !== id);
      Storage.set(Storage.KEYS.TASKS, state.tasks);
      renderTasks();
      renderDashboard();
      showToast('Task deleted');
    });
  };

  window.appDeleteTomorrowTask = function (id) {
    state.tomorrowTasks = state.tomorrowTasks.filter(t => t.id !== id);
    Storage.set(Storage.KEYS.TOMORROW, state.tomorrowTasks);
    renderTomorrowTasks();
    renderDashboard();
    showToast('Tomorrow task removed');
  };

  /* --------------------------------------------------
     10. MOOD TRACKER ENGINE
     -------------------------------------------------- */
  let selectedMood = null;
  let selectedEmoji = null;

  function initMood() {
    DOM.moodBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        DOM.moodBtns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        selectedMood = btn.dataset.mood;
        selectedEmoji = btn.dataset.emoji;
      });
    });

    // Load existing today mood
    const todayMood = state.moods[state.todayStr];
    if (todayMood) {
      selectedMood = todayMood.mood;
      selectedEmoji = todayMood.emoji;
      DOM.moodNoteInput.value = todayMood.note || '';
      DOM.moodBtns.forEach(btn => {
        if (btn.dataset.mood === todayMood.mood) btn.classList.add('selected');
      });
    }

    renderMoodHistory();
  }

  DOM.saveMoodBtn.addEventListener('click', () => {
    if (!selectedMood) {
      showToast('Please select an emoji mood first!', 'danger');
      return;
    }

    state.moods[state.todayStr] = {
      mood: selectedMood,
      emoji: selectedEmoji,
      note: DOM.moodNoteInput.value.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    Storage.set(Storage.KEYS.MOODS, state.moods);
    renderMoodHistory();
    renderDashboard();
    showToast('Mood logged successfully! 💜', 'success');
  });

  function renderMoodHistory() {
    DOM.moodHistoryList.innerHTML = '';
    const entries = Object.entries(state.moods).sort((a, b) => b[0].localeCompare(a[0]));

    if (entries.length === 0) {
      DOM.moodHistoryList.innerHTML = '<p class="m-sub">No previous mood logs yet.</p>';
      return;
    }

    entries.slice(0, 10).forEach(([dateStr, data]) => {
      const item = document.createElement('div');
      item.className = 'mood-history-item';
      item.innerHTML = `
        <div>
          <strong>${dateStr === state.todayStr ? 'Today' : dateStr}</strong>
          ${data.note ? `<p class="m-sub">${escapeHTML(data.note)}</p>` : ''}
        </div>
        <div style="font-size: 1.3rem;">${data.emoji} <span style="font-size:0.85rem; font-weight:700;">${data.mood}</span></div>`;
      DOM.moodHistoryList.appendChild(item);
    });
  }

  /* --------------------------------------------------
     11. DAILY NOTES & TOMORROW NOTES ENGINE
     -------------------------------------------------- */
  let notesSaveTimeout = null;

  function initNotes() {
    const todayNotesData = state.notes[state.todayStr] || {};
    DOM.todayMainNotes.value = todayNotesData.todayNotes || '';
    DOM.tomorrowNotesInput.value = todayNotesData.tomorrowNotes || '';

    updateNotesWordCount();
    if (todayNotesData.lastSavedToday) {
      DOM.notesLastSavedTime.textContent = `Last saved: ${todayNotesData.lastSavedToday}`;
    }

    DOM.todayMainNotes.addEventListener('input', () => {
      updateNotesWordCount();
      DOM.notesSaveBadge.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

      clearTimeout(notesSaveTimeout);
      notesSaveTimeout = setTimeout(() => {
        saveTodayNotes();
      }, 1000);
    });
  }

  function saveTodayNotes() {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (!state.notes[state.todayStr]) state.notes[state.todayStr] = {};

    state.notes[state.todayStr].todayNotes = DOM.todayMainNotes.value;
    state.notes[state.todayStr].lastSavedToday = timeStr;

    Storage.set(Storage.KEYS.NOTES, state.notes);
    DOM.notesSaveBadge.innerHTML = '<i class="fa-solid fa-check"></i> All changes saved';
    DOM.notesLastSavedTime.textContent = `Last saved: ${timeStr}`;
    renderDashboard();
  }

  function updateNotesWordCount() {
    const text = DOM.todayMainNotes.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    DOM.notesWordCount.textContent = `${words} words | ${chars} characters`;
  }

  DOM.saveTomorrowNotesBtn.addEventListener('click', () => {
    if (!state.notes[state.todayStr]) state.notes[state.todayStr] = {};
    state.notes[state.todayStr].tomorrowNotes = DOM.tomorrowNotesInput.value;
    Storage.set(Storage.KEYS.NOTES, state.notes);
    DOM.tomorrowNotesSavedStatus.textContent = `Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    showToast('Tomorrow preparation notes saved! 💜', 'success');
  });

  /* --------------------------------------------------
     12. TODAY'S WINS & ACHIEVEMENTS ENGINE
     -------------------------------------------------- */
  function renderAchievements() {
    DOM.winsList.innerHTML = '';
    const todayWins = state.achievements.filter(a => a.dateStr === state.todayStr);

    if (todayWins.length === 0) {
      DOM.winsList.innerHTML = `
        <div class="empty-state full-width" style="grid-column: 1 / -1;">
          <i class="fa-solid fa-trophy"></i>
          <h3>No wins logged yet today</h3>
          <p>Click "Add Achievement" to record a victory!</p>
        </div>`;
      return;
    }

    todayWins.forEach(win => {
      const card = document.createElement('div');
      card.className = 'win-card';
      card.innerHTML = `
        <div class="win-card-header">
          <i class="fa-solid fa-star win-icon"></i>
          <button class="btn btn-icon" onclick="window.appDeleteWin('${win.id}')" title="Delete"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <p>${escapeHTML(win.title)}</p>`;
      DOM.winsList.appendChild(card);
    });
  }

  window.appDeleteWin = function (id) {
    state.achievements = state.achievements.filter(a => a.id !== id);
    Storage.set(Storage.KEYS.ACHIEVEMENTS, state.achievements);
    renderAchievements();
    renderDashboard();
    showToast('Win entry removed');
  };

  /* --------------------------------------------------
     13. DAILY REFLECTION ENGINE
     -------------------------------------------------- */
  function initReflection() {
    const todayRef = state.reflections[state.todayStr] || {};
    DOM.refQ1.value = todayRef.q1 || '';
    DOM.refQ2.value = todayRef.q2 || '';
    DOM.refQ3.value = todayRef.q3 || '';
    DOM.refQ4.value = todayRef.q4 || '';
    DOM.refQ5.value = todayRef.q5 || '';
  }

  DOM.saveReflectionBtn.addEventListener('click', () => {
    state.reflections[state.todayStr] = {
      q1: DOM.refQ1.value.trim(),
      q2: DOM.refQ2.value.trim(),
      q3: DOM.refQ3.value.trim(),
      q4: DOM.refQ4.value.trim(),
      q5: DOM.refQ5.value.trim()
    };
    Storage.set(Storage.KEYS.REFLECTIONS, state.reflections);
    renderDashboard();
    showToast('Daily Reflection saved! 💜', 'success');
  });

  /* --------------------------------------------------
     14. CALENDAR ENGINE
     -------------------------------------------------- */
  function renderCalendar() {
    const year = state.calendarDate.getFullYear();
    const month = state.calendarDate.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    DOM.calMonthYearTitle.textContent = `${monthNames[month]} ${year}`;

    DOM.calendarDaysContainer.innerHTML = '';

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Empty lead-in cells
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyDiv = document.createElement('div');
      emptyDiv.className = 'cal-day empty';
      DOM.calendarDaysContainer.appendChild(emptyDiv);
    }

    // Days cells
    for (let day = 1; day <= totalDays; day++) {
      const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isToday = (dStr === state.todayStr);

      const dayTasks = state.tasks.filter(t => t.dateStr === dStr);
      const moodData = state.moods[dStr];

      const cell = document.createElement('div');
      cell.className = `cal-day ${isToday ? 'today' : ''}`;
      cell.onclick = () => openHistoryDetailModal(dStr);

      cell.innerHTML = `
        <span class="cal-day-num">${day}</span>
        <div class="cal-day-badges">
          ${moodData ? `<span>${moodData.emoji}</span>` : ''}
          ${dayTasks.length > 0 ? `<span class="cal-score-badge">${dayTasks.filter(t => t.completed).length}/${dayTasks.length}</span>` : ''}
        </div>`;

      DOM.calendarDaysContainer.appendChild(cell);
    }
  }

  DOM.calPrevMonth.addEventListener('click', () => {
    state.calendarDate.setMonth(state.calendarDate.getMonth() - 1);
    renderCalendar();
  });

  DOM.calNextMonth.addEventListener('click', () => {
    state.calendarDate.setMonth(state.calendarDate.getMonth() + 1);
    renderCalendar();
  });

  /* --------------------------------------------------
     15. HISTORY ENGINE
     -------------------------------------------------- */
  function renderHistory() {
    DOM.historyContainer.innerHTML = '';

    // Collect all unique dates from tasks, moods, reflections
    const datesSet = new Set([
      state.todayStr,
      ...state.tasks.map(t => t.dateStr),
      ...Object.keys(state.moods),
      ...Object.keys(state.reflections)
    ]);

    const sortedDates = Array.from(datesSet).sort((a, b) => b.localeCompare(a));

    if (sortedDates.length === 0) {
      DOM.historyContainer.innerHTML = '<div class="empty-state"><h3>No history records yet</h3></div>';
      return;
    }

    sortedDates.forEach(dateStr => {
      const dayTasks = state.tasks.filter(t => t.dateStr === dateStr);
      const moodData = state.moods[dateStr];
      const hasNote = state.notes[dateStr] && state.notes[dateStr].todayNotes;
      const completedCount = dayTasks.filter(t => t.completed).length;

      const card = document.createElement('div');
      card.className = 'history-item-card';
      card.innerHTML = `
        <div>
          <h4 style="font-weight:700;">${dateStr === state.todayStr ? 'Today - ' : ''}${dateStr}</h4>
          <p class="m-sub">${dayTasks.length} tasks (${completedCount} completed) ${moodData ? `&bull; Mood: ${moodData.emoji} ${moodData.mood}` : ''}</p>
        </div>
        <div style="display:flex; gap:10px; align-items:center;">
          ${hasNote ? '<span class="tag tag-cat"><i class="fa-solid fa-note-sticky"></i> Has Notes</span>' : ''}
          <button class="btn btn-sm btn-outline" onclick="window.appViewHistoryDetail('${dateStr}')">View Details</button>
          <button class="btn btn-icon" onclick="window.appDeleteHistoryDate('${dateStr}')" title="Delete Day Data"><i class="fa-solid fa-trash"></i></button>
        </div>`;
      DOM.historyContainer.appendChild(card);
    });
  }

  window.appViewHistoryDetail = function (dateStr) {
    openHistoryDetailModal(dateStr);
  };

  window.appDeleteHistoryDate = function (dateStr) {
    showConfirmModal(`Delete all stored data for ${dateStr}?`, () => {
      state.tasks = state.tasks.filter(t => t.dateStr !== dateStr);
      delete state.moods[dateStr];
      delete state.notes[dateStr];
      delete state.reflections[dateStr];
      state.achievements = state.achievements.filter(a => a.dateStr !== dateStr);

      Storage.set(Storage.KEYS.TASKS, state.tasks);
      Storage.set(Storage.KEYS.MOODS, state.moods);
      Storage.set(Storage.KEYS.NOTES, state.notes);
      Storage.set(Storage.KEYS.REFLECTIONS, state.reflections);
      Storage.set(Storage.KEYS.ACHIEVEMENTS, state.achievements);

      renderHistory();
      renderDashboard();
      showToast(`Data for ${dateStr} deleted`);
    });
  };

  function openHistoryDetailModal(dateStr) {
    DOM.historyModalDate.textContent = `Log Summary: ${dateStr}`;
    const dayTasks = state.tasks.filter(t => t.dateStr === dateStr);
    const mood = state.moods[dateStr];
    const notes = state.notes[dateStr]?.todayNotes;
    const ref = state.reflections[dateStr];

    DOM.historyModalBody.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:16px;">
        <div class="dash-card">
          <h4><i class="fa-solid fa-face-smile"></i> Mood Log</h4>
          <p>${mood ? `${mood.emoji} ${mood.mood} ${mood.note ? `(${mood.note})` : ''}` : 'No mood logged'}</p>
        </div>

        <div class="dash-card">
          <h4><i class="fa-solid fa-list-check"></i> Tasks (${dayTasks.filter(t => t.completed).length}/${dayTasks.length})</h4>
          ${dayTasks.length > 0 ? `
            <ul style="margin-left:20px; margin-top:8px;">
              ${dayTasks.map(t => `<li style="text-decoration: ${t.completed ? 'line-through' : 'none'}">${escapeHTML(t.title)}</li>`).join('')}
            </ul>` : '<p>No tasks recorded</p>'}
        </div>

        <div class="dash-card">
          <h4><i class="fa-solid fa-note-sticky"></i> Daily Notes</h4>
          <p style="white-space: pre-wrap; font-size:0.9rem;">${notes ? escapeHTML(notes) : 'No notes written'}</p>
        </div>

        ${ref ? `
        <div class="dash-card">
          <h4><i class="fa-solid fa-brain"></i> Reflection Highlights</h4>
          <p><strong>Went well:</strong> ${escapeHTML(ref.q1 || 'N/A')}</p>
          <p><strong>Grateful for:</strong> ${escapeHTML(ref.q4 || 'N/A')}</p>
        </div>` : ''}
      </div>`;

    DOM.historyModal.classList.add('active');
  }

  /* --------------------------------------------------
     16. GLOBAL SEARCH ENGINE
     -------------------------------------------------- */
  function performGlobalSearch(query) {
    query = query.toLowerCase().trim();
    if (!query) return;

    DOM.searchResultsContainer.innerHTML = '';
    DOM.searchQuerySubtitle.textContent = `Showing results for "${query}"`;

    let matchCount = 0;

    // Search Tasks
    const matchingTasks = state.tasks.filter(t => t.title.toLowerCase().includes(query) || (t.description && t.description.toLowerCase().includes(query)));

    if (matchingTasks.length > 0) {
      matchCount += matchingTasks.length;
      const group = document.createElement('div');
      group.className = 'dash-card';
      group.style.marginBottom = '16px';
      group.innerHTML = `<h3>Tasks (${matchingTasks.length})</h3>`;
      matchingTasks.forEach(t => {
        group.innerHTML += `<div style="padding:8px 0; border-bottom:1px solid var(--border)"><strong>${escapeHTML(t.title)}</strong> (${t.dateStr})</div>`;
      });
      DOM.searchResultsContainer.appendChild(group);
    }

    // Search Notes
    Object.entries(state.notes).forEach(([dateStr, noteObj]) => {
      if (noteObj.todayNotes && noteObj.todayNotes.toLowerCase().includes(query)) {
        matchCount++;
        const group = document.createElement('div');
        group.className = 'dash-card';
        group.style.marginBottom = '16px';
        group.innerHTML = `<h3>Daily Notes (${dateStr})</h3><p>${escapeHTML(noteObj.todayNotes)}</p>`;
        DOM.searchResultsContainer.appendChild(group);
      }
    });

    if (matchCount === 0) {
      DOM.searchResultsContainer.innerHTML = '<div class="empty-state"><h3>No matching results found</h3></div>';
    }

    switchView('search');
  }

  DOM.globalSearchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performGlobalSearch(DOM.globalSearchInput.value);
  });

  DOM.closeSearchViewBtn.addEventListener('click', () => switchView('dashboard'));

  /* --------------------------------------------------
     17. SETTINGS & EXPORT / IMPORT DATA MANAGEMENT
     -------------------------------------------------- */
  DOM.savePreferencesBtn.addEventListener('click', () => {
    state.settings.userName = DOM.userNameInput.value.trim() || 'Raghd';
    Storage.set(Storage.KEYS.SETTINGS, state.settings);
    updateGreeting();
    showToast('Preferences updated! 💜', 'success');
  });

  DOM.setLightTheme.addEventListener('click', () => applyTheme('light'));
  DOM.setDarkTheme.addEventListener('click', () => applyTheme('dark'));

  // Export JSON
  DOM.exportDataBtn.addEventListener('click', () => {
    const fullBackup = {
      settings: state.settings,
      tasks: state.tasks,
      tomorrowTasks: state.tomorrowTasks,
      moods: state.moods,
      notes: state.notes,
      achievements: state.achievements,
      reflections: state.reflections,
      exportDate: new Date().toISOString()
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(fullBackup, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `workflow-daily-backup-${getTodayKey()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('Backup JSON downloaded successfully!', 'success');
  });

  // Import JSON
  DOM.importFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const importedData = JSON.parse(event.target.result);
        if (importedData.tasks && importedData.settings) {
          state.settings = importedData.settings || state.settings;
          state.tasks = importedData.tasks || [];
          state.tomorrowTasks = importedData.tomorrowTasks || [];
          state.moods = importedData.moods || {};
          state.notes = importedData.notes || {};
          state.achievements = importedData.achievements || [];
          state.reflections = importedData.reflections || {};

          Storage.set(Storage.KEYS.SETTINGS, state.settings);
          Storage.set(Storage.KEYS.TASKS, state.tasks);
          Storage.set(Storage.KEYS.TOMORROW, state.tomorrowTasks);
          Storage.set(Storage.KEYS.MOODS, state.moods);
          Storage.set(Storage.KEYS.NOTES, state.notes);
          Storage.set(Storage.KEYS.ACHIEVEMENTS, state.achievements);
          Storage.set(Storage.KEYS.REFLECTIONS, state.reflections);

          location.reload(); // Reload to apply everywhere
        } else {
          showToast('Invalid backup file format', 'danger');
        }
      } catch (err) {
        showToast('Error parsing JSON file', 'danger');
      }
    };
    reader.readAsText(file);
  });

  // Clear All Data
  DOM.clearAllDataBtn.addEventListener('click', () => {
    showConfirmModal('WARNING: This will wipe all tasks, notes, mood entries, and reflections permanently!', () => {
      Storage.clearAll();
      location.reload();
    });
  });

  // Enable Notifications
  DOM.enableNotificationsBtn.addEventListener('click', () => {
    if (!("Notification" in window)) {
      showToast('Browser notifications not supported', 'danger');
      return;
    }
    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        showToast('Notification permission granted! 💜', 'success');
        state.settings.notifications = true;
        Storage.set(Storage.KEYS.SETTINGS, state.settings);
      } else {
        showToast('Notification permission denied', 'danger');
      }
    });
  });

  /* --------------------------------------------------
     18. MODALS & FORMS HANDLERS
     -------------------------------------------------- */
  function openTaskModal(targetType = 'today') {
    DOM.taskForm.reset();
    DOM.taskId.value = '';
    DOM.taskTargetType.value = targetType;
    DOM.taskModalTitle.textContent = targetType === 'today' ? 'Add Today Task' : 'Add Tomorrow Task';
    DOM.taskModal.classList.add('active');
  }

  DOM.closeTaskModal.addEventListener('click', () => DOM.taskModal.classList.remove('active'));
  DOM.cancelTaskBtn.addEventListener('click', () => DOM.taskModal.classList.remove('active'));

  DOM.quickAddTaskBtn.addEventListener('click', () => openTaskModal('today'));
  DOM.addTaskMainBtn.addEventListener('click', () => openTaskModal('today'));
  DOM.dashboardAddTaskBtn.addEventListener('click', () => openTaskModal('today'));
  DOM.addTomorrowTaskBtn.addEventListener('click', () => openTaskModal('tomorrow'));

  DOM.taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = DOM.taskId.value || 'task_' + Date.now();
    const target = DOM.taskTargetType.value;

    const taskObj = {
      id: id,
      title: DOM.taskTitleInput.value.trim(),
      description: DOM.taskDescInput.value.trim(),
      category: DOM.taskCategorySelect.value,
      priority: DOM.taskPrioritySelect.value,
      time: DOM.taskTimeInput.value,
      completed: false,
      dateStr: state.todayStr,
      createdAt: Date.now()
    };

    if (target === 'today') {
      const existingIdx = state.tasks.findIndex(t => t.id === id);
      if (existingIdx > -1) {
        state.tasks[existingIdx] = { ...state.tasks[existingIdx], ...taskObj };
      } else {
        state.tasks.push(taskObj);
      }
      Storage.set(Storage.KEYS.TASKS, state.tasks);
      renderTasks();
    } else {
      state.tomorrowTasks.push(taskObj);
      Storage.set(Storage.KEYS.TOMORROW, state.tomorrowTasks);
      renderTomorrowTasks();
    }

    renderDashboard();
    DOM.taskModal.classList.remove('active');
    showToast('Task saved successfully! 💜', 'success');
  });

  // Win Modal
  DOM.addWinBtn.addEventListener('click', () => {
    DOM.winForm.reset();
    DOM.winModal.classList.add('active');
  });
  DOM.closeWinModal.addEventListener('click', () => DOM.winModal.classList.remove('active'));
  DOM.cancelWinBtn.addEventListener('click', () => DOM.winModal.classList.remove('active'));

  DOM.winForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const winObj = {
      id: 'win_' + Date.now(),
      title: DOM.winTitleInput.value.trim(),
      dateStr: state.todayStr
    };
    state.achievements.push(winObj);
    Storage.set(Storage.KEYS.ACHIEVEMENTS, state.achievements);
    renderAchievements();
    renderDashboard();
    DOM.winModal.classList.remove('active');
    showToast('Achievement logged! 🏆', 'success');
  });

  DOM.closeHistoryModal.addEventListener('click', () => DOM.historyModal.classList.remove('active'));

  // Move Tomorrow tasks to Today
  DOM.importTomorrowBtn.addEventListener('click', () => {
    state.tomorrowTasks.forEach(t => {
      t.dateStr = state.todayStr;
      state.tasks.push(t);
    });
    state.tomorrowTasks = [];
    Storage.set(Storage.KEYS.TASKS, state.tasks);
    Storage.set(Storage.KEYS.TOMORROW, state.tomorrowTasks);

    renderTasks();
    renderTomorrowTasks();
    renderDashboard();
    showToast('Moved planned items to Today! 💜', 'success');
  });

  DOM.dismissReminderBtn.addEventListener('click', () => {
    DOM.yesterdayPlanReminder.classList.add('hidden');
  });

  DOM.markAllCompleteBtn.addEventListener('click', () => {
    state.tasks.forEach(t => {
      if (t.dateStr === state.todayStr) t.completed = true;
    });
    Storage.set(Storage.KEYS.TASKS, state.tasks);
    renderTasks();
    renderDashboard();
    showToast('All tasks completed! 🎉', 'success');
  });

  DOM.clearCompletedBtn.addEventListener('click', () => {
    state.tasks = state.tasks.filter(t => !(t.dateStr === state.todayStr && t.completed));
    Storage.set(Storage.KEYS.TASKS, state.tasks);
    renderTasks();
    renderDashboard();
    showToast('Cleared completed tasks');
  });

  /* --------------------------------------------------
     19. NAVIGATION CONTROLLER
     -------------------------------------------------- */
  function switchView(targetViewId) {
    state.currentView = targetViewId;

    DOM.views.forEach(v => {
      if (v.id === `view-${targetViewId}`) {
        v.classList.add('active');
      } else {
        v.classList.remove('active');
      }
    });

    DOM.navButtons.forEach(btn => {
      if (btn.dataset.view === targetViewId) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Close mobile menu
    DOM.sidebar.classList.remove('mobile-open');

    // Trigger specific view renders
    if (targetViewId === 'dashboard') renderDashboard();
    if (targetViewId === 'today') renderTasks();
    if (targetViewId === 'tomorrow') renderTomorrowTasks();
    if (targetViewId === 'mood') renderMoodHistory();
    if (targetViewId === 'achievements') renderAchievements();
    if (targetViewId === 'calendar') renderCalendar();
    if (targetViewId === 'history') renderHistory();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  DOM.navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      if (view) switchView(view);
    });
  });

  // Text link navigation buttons
  document.querySelectorAll('[data-view]').forEach(el => {
    el.addEventListener('click', (e) => {
      const view = el.dataset.view;
      if (view) switchView(view);
    });
  });

  DOM.mobileMenuToggle.addEventListener('click', () => {
    DOM.sidebar.classList.toggle('mobile-open');
  });

  DOM.themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  });

  DOM.refreshQuoteBtn.addEventListener('click', getRandomQuote);

  // Task Filter Inputs Listeners
  DOM.taskSearchInput.addEventListener('input', renderTasks);
  DOM.taskCategoryFilter.addEventListener('change', renderTasks);
  DOM.taskPriorityFilter.addEventListener('change', renderTasks);
  DOM.taskSortBy.addEventListener('change', renderTasks);

  /* --------------------------------------------------
     20. HELPER UTILS & INITIALIZATION
     -------------------------------------------------- */
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, function (m) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[m];
    });
  }

  function initApp() {
    applyTheme(state.settings.theme || 'light');
    updateGreeting();
    getRandomQuote();

    initMood();
    initNotes();
    initReflection();

    renderDashboard();
    renderTasks();
    renderTomorrowTasks();
    renderAchievements();
  }

  // Run initial startup when DOM is fully loaded
  document.addEventListener('DOMContentLoaded', initApp);

})();