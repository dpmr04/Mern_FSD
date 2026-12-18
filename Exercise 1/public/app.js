const state = {
  users: [],
  editingId: null,
  saving: false,
  loadError: null,
};

const elements = {
  addButton: document.querySelector('#add-user-button'),
  adminCount: document.querySelector('#admin-count'),
  connectionStatus: document.querySelector('#connection-status'),
  dialog: document.querySelector('#user-dialog'),
  dialogEyebrow: document.querySelector('#dialog-eyebrow'),
  dialogSubtitle: document.querySelector('#dialog-subtitle'),
  dialogTitle: document.querySelector('#dialog-title'),
  emptyAddButton: document.querySelector('#empty-add-button'),
  emptyDescription: document.querySelector('#empty-description'),
  emptyState: document.querySelector('#empty-state'),
  emptyTitle: document.querySelector('#empty-title'),
  form: document.querySelector('#user-form'),
  formError: document.querySelector('#form-error'),
  passwordField: document.querySelector('#password-field'),
  passwordHint: document.querySelector('#password-field .optional'),
  passwordInput: document.querySelector('#password-field input'),
  refreshButton: document.querySelector('#refresh-button'),
  resultsLabel: document.querySelector('#results-label'),
  saveButton: document.querySelector('#save-user-button'),
  search: document.querySelector('#search-input'),
  sidebarCount: document.querySelector('#sidebar-count'),
  tableBody: document.querySelector('#users-table-body'),
  tableCount: document.querySelector('#table-count'),
  toastRegion: document.querySelector('#toast-region'),
  totalCount: document.querySelector('#total-count'),
  recentCount: document.querySelector('#recent-count'),
};

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Could not connect to the server. Check that the backend is running.');
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details = Array.isArray(body.errors) ? `: ${body.errors.join(', ')}` : '';
    throw new Error(`${body.message || `Request failed (${response.status})`}${details}`);
  }
  return body;
}

function displayValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    try { return JSON.stringify(value); } catch { return '[value]'; }
  }
  return String(value);
}

function initials(user) {
  const name = displayValue(user.name);
  if (name !== '—') {
    const letters = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('');
    return letters || 'U';
  }
  const email = displayValue(user.email);
  return email === '—' ? 'U' : email.slice(0, 1);
}

function createCell(content, className = '') {
  const cell = document.createElement('td');
  if (className) cell.className = className;
  cell.append(content);
  return cell;
}

function makeActionButton(label, symbol, className, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `icon-button ${className || ''}`.trim();
  button.setAttribute('aria-label', label);
  button.title = label;
  button.textContent = symbol;
  button.addEventListener('click', handler);
  return button;
}

