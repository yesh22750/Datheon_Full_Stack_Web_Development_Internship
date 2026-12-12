/**
 * TaskFlow — Productivity & Task Management Application (ES6+)
 * Features:
 * - Complete CRUD (Create, Read, Update, Delete)
 * - Categories (Work, Personal, Study), Priorities, and Due Dates
 * - Status Filtering (All, Active, Completed), Category Filter & Quick Search
 * - Drag-and-Drop Reordering & Task Completion Animations
 * - Persistent Browser localStorage State
 */

const STORAGE_KEY = 'taskflow_tasks_v1';
const THEME_KEY = 'taskflow_theme';

/* ==================== APPLICATION STATE ==================== */
let tasks = [];
let currentStatusFilter = 'all';
let currentCategoryFilter = 'all';
let currentSearchQuery = '';
let draggedTaskId = null;
let lastCompletedId = null;
let toastTimer = null;

/* ==================== DOM REFERENCES ==================== */
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskCategorySelect = document.getElementById('task-category');
const taskDueDateInput = document.getElementById('task-due-date');
const taskPrioritySelect = document.getElementById('task-priority');
const formErrorEl = document.getElementById('form-error');

const taskListEl = document.getElementById('task-list');
const emptyStateEl = document.getElementById('empty-state');
const emptyTitleEl = document.getElementById('empty-title');
const emptyDescEl = document.getElementById('empty-desc');

const statusFilterBtns = document.querySelectorAll('.filter-tab');
const categoryFilterSelect = document.getElementById('category-filter');
const searchInput = document.getElementById('search-input');
const clearCompletedBtn = document.getElementById('clear-completed-btn');

const statTotalEl = document.getElementById('stat-total');
const statActiveEl = document.getElementById('stat-active');
const statCompletedEl = document.getElementById('stat-completed');
const countAllEl = document.getElementById('count-all');
const countActiveEl = document.getElementById('count-active');
const countCompletedEl = document.getElementById('count-completed');
const progressPercentEl = document.getElementById('progress-percent');
const progressFillEl = document.getElementById('progress-fill');
const progressRoleEl = document.getElementById('progress-bar-role');

const editModal = document.getElementById('edit-modal');
const editForm = document.getElementById('edit-form');
const editTaskIdInput = document.getElementById('edit-task-id');
const editTitleInput = document.getElementById('edit-title');
const editCategorySelect = document.getElementById('edit-category');
const editDueDateInput = document.getElementById('edit-due-date');
const editPrioritySelect = document.getElementById('edit-priority');
const editCloseBtn = document.getElementById('edit-close-btn');
const editCancelBtn = document.getElementById('edit-cancel-btn');

const themeToggleBtn = document.getElementById('theme-toggle');
const toastEl = document.getElementById('toast');

/* ==================== LOCAL STORAGE HELPERS ==================== */
function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
    showToast('Unable to save changes to localStorage.');
  }
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      // Seed starter tasks only on first-ever visit
      const todayIso = getTodayIsoDate();
      tasks = [
        {
          id: createId(),
          title: 'Finalize portfolio project README & deploy to GitHub Pages',
          category: 'Work',
          dueDate: todayIso,
          priority: 'High',
          completed: false,
          createdAt: Date.now()
        },
        {
          id: createId(),
          title: 'Review MDN localStorage & Drag and Drop API docs',
          category: 'Study',
          dueDate: '',
          priority: 'Medium',
          completed: false,
          createdAt: Date.now() + 1
        },
        {
          id: createId(),
          title: 'Evening 30-minute walk & hydration check',
          category: 'Personal',
          dueDate: todayIso,
          priority: 'Low',
          completed: true,
          createdAt: Date.now() + 2
        }
      ];
      saveToLocalStorage();
      return;
    }

    const parsed = JSON.parse(raw);
    tasks = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Failed to load tasks from localStorage:', error);
    tasks = [];
  }
}

/* ==================== UTILITIES ==================== */
function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDueDate(isoDate, isCompleted) {
  if (!isoDate) return null;

  const todayIso = getTodayIsoDate();
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  const formatted = dateObj.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  if (isCompleted) {
    return { label: `Due ${formatted}`, stateClass: '' };
  }
  if (isoDate < todayIso) {
    return { label: `Overdue · ${formatted}`, stateClass: 'is-overdue' };
  }
  if (isoDate === todayIso) {
    return { label: 'Due Today', stateClass: 'is-today' };
  }
  return { label: `Due ${formatted}`, stateClass: '' };
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2600);
}

/* ==================== CRUD OPERATIONS ==================== */
function createTask({ title, category, dueDate, priority }) {
  const newTask = {
    id: createId(),
    title: title.trim(),
    category: category || 'Work',
    dueDate: dueDate || '',
    priority: priority || 'Medium',
    completed: false,
    createdAt: Date.now()
  };

  tasks.unshift(newTask);
  saveToLocalStorage();
  renderTasks();
  showToast('Task added');
}

