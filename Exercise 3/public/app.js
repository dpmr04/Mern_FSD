const authView = document.querySelector("#auth-view");
const dashboardView = document.querySelector("#dashboard-view");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const authMessage = document.querySelector("#auth-message");
const userChip = document.querySelector("#user-chip");
const logoutButton = document.querySelector("#logout-button");
const requestDialog = document.querySelector("#request-dialog");
const requestForm = document.querySelector("#request-form");
const requestFormMessage = document.querySelector("#request-form-message");
const detailDialog = document.querySelector("#detail-dialog");
const adminUsersPanel = document.querySelector("#admin-users-panel");
const requestsTableBody = document.querySelector("#requests-table-body");
const requestsEmpty = document.querySelector("#requests-empty");
const usersTableBody = document.querySelector("#users-table-body");
const usersEmpty = document.querySelector("#users-empty");
const toast = document.querySelector("#toast");

let currentUser = null;
let requests = [];
let editingRequestId = null;
let activeRequestId = null;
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
    throw new Error("Cannot reach the server. Check that the application is running.");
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
  const label = button.querySelector("span");
  if (busy) {
    button.dataset.originalText = label ? label.textContent : button.textContent;
    button.disabled = true;
    if (label) label.textContent = busyText;
    else button.textContent = busyText;
    return;
  }

  button.disabled = false;
  if (label && button.dataset.originalText) {
    label.textContent = button.dataset.originalText;
  } else if (button.dataset.originalText) {
    button.textContent = button.dataset.originalText;
  }
  delete button.dataset.originalText;
};

const displayAuthMode = (mode) => {
  const registering = mode === "register";
  loginForm.hidden = registering;
  registerForm.hidden = !registering;
  document.querySelector("#auth-heading").textContent = registering
    ? "Create your account"
    : "Sign in to your account";
  document.querySelector("#auth-subheading").textContent = registering
    ? "Set up your profile to start an application."
    : "Enter your details to view your loan requests.";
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
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase() || "?";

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

const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const displayName = (value) => {
  if (!value) return "—";
  return typeof value === "string" ? value : value.name || "—";
};

const displayEmail = (value) => {
  if (!value || typeof value === "string") return "";
  return value.email || "";
};

const setUserHeader = () => {
  const firstName = currentUser.name.trim().split(/\s+/)[0];
  document.querySelector("#welcome-heading").textContent =
    currentUser.role === "ADMIN" ? "Review the lending queue." : `Welcome back, ${firstName}.`;
  document.querySelector("#dashboard-eyebrow").innerHTML =
    currentUser.role === "ADMIN"
      ? '<span class="eyebrow-line"></span> BANK ADMINISTRATION'
      : '<span class="eyebrow-line"></span> CUSTOMER PORTAL';
  document.querySelector("#dashboard-copy").textContent =
    currentUser.role === "ADMIN"
      ? "Review customer applications and manage accounts."
      : "Track applications and keep your next step in view.";
  document.querySelector("#requests-eyebrow").textContent =
    currentUser.role === "ADMIN" ? "APPLICATION QUEUE" : "YOUR APPLICATIONS";
  document.querySelector("#requests-title").textContent =
    currentUser.role === "ADMIN" ? "All loan requests" : "Loan requests";
  document.querySelector("#request-caption").textContent =
    currentUser.role === "ADMIN"
      ? "Open an application to review, approve, or reject it."
      : "Each request stays editable until it is reviewed.";
  document.querySelector("#role-badge").textContent = currentUser.role;
  document.querySelector("#role-badge").classList.toggle("admin", currentUser.role === "ADMIN");
  userChip.textContent = currentUser.name;
};

const displayDashboard = async () => {
  authView.hidden = true;
  dashboardView.hidden = false;
  userChip.hidden = false;
  logoutButton.hidden = false;
  adminUsersPanel.hidden = currentUser.role !== "ADMIN";
  document.querySelector("#new-request-button").hidden = currentUser.role !== "USER";
  document.body.classList.toggle("user-view", currentUser.role !== "ADMIN");
  document.querySelector("#status-filter").value = "ALL";
  setUserHeader();
  await loadRequests();
  if (currentUser.role === "ADMIN") await loadUsers();
};

const displaySignedOut = () => {
  currentUser = null;
  requests = [];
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
    if (error.status === 401) displaySignedOut();
    else showToast(error.message, "error");
  } finally {
    logoutButton.disabled = false;
  }
});