function dateLabel(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return displayValue(value);
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

function renderUserRow(user, index) {
  const row = document.createElement('tr');
  const person = document.createElement('div');
  person.className = 'person-cell';
  const avatar = document.createElement('span');
  avatar.className = `avatar tone-${index % 4}`;
  avatar.textContent = initials(user);
  const text = document.createElement('span');
  const name = document.createElement('span');
  name.className = 'person-name';
  name.textContent = displayValue(user.name) === '—' ? 'Unnamed person' : displayValue(user.name);
  name.title = name.textContent;
  const email = document.createElement('span');
  email.className = 'person-email';
  email.textContent = displayValue(user.email);
  email.title = email.textContent;
  text.append(name, email);
  person.append(avatar, text);

  const age = document.createElement('span');
  age.textContent = displayValue(user.age);
  const role = document.createElement('span');
  const roleText = displayValue(user.role || 'USER');
  role.className = `role-badge ${roleText === 'ADMIN' ? 'admin' : (roleText === 'USER' ? '' : 'unknown')}`.trim();
  role.textContent = roleText;
  const added = document.createElement('span');
  added.className = 'date-cell';
  added.textContent = dateLabel(user.createdAt);

  const actions = document.createElement('div');
  actions.className = 'row-actions';
  actions.append(
    makeActionButton('Edit person', '✎', '', () => openEditDialog(user)),
    makeActionButton('Delete person', '⌫', 'delete', () => deleteUser(user)),
  );
  row.append(
    createCell(person),
    createCell(age),
    createCell(role),
    createCell(added, 'date-cell'),
    createCell(actions),
  );
  return row;
}

function render() {
  const query = elements.search.value.trim().toLowerCase();
  const visibleUsers = state.users.filter((user) => {
    if (!query) return true;
    return Object.entries(user)
      .filter(([key]) => key !== 'password' && key !== '__v')
      .some(([, value]) => displayValue(value).toLowerCase().includes(query));
  });

  elements.tableBody.replaceChildren(...visibleUsers.map(renderUserRow));
  elements.tableCount.textContent = String(visibleUsers.length);
  elements.sidebarCount.textContent = String(state.users.length);
  elements.totalCount.textContent = String(state.users.length);
  elements.adminCount.textContent = String(
    state.users.filter((user) => displayValue(user.role).toUpperCase() === 'ADMIN').length,
  );
  elements.recentCount.textContent = String(
    state.users.filter((user) => {
      if (!user.createdAt) return false;
      const age = Date.now() - new Date(user.createdAt).getTime();
      return Number.isFinite(age) && age >= 0 && age < 7 * 24 * 60 * 60 * 1000;
    }).length,
  );
  elements.resultsLabel.textContent = `Showing ${visibleUsers.length} ${visibleUsers.length === 1 ? 'person' : 'people'}`;
  elements.emptyState.hidden = visibleUsers.length > 0;
  if (state.loadError) {
    elements.emptyTitle.textContent = 'Could not load people';
    elements.emptyDescription.textContent = state.loadError;
    elements.emptyAddButton.hidden = true;
  } else if (query && visibleUsers.length === 0) {
    elements.emptyTitle.textContent = 'No matches found';
    elements.emptyDescription.textContent = 'Try another name, email, or search term.';
    elements.emptyAddButton.hidden = true;
  } else {
    elements.emptyTitle.textContent = 'No people yet';
    elements.emptyDescription.textContent = 'Add your first person to get started.';
    elements.emptyAddButton.hidden = false;
  }
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.setAttribute('role', isError ? 'alert' : 'status');
  toast.textContent = message;
  elements.toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), 4000);
}

async function loadUsers({ quiet = false } = {}) {
  try {
    const result = await request('/api/users');
    state.users = Array.isArray(result.data) ? result.data : [];
    state.loadError = null;
    elements.connectionStatus.textContent = 'connected';
    elements.connectionStatus.previousElementSibling.classList.add('connected');
    render();
  } catch (error) {
    elements.connectionStatus.textContent = 'offline';
    elements.connectionStatus.previousElementSibling.classList.remove('connected');
    if (!quiet) showToast(error.message, true);
    state.users = [];
    state.loadError = error.message;
    render();
  }
}

function resetForm() {
  elements.form.reset();
  elements.formError.hidden = true;
  elements.formError.textContent = '';
  elements.saveButton.disabled = false;
  state.saving = false;
}

function openCreateDialog() {
  resetForm();
  state.editingId = null;
  elements.dialogEyebrow.textContent = 'NEW RECORD';
  elements.dialogTitle.textContent = 'Add a person';
  elements.dialogSubtitle.textContent = 'Create a new user record.';
  elements.saveButton.textContent = 'Create person';
  elements.passwordField.hidden = false;
  elements.passwordHint.textContent = 'optional';
  elements.passwordInput.placeholder = 'Password is stored securely';
  elements.dialog.showModal();
  elements.form.elements.name.focus();
}

function safeExtraFields(value) {
  const hidden = new Set(['_id', '__v', 'createdAt', 'updatedAt', 'name', 'email', 'age', 'role', 'password']);
  const extra = {};
  for (const [key, fieldValue] of Object.entries(value)) {
    if (!hidden.has(key)) extra[key] = fieldValue;
  }
  return extra;
}