function toggleTaskCompletion(taskId) {
  const target = tasks.find((t) => t.id === taskId);
  if (!target) return;

  target.completed = !target.completed;
  lastCompletedId = target.completed ? taskId : null;
  saveToLocalStorage();
  renderTasks();

  if (target.completed) {
    showToast('Task marked complete');
  }
}

function updateTask(taskId, updates) {
  const index = tasks.findIndex((t) => t.id === taskId);
  if (index === -1) return;

  tasks[index] = {
    ...tasks[index],
    ...updates,
    title: updates.title.trim()
  };
  saveToLocalStorage();
  renderTasks();
  showToast('Task updated');
}

function deleteTask(taskId, listItemEl) {
  const removeAndRender = () => {
    tasks = tasks.filter((t) => t.id !== taskId);
    saveToLocalStorage();
    renderTasks();
    showToast('Task deleted');
  };

  if (listItemEl) {
    listItemEl.classList.add('is-removing');
    setTimeout(removeAndRender, 190);
  } else {
    removeAndRender();
  }
}

function clearCompletedTasks() {
  const completedCount = tasks.filter((t) => t.completed).length;
  if (completedCount === 0) {
    showToast('No completed tasks to clear');
    return;
  }

  tasks = tasks.filter((t) => !t.completed);
  saveToLocalStorage();
  renderTasks();
  showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`);
}

/* ==================== FILTERING & RENDERING ==================== */
function getFilteredTasks() {
  const query = currentSearchQuery.trim().toLowerCase();

  return tasks.filter((task) => {
    if (currentStatusFilter === 'active' && task.completed) return false;
    if (currentStatusFilter === 'completed' && !task.completed) return false;
    if (currentCategoryFilter !== 'all' && task.category !== currentCategoryFilter) return false;
    if (query && !task.title.toLowerCase().includes(query)) return false;
    return true;
  });
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  statTotalEl.textContent = String(total);
  statActiveEl.textContent = String(active);
  statCompletedEl.textContent = String(completed);

  countAllEl.textContent = String(total);
  countActiveEl.textContent = String(active);
  countCompletedEl.textContent = String(completed);

  progressPercentEl.textContent = `${percent}%`;
  progressFillEl.style.width = `${percent}%`;
  progressRoleEl?.setAttribute('aria-valuenow', String(percent));
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.draggable = true;
  li.dataset.id = task.id;

  if (task.completed) {
    li.classList.add('is-completed');
  }
  if (lastCompletedId === task.id) {
    li.classList.add('just-completed');
  }

  // Drag handle
  const handle = document.createElement('span');
  handle.className = 'drag-handle';
  handle.title = 'Drag to reorder';
  handle.setAttribute('aria-hidden', 'true');
  handle.textContent = '⋮⋮';

  // Completion checkbox button
  const checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.className = 'task-check-btn';
  checkBtn.setAttribute(
    'aria-label',
    task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`
  );
  checkBtn.setAttribute('aria-pressed', String(task.completed));
  checkBtn.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  checkBtn.addEventListener('click', () => toggleTaskCompletion(task.id));

  // Content (Title + Metadata badges)
  const content = document.createElement('div');
  content.className = 'task-content';

  const titleEl = document.createElement('p');
  titleEl.className = 'task-title';
  titleEl.textContent = task.title;

  const meta = document.createElement('div');
  meta.className = 'task-meta';

  const catBadge = document.createElement('span');
  catBadge.className = `badge badge-${task.category.toLowerCase()}`;
  catBadge.textContent = task.category;
  meta.appendChild(catBadge);

  const prioBadge = document.createElement('span');
  prioBadge.className = `badge badge-priority-${task.priority.toLowerCase()}`;
  prioBadge.textContent = `${task.priority} Priority`;
  meta.appendChild(prioBadge);

  const dueInfo = formatDueDate(task.dueDate, task.completed);
  if (dueInfo) {
    const dateBadge = document.createElement('span');
    dateBadge.className = `badge badge-date ${dueInfo.stateClass}`.trim();
    dateBadge.textContent = dueInfo.label;
    meta.appendChild(dateBadge);
  }

  content.append(titleEl, meta);

  // Action buttons (Edit & Delete)
  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const editBtn = document.createElement('button');
  editBtn.type = 'button';
  editBtn.className = 'icon-btn';
  editBtn.title = 'Edit task';
  editBtn.setAttribute('aria-label', `Edit "${task.title}"`);
  editBtn.textContent = '✎';
  editBtn.addEventListener('click', () => openEditModal(task.id));

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'icon-btn is-delete';
  deleteBtn.title = 'Delete task';
  deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
  deleteBtn.textContent = '🗑';
  deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

  actions.append(editBtn, deleteBtn);

  // Drag-and-drop listeners
  li.addEventListener('dragstart', handleDragStart);
  li.addEventListener('dragover', handleDragOver);
  li.addEventListener('dragleave', handleDragLeave);
  li.addEventListener('drop', handleDrop);
  li.addEventListener('dragend', handleDragEnd);

  li.append(handle, checkBtn, content, actions);
  return li;
}

