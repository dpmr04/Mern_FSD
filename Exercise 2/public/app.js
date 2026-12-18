const authView = document.querySelector("#auth-view");
const dashboardView = document.querySelector("#dashboard-view");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const authMessage = document.querySelector("#auth-message");
const userChip = document.querySelector("#user-chip");
const logoutButton = document.querySelector("#logout-button");
const editDialog = document.querySelector("#edit-dialog");
const editForm = document.querySelector("#edit-form");
const editMessage = document.querySelector("#edit-message");
const adminPanel = document.querySelector("#admin-panel");
const usersTableBody = document.querySelector("#users-table-body");
const usersEmpty = document.querySelector("#users-empty");
const toast = document.querySelector("#toast");

let currentUser = null;
let editingUserId = null;
let toastTimer;

const request = async (url, options = {}) => {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      credentials: "same-origin",
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the API is running.");
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || "The request could not be completed.");
    error.status = response.status;
    error.details = payload.errors || [];
    throw error;
  }
  return payload;
};

const setMessage = (element, message, type = "error") => {
  element.textContent = message;
  element.classList.toggle("success", type === "success");
};

const showToast = (message, type = "success") => {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.toggle("error", type === "error");
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 4200);
};

const setBusy = (form, busy, busyText) => {
  const button = form.querySelector('button[type="submit"]');
  if (!button) return;
  button.disabled = busy;
  if (busy) {
    button.dataset.originalText = button.querySelector("span")?.textContent || button.textContent;
    const label = button.querySelector("span");
    if (label) label.textContent = busyText;
  } else {
    const label = button.querySelector("span");
    if (label && button.dataset.originalText) label.textContent = button.dataset.originalText;
    delete button.dataset.originalText;
  }
};

const displayAuthMode = (mode) => {
  const registering = mode === "register";
  loginForm.hidden = registering;
  registerForm.hidden = !registering;
  document.querySelector("#auth-heading").textContent = registering
    ? "Create your account"
    : "Sign in to your account";
  document.querySelector("#auth-subheading").textContent = registering
    ? "Set up your profile to get started."
    : "Enter your details to continue to your workspace.";
  document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
    const active = tab.dataset.authTab === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  setMessage(authMessage, "");
};

document.querySelectorAll("[data-auth-tab]").forEach((tab) => {
  tab.addEventListener("click", () => displayAuthMode(tab.dataset.authTab));
});

const initialsFor = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "?";

const formattedDate = (date) => {
  if (!date) return "—";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
};

const renderProfile = () => {
  document.querySelector("#welcome-heading").textContent =
    `Welcome back, ${currentUser.name.split(/\s+/)[0]}.`;
  document.querySelector("#profile-name").textContent = currentUser.name;
  document.querySelector("#profile-email").textContent = currentUser.email;
  document.querySelector("#profile-age").textContent = currentUser.age;
  document.querySelector("#profile-role").textContent = currentUser.role;
  document.querySelector("#profile-created").textContent = formattedDate(currentUser.createdAt);
  document.querySelector("#profile-avatar").textContent = initialsFor(currentUser.name);

  const badge = document.querySelector("#role-badge");
  badge.textContent = currentUser.role;
  badge.classList.toggle("admin", currentUser.role === "ADMIN");
  userChip.textContent = currentUser.name;
};

const displayDashboard = async () => {
  authView.hidden = true;
  dashboardView.hidden = false;
  userChip.hidden = false;
  logoutButton.hidden = false;
  adminPanel.hidden = currentUser.role !== "ADMIN";
  renderProfile();

  if (currentUser.role === "ADMIN") {
    await loadUsers();
  }
};

const displaySignedOut = () => {
  currentUser = null;
  dashboardView.hidden = true;
  authView.hidden = false;
  userChip.hidden = true;
  logoutButton.hidden = true;
  displayAuthMode("login");
};

const validationMessage = (error) => {
  const details = Array.isArray(error.details) ? error.details.join(" · ") : "";
  return details ? `${error.message}: ${details}` : error.message;
};

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(authMessage, "");
  setBusy(loginForm, true, "Signing in…");

  try {
    const formData = new FormData(loginForm);
    const result = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });
    currentUser = result.data;
    loginForm.reset();
    await displayDashboard();
  } catch (error) {
    setMessage(authMessage, validationMessage(error));
  } finally {
    setBusy(loginForm, false);
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(authMessage, "");
  setBusy(registerForm, true, "Creating account…");

  try {
    const formData = new FormData(registerForm);
    const result = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
        age: Number(formData.get("age")),
      }),
    });
    registerForm.reset();
    displayAuthMode("login");
    loginForm.elements.email.value = result.data.email;
    setMessage(authMessage, result.message || "Account created. You can now sign in.", "success");
  } catch (error) {
    setMessage(authMessage, validationMessage(error));
  } finally {
    setBusy(registerForm, false);
  }
});