function openEditDialog(user) {
  resetForm();
  state.editingId = user._id;
  elements.dialogEyebrow.textContent = 'EDIT RECORD';
  elements.dialogTitle.textContent = 'Edit person';
  elements.dialogSubtitle.textContent = 'Update this user record. Leave fields blank to keep their existing values.';
  elements.saveButton.textContent = 'Save changes';
  elements.passwordField.hidden = false;
  elements.passwordHint.textContent = 'leave blank to keep current';
  elements.passwordInput.placeholder = 'Enter a new password';
  elements.form.elements.name.value = typeof user.name === 'string' ? user.name : '';
  elements.form.elements.email.value = typeof user.email === 'string' ? user.email : '';
  elements.form.elements.age.value = user.age === undefined || user.age === null ? '' : String(user.age);
  elements.form.elements.role.value = typeof user.role === 'string' ? user.role : '';
  elements.form.elements.extra.value = JSON.stringify(safeExtraFields(user), null, 2);
  elements.dialog.showModal();
  elements.form.elements.name.focus();
}

function fieldValue(name) {
  const value = elements.form.elements[name].value.trim();
  if (!value) return undefined;
  if (name === 'age') {
    const number = Number(value);
    return Number.isNaN(number) ? value : number;
  }
  return value;
}

function buildPayload() {
  const extraText = elements.form.elements.extra.value.trim();
  let extra = {};
  if (extraText) {
    try {
      extra = JSON.parse(extraText);
    } catch {
      throw new Error('Additional properties must contain valid JSON.');
    }
    if (!extra || typeof extra !== 'object' || Array.isArray(extra)) {
      throw new Error('Additional properties must be a JSON object.');
    }
  }

  const payload = { ...extra };
  for (const name of ['name', 'email', 'age', 'role']) {
    const value = fieldValue(name);
    if (value !== undefined) payload[name] = value;
  }
  const password = elements.form.elements.password.value;
  if (password !== '') payload.password = password;
  if (state.editingId && Object.keys(payload).length === 0) {
    throw new Error('Enter at least one field to update.');
  }
  return payload;
}

async function saveUser(event) {
  event.preventDefault();
  if (state.saving) return;
  elements.formError.hidden = true;

  let payload;
  try {
    payload = buildPayload();
  } catch (error) {
    elements.formError.textContent = error.message;
    elements.formError.hidden = false;
    return;
  }

  state.saving = true;
  elements.saveButton.disabled = true;
  elements.saveButton.textContent = state.editingId ? 'Saving…' : 'Creating…';

  try {
    if (state.editingId) {
      await request(`/api/users/${encodeURIComponent(state.editingId)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      showToast('Person updated successfully.');
    } else {
      await request('/api/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      showToast('Person created successfully.');
    }
    elements.dialog.close();
    await loadUsers({ quiet: true });
  } catch (error) {
    elements.formError.textContent = error.message;
    elements.formError.hidden = false;
  } finally {
    state.saving = false;
    elements.saveButton.disabled = false;
    elements.saveButton.textContent = state.editingId ? 'Save changes' : 'Create person';
  }
}

async function deleteUser(user) {
  const label = displayValue(user.name) === '—' ? 'this person' : displayValue(user.name);
  if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) return;
  try {
    await request(`/api/users/${encodeURIComponent(user._id)}`, { method: 'DELETE' });
    showToast('Person deleted successfully.');
    await loadUsers({ quiet: true });
  } catch (error) {
    showToast(error.message, true);
  }
}

elements.addButton.addEventListener('click', openCreateDialog);
elements.emptyAddButton.addEventListener('click', openCreateDialog);
elements.refreshButton.addEventListener('click', () => loadUsers());
elements.search.addEventListener('input', render);
elements.form.addEventListener('submit', saveUser);
document.querySelectorAll('.close-dialog').forEach((button) => {
  button.addEventListener('click', () => elements.dialog.close());
});
elements.dialog.addEventListener('close', resetForm);
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && document.activeElement !== elements.search && !elements.dialog.open) {
    event.preventDefault();
    elements.search.focus();
  }
  if (event.key === 'Escape' && elements.dialog.open && state.saving) {
    event.preventDefault();
  }
});

loadUsers();