function renderTasks() {
  updateStats();

  const filtered = getFilteredTasks();
  taskListEl.innerHTML = '';

  if (filtered.length === 0) {
    emptyStateEl.hidden = false;
    if (tasks.length === 0) {
      emptyTitleEl.textContent = 'Your task list is empty';
      emptyDescEl.textContent = 'Create your first task above to get started.';
    } else {
      emptyTitleEl.textContent = 'No matching tasks';
      emptyDescEl.textContent = 'Try clearing your search query or switching filters.';
    }
  } else {
    emptyStateEl.hidden = true;
    const fragment = document.createDocumentFragment();
    filtered.forEach((task) => {
      fragment.appendChild(createTaskElement(task));
    });
    taskListEl.appendChild(fragment);
  }

  lastCompletedId = null;
}

/* ==================== DRAG & DROP REORDERING ==================== */
function handleDragStart(event) {
  const item = event.currentTarget;
  draggedTaskId = item.dataset.id;
  item.classList.add('is-dragging');
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', draggedTaskId);
}

function handleDragOver(event) {
  event.preventDefault();
  const target = event.currentTarget;
  if (target.dataset.id !== draggedTaskId) {
    target.classList.add('is-drag-over');
  }
  event.dataTransfer.dropEffect = 'move';
}

function handleDragLeave(event) {
  event.currentTarget.classList.remove('is-drag-over');
}

function handleDrop(event) {
  event.preventDefault();
  const targetItem = event.currentTarget;
  targetItem.classList.remove('is-drag-over');

  const targetId = targetItem.dataset.id;
  if (!draggedTaskId || !targetId || draggedTaskId === targetId) return;

  const fromIndex = tasks.findIndex((t) => t.id === draggedTaskId);
  const toIndex = tasks.findIndex((t) => t.id === targetId);
  if (fromIndex === -1 || toIndex === -1) return;

  const [movedTask] = tasks.splice(fromIndex, 1);
  tasks.splice(toIndex, 0, movedTask);

  saveToLocalStorage();
  renderTasks();
  showToast('Task order updated');
}

function handleDragEnd(event) {
  event.currentTarget.classList.remove('is-dragging');
  document.querySelectorAll('.task-item.is-drag-over').forEach((el) => {
    el.classList.remove('is-drag-over');
  });
  draggedTaskId = null;
}

/* ==================== EDIT MODAL ==================== */
function openEditModal(taskId) {
  const task = tasks.find((t) => t.id === taskId);
  if (!task || !editModal) return;

  editTaskIdInput.value = task.id;
  editTitleInput.value = task.title;
  editCategorySelect.value = task.category;
  editDueDateInput.value = task.dueDate || '';
  editPrioritySelect.value = task.priority || 'Medium';

  editModal.hidden = false;
  editTitleInput.focus();
}

function closeEditModal() {
  if (!editModal) return;
  editModal.hidden = true;
}

/* ==================== EVENT LISTENERS ==================== */
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = taskTitleInput.value.trim();

  if (!title) {
    formErrorEl.textContent = 'Please enter a task title before adding.';
    formErrorEl.hidden = false;
    taskTitleInput.focus();
    return;
  }

  formErrorEl.hidden = true;
  createTask({
    title,
    category: taskCategorySelect.value,
    dueDate: taskDueDateInput.value,
    priority: taskPrioritySelect.value
  });

  taskTitleInput.value = '';
  taskDueDateInput.value = '';
  taskTitleInput.focus();
});

statusFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    statusFilterBtns.forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    currentStatusFilter = btn.dataset.status || 'all';
    renderTasks();
  });
});

categoryFilterSelect.addEventListener('change', () => {
  currentCategoryFilter = categoryFilterSelect.value;
  renderTasks();
});

searchInput.addEventListener('input', () => {
  currentSearchQuery = searchInput.value;
  renderTasks();
});

clearCompletedBtn.addEventListener('click', clearCompletedTasks);

editForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = editTaskIdInput.value;
  const title = editTitleInput.value.trim();

  if (!title) {
    editTitleInput.focus();
    showToast('Task title cannot be empty');
    return;
  }

  updateTask(id, {
    title,
    category: editCategorySelect.value,
    dueDate: editDueDateInput.value,
    priority: editPrioritySelect.value
  });
  closeEditModal();
});

editCloseBtn.addEventListener('click', closeEditModal);
editCancelBtn.addEventListener('click', closeEditModal);
editModal.addEventListener('click', (event) => {
  if (event.target === editModal) closeEditModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !editModal.hidden) {
    closeEditModal();
  }
});

themeToggleBtn?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (_) {}
});

/* ==================== INITIALIZATION ==================== */
loadFromLocalStorage();
renderTasks();