logoutButton.addEventListener("click", async () => {
  logoutButton.disabled = true;
  try {
    const result = await request("/api/auth/logout", { method: "POST" });
    displaySignedOut();
    showToast(result.message || "You have signed out.");
  } catch (error) {
    if (error.status === 401) {
      displaySignedOut();
    } else {
      showToast(error.message, "error");
    }
  } finally {
    logoutButton.disabled = false;
  }
});

const createCell = (content) => {
  const cell = document.createElement("td");
  cell.textContent = content;
  return cell;
};

const renderUserRow = (user) => {
  const row = document.createElement("tr");
  const personCell = document.createElement("td");
  const identity = document.createElement("div");
  const avatar = document.createElement("span");
  const details = document.createElement("span");
  const name = document.createElement("span");
  const email = document.createElement("span");

  identity.className = "person-cell";
  avatar.className = "avatar";
  avatar.textContent = initialsFor(user.name);
  details.className = "person-details";
  name.className = "person-name";
  name.textContent = user.name;
  email.className = "person-email";
  email.textContent = user.email;
  details.append(name, email);
  identity.append(avatar, details);
  personCell.append(identity);
  row.append(personCell, createCell(String(user.age)));

  const roleCell = document.createElement("td");
  const role = document.createElement("span");
  role.className = `table-role ${user.role === "USER" ? "user" : ""}`;
  role.textContent = user.role;
  roleCell.append(role);
  row.append(roleCell, createCell(formattedDate(user.createdAt)));

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  const editButton = document.createElement("button");
  const deleteButton = document.createElement("button");
  actions.className = "row-actions";
  editButton.className = "row-action";
  editButton.type = "button";
  editButton.textContent = "Edit";
  editButton.addEventListener("click", () => openEditor(user));
  deleteButton.className = "row-action danger";
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.disabled = user._id === currentUser._id;
  deleteButton.title = deleteButton.disabled
    ? "You cannot delete your own active administrator account."
    : "Delete this account";
  deleteButton.addEventListener("click", () => removeUser(user));
  actions.append(editButton, deleteButton);
  actionsCell.append(actions);
  row.append(actionsCell);
  usersTableBody.append(row);
};

const loadUsers = async () => {
  const refreshButton = document.querySelector("#refresh-users-button");
  refreshButton.disabled = true;
  try {
    const result = await request("/api/users");
    usersTableBody.replaceChildren();
    result.data.forEach(renderUserRow);
    usersEmpty.hidden = result.data.length > 0;
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    refreshButton.disabled = false;
  }
};

document.querySelector("#refresh-users-button").addEventListener("click", loadUsers);
document.querySelector("#edit-profile-button").addEventListener("click", () => openEditor(currentUser));
document.querySelector("#close-dialog-button").addEventListener("click", () => editDialog.close());
document.querySelector("#cancel-edit-button").addEventListener("click", () => editDialog.close());

const openEditor = (user) => {
  editingUserId = user._id;
  editForm.elements.name.value = user.name;
  editForm.elements.email.value = user.email;
  editForm.elements.age.value = user.age;
  editForm.elements.password.value = "";
  editForm.elements.role.value = user.role;
  const isAdmin = currentUser.role === "ADMIN";
  document.querySelector("#edit-role-field").hidden = !isAdmin;
  document.querySelector("#edit-dialog-title").textContent =
    user._id === currentUser._id ? "Edit your profile" : "Edit account";
  setMessage(editMessage, "");
  editDialog.showModal();
};

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(editMessage, "");
  setBusy(editForm, true, "Saving…");

  try {
    const formData = new FormData(editForm);
    const changes = {
      name: formData.get("name"),
      email: formData.get("email"),
      age: Number(formData.get("age")),
    };
    if (currentUser.role === "ADMIN") {
      changes.role = formData.get("role");
    }
    if (formData.get("password")) {
      changes.password = formData.get("password");
    }

    const result = await request(`/api/users/${editingUserId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
    if (editingUserId === currentUser._id) {
      currentUser = result.data;
      renderProfile();
    }
    editDialog.close();
    showToast(result.message || "Account updated.");
    if (currentUser.role === "ADMIN") {
      await loadUsers();
    }
  } catch (error) {
    setMessage(editMessage, validationMessage(error));
  } finally {
    setBusy(editForm, false);
  }
});

const removeUser = async (user) => {
  if (!window.confirm(`Delete ${user.name}'s account? This cannot be undone.`)) return;
  try {
    const result = await request(`/api/users/${user._id}`, { method: "DELETE" });
    showToast(result.message || "Account deleted.");
    await loadUsers();
  } catch (error) {
    showToast(error.message, "error");
  }
};

const initialize = async () => {
  try {
    const result = await request("/api/auth/me");
    currentUser = result.data;
    await displayDashboard();
  } catch (error) {
    displaySignedOut();
    if (error.status !== 401) {
      setMessage(authMessage, error.message);
    }
  }
};

initialize();