const createCell = (content) => {
  const cell = document.createElement("td");
  cell.textContent = content;
  return cell;
};

const actionButton = (label, className, handler, disabled = false, title = "") => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.disabled = disabled;
  button.title = title;
  button.addEventListener("click", handler);
  return button;
};

const createPersonCell = (user) => {
  const cell = document.createElement("td");
  const identity = document.createElement("div");
  const avatar = document.createElement("span");
  const details = document.createElement("span");
  const name = document.createElement("span");
  const email = document.createElement("span");
  identity.className = "person-cell";
  avatar.className = "avatar";
  avatar.textContent = initialsFor(user && user.name);
  details.className = "person-details";
  name.className = "person-name";
  name.textContent = displayName(user);
  email.className = "person-email";
  email.textContent = displayEmail(user);
  details.append(name, email);
  identity.append(avatar, details);
  cell.append(identity);
  return cell;
};

const renderRequestRow = (loanRequest) => {
  const row = document.createElement("tr");
  if (currentUser.role === "ADMIN") row.append(createPersonCell(loanRequest.user));

  const typeCell = document.createElement("td");
  const type = document.createElement("span");
  const purpose = document.createElement("span");
  type.className = "request-type";
  type.textContent = loanRequest.loanType;
  purpose.className = "request-purpose";
  purpose.textContent = loanRequest.purpose;
  purpose.title = loanRequest.purpose;
  typeCell.append(type, purpose);
  row.append(
    typeCell,
    createCell(formatAmount(loanRequest.amount)),
    createCell(`${loanRequest.tenureMonths} mo`)
  );

  const statusCell = document.createElement("td");
  const status = document.createElement("span");
  status.className = `status-pill status-${loanRequest.status.toLowerCase()}`;
  status.textContent = loanRequest.status;
  statusCell.append(status);
  row.append(statusCell, createCell(formattedDate(loanRequest.createdAt)));

  const actionsCell = document.createElement("td");
  const actions = document.createElement("div");
  actions.className = "row-actions";
  actions.append(
    actionButton(
      currentUser.role === "ADMIN" ? "Review" : "Details",
      "row-action",
      () => openRequestDetails(loanRequest._id)
    )
  );
  if (currentUser.role === "USER" && loanRequest.status === "PENDING") {
    actions.append(
      actionButton("Edit", "row-action", () => openRequestForm(loanRequest)),
      actionButton("Cancel", "row-action danger", () => cancelRequest(loanRequest))
    );
  }
  actionsCell.append(actions);
  row.append(actionsCell);
  requestsTableBody.append(row);
};

const renderRequests = () => {
  const filter = document.querySelector("#status-filter").value;
  const visibleRequests =
    filter === "ALL" ? requests : requests.filter((item) => item.status === filter);
  requestsTableBody.replaceChildren();
  visibleRequests.forEach(renderRequestRow);
  requestsEmpty.hidden = visibleRequests.length > 0;
  document.querySelector("#stat-total").textContent = requests.length;
  document.querySelector("#stat-pending").textContent =
    requests.filter((item) => item.status === "PENDING").length;
  document.querySelector("#stat-approved").textContent =
    requests.filter((item) => item.status === "APPROVED").length;
  document.querySelector("#stat-other").textContent =
    requests.filter((item) => ["REJECTED", "CANCELLED"].includes(item.status)).length;
};

const loadRequests = async () => {
  const refreshButton = document.querySelector("#refresh-requests-button");
  refreshButton.disabled = true;
  try {
    const route = currentUser.role === "ADMIN" ? "/api/requests" : "/api/requests/my";
    const result = await request(route);
    requests = result.data;
    renderRequests();
  } catch (error) {
    showToast(error.message, "error");
  } finally {
    refreshButton.disabled = false;
  }
};

document.querySelector("#refresh-requests-button").addEventListener("click", loadRequests);
document.querySelector("#status-filter").addEventListener("change", renderRequests);

const openRequestForm = (loanRequest = null) => {
  editingRequestId = loanRequest ? loanRequest._id : null;
  document.querySelector("#request-dialog-title").textContent =
    loanRequest ? "Edit pending request" : "New loan request";
  requestForm.elements.loanType.value = loanRequest ? loanRequest.loanType : "";
  requestForm.elements.amount.value = loanRequest ? loanRequest.amount : "";
  requestForm.elements.tenureMonths.value = loanRequest ? loanRequest.tenureMonths : "";
  requestForm.elements.purpose.value = loanRequest ? loanRequest.purpose : "";
  requestForm.querySelector('button[type="submit"]').textContent =
    loanRequest ? "Save changes" : "Submit request";
  setMessage(requestFormMessage, "");
  requestDialog.showModal();
};

document.querySelector("#new-request-button").addEventListener("click", () => openRequestForm());
document.querySelector("#close-request-dialog").addEventListener("click", () => requestDialog.close());
document.querySelector("#cancel-request-dialog").addEventListener("click", () => requestDialog.close());

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(requestFormMessage, "");
  setBusy(requestForm, true, "Saving…");

  try {
    const formData = new FormData(requestForm);
    const body = {
      loanType: formData.get("loanType"),
      amount: Number(formData.get("amount")),
      tenureMonths: Number(formData.get("tenureMonths")),
      purpose: formData.get("purpose"),
    };
    const result = await request(
      editingRequestId
        ? `/api/requests/${editingRequestId}`
        : "/api/requests",
      {
        method: editingRequestId ? "PATCH" : "POST",
        body: JSON.stringify(body),
      }
    );
    requestDialog.close();
    showToast(result.message || "Request saved.");
    await loadRequests();
  } catch (error) {
    setMessage(requestFormMessage, validationMessage(error));
  } finally {
    setBusy(requestForm, false);
  }
});

const cancelRequest = async (loanRequest) => {
  if (!window.confirm(`Cancel your ${loanRequest.loanType.toLowerCase()} loan request?`)) return;
  try {
    const result = await request(`/api/requests/${loanRequest._id}/cancel`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    showToast(result.message || "Request cancelled.");
    await loadRequests();
  } catch (error) {
    showToast(error.message, "error");
  }
};

const addDetail = (label, value, wide = false) => {
  const item = document.createElement("div");
  const title = document.createElement("span");
  const content = document.createElement("span");
  item.className = `detail-item${wide ? " wide" : ""}`;
  title.className = "detail-label";
  title.textContent = label;
  content.className = "detail-value";
  content.textContent = value || "—";
  item.append(title, content);
  document.querySelector("#detail-summary").append(item);
};

const openRequestDetails = async (id) => {
  activeRequestId = id;
  setMessage(document.querySelector("#decision-message"), "");
  document.querySelector("#detail-summary").replaceChildren();
  document.querySelector("#review-info").hidden = true;
  document.querySelector("#decision-panel").hidden = true;
  document.querySelector("#detail-title").textContent = "Loading request…";
  detailDialog.showModal();

  try {
    const result = await request(`/api/requests/${id}`);
    const loanRequest = result.data;
    document.querySelector("#detail-title").textContent =
      `${loanRequest.loanType} loan request`;
    addDetail("Applicant", displayName(loanRequest.user));
    addDetail("Email", displayEmail(loanRequest.user));
    addDetail("Amount", formatAmount(loanRequest.amount));
    addDetail("Tenure", `${loanRequest.tenureMonths} months`);
    addDetail("Status", loanRequest.status);
    addDetail("Submitted", formattedDate(loanRequest.createdAt));
    addDetail("Purpose", loanRequest.purpose, true);

    const reviewInfo = document.querySelector("#review-info");
    if (loanRequest.reviewedBy || loanRequest.remarks) {
      reviewInfo.textContent = [
        loanRequest.reviewedBy
          ? `Reviewed by ${loanRequest.reviewedBy.name} (${loanRequest.reviewedBy.email})`
          : "",
        loanRequest.reviewedAt
          ? `on ${new Date(loanRequest.reviewedAt).toLocaleString()}`
          : "",
        loanRequest.remarks ? `Remarks: ${loanRequest.remarks}` : "",
      ]
        .filter(Boolean)
        .join(" · ");
      reviewInfo.hidden = false;
    }

    const canReview =
      currentUser.role === "ADMIN" && loanRequest.status === "PENDING";
    document.querySelector("#decision-panel").hidden = !canReview;
    document.querySelector("#decision-remarks").value = "";
    document.querySelector("#remarks-required-hint").textContent =
      "Required when rejecting";
  } catch (error) {
    detailDialog.close();
    showToast(error.message, "error");
  }
};

const decideActiveRequest = async (status) => {
  const remarks = document.querySelector("#decision-remarks").value.trim();
  if (status === "REJECTED" && !remarks) {
    setMessage(
      document.querySelector("#decision-message"),
      "Remarks are required when rejecting a request"
    );
    return;
  }

  const approveButton = document.querySelector("#approve-request-button");
  const rejectButton = document.querySelector("#reject-request-button");
  approveButton.disabled = true;
  rejectButton.disabled = true;
  setMessage(document.querySelector("#decision-message"), "");
  try {
    const result = await request(`/api/requests/${activeRequestId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, remarks }),
    });
    detailDialog.close();
    showToast(result.message);
    await loadRequests();
  } catch (error) {
    setMessage(document.querySelector("#decision-message"), validationMessage(error));
  } finally {
    approveButton.disabled = false;
    rejectButton.disabled = false;
  }
};

document
  .querySelector("#approve-request-button")
  .addEventListener("click", () => decideActiveRequest("APPROVED"));
document
  .querySelector("#reject-request-button")
  .addEventListener("click", () => decideActiveRequest("REJECTED"));
document.querySelector("#close-detail-dialog").addEventListener("click", () => detailDialog.close());
document.querySelector("#done-detail-button").addEventListener("click", () => detailDialog.close());

const renderUserRow = (user) => {
  const row = document.createElement("tr");
  row.append(createPersonCell(user), createCell(String(user.age)));

  const roleCell = document.createElement("td");
  const role = document.createElement("span");
  role.className = `table-role ${user.role === "USER" ? "user" : ""}`;
  role.textContent = user.role;
  roleCell.append(role);
  row.append(roleCell, createCell(formattedDate(user.createdAt)));

  const actions = document.createElement("div");
  const actionsCell = document.createElement("td");
  actions.className = "row-actions";
  actions.append(
    actionButton("Requests", "row-action", () => openUserRequests(user)),
    actionButton(
      "Delete",
      "row-action danger",
      () => deleteUser(user),
      user.role === "ADMIN",
      user.role === "ADMIN" ? "Administrator accounts cannot be deleted." : ""
    )
  );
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

const openUserRequests = async (user) => {
  const dialog = document.querySelector("#user-requests-dialog");
  const list = document.querySelector("#user-requests-list");
  const empty = document.querySelector("#user-requests-empty");
  document.querySelector("#user-requests-title").textContent = `${user.name}'s requests`;
  list.replaceChildren();
  empty.hidden = true;
  dialog.showModal();
  try {
    const result = await request(`/api/users/${user._id}/requests`);
    empty.hidden = result.data.length > 0;
    result.data.forEach((loanRequest) => {
      const item = document.createElement("div");
      const details = document.createElement("div");
      const name = document.createElement("span");
      const meta = document.createElement("span");
      const button = actionButton(
        "Open",
        "row-action",
        () => {
          dialog.close();
          openRequestDetails(loanRequest._id);
        }
      );
      item.className = "mini-request";
      name.className = "mini-request-title";
      name.textContent = `${loanRequest.loanType} · ${formatAmount(loanRequest.amount)}`;
      meta.className = "mini-request-meta";
      meta.textContent = `${loanRequest.status} · ${formattedDate(loanRequest.createdAt)}`;
      details.append(name, meta);
      item.append(details, button);
      list.append(item);
    });
  } catch (error) {
    dialog.close();
    showToast(error.message, "error");
  }
};

document
  .querySelector("#close-user-requests")
  .addEventListener("click", () => document.querySelector("#user-requests-dialog").close());

const deleteUser = async (user) => {
  if (!window.confirm(`Delete ${user.name} and all of their loan requests? This cannot be undone.`)) {
    return;
  }
  try {
    const result = await request(`/api/users/${user._id}`, { method: "DELETE" });
    showToast(
      `${result.message} (${result.deletedRequests} request${result.deletedRequests === 1 ? "" : "s"} removed)`
    );
    await Promise.all([loadUsers(), loadRequests()]);
  } catch (error) {
    showToast(error.message, "error");
  }
};

document.querySelector("#user-requests-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});
requestDialog.addEventListener("click", (event) => {
  if (event.target === event.currentTarget) requestDialog.close();
});
detailDialog.addEventListener("click", (event) => {
  if (event.target === event.currentTarget) detailDialog.close();
});

const initialize = async () => {
  try {
    const result = await request("/api/auth/me");
    currentUser = result.data;
    await displayDashboard();
  } catch (error) {
    displaySignedOut();
    if (error.status !== 401) setMessage(authMessage, error.message);
  }
};

initialize();
