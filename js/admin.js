// Данные системы
let users = JSON.parse(localStorage.getItem("users")) || [];
let invitations = JSON.parse(localStorage.getItem("invitations")) || [];
let teams = JSON.parse(localStorage.getItem("teams")) || {};

// Инициализация данных по умолчанию
function initializeData() {
  // Проверяем авторизацию
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser || currentUser.role !== "admin") {
    alert("Доступ запрещен. Требуются права администратора.");
    window.location.href = "login.html";
    return;
  }
  // Функция для принудительного обновления всех данных
  function refreshAllData() {
    loadInvitationsList();
    loadUsersList();
    loadTeamsData();
    updateStats();
  }

  // Вызывайте эту функцию после важных действий
  // Добавляем администратора если его нет
  if (!users.find((u) => u.role === "admin")) {
    users.push({
      id: 1,
      email: "tee.cuss13@gmail.com",
      password: "12345",
      role: "admin",
      name: "Администратор Системы",
      status: "active",
      registrationDate: new Date().toISOString(),
    });
    localStorage.setItem("users", JSON.stringify(users));
  }

  // Инициализируем команды
  if (Object.keys(teams).length === 0) {
    teams = {
      u10: { name: "U10 (до 10 лет)", coach: null, players: [] },
      u12: { name: "U12 (до 12 лет)", coach: null, players: [] },
      u14: { name: "U14 (до 14 лет)", coach: null, players: [] },
      u16: { name: "U16 (до 16 лет)", coach: null, players: [] },
      u18: { name: "U18 (до 18 лет)", coach: null, players: [] },
    };
    localStorage.setItem("teams", JSON.stringify(teams));
  }
}

document.addEventListener("DOMContentLoaded", function () {
  initializeData();
  loadData();
  initTabs();
  initInvitationTypes();
  setupFormHandlers();
  setupLogout();
  setupModalHandlers(); // Добавляем обработчики для модального окна
});

function setupLogout() {
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function (e) {
      e.preventDefault();
      localStorage.removeItem("currentUser");
      window.location.href = "login.html";
    });
  }
}

function setupModalHandlers() {
  // Закрытие модального окна приглашения
  const invitationModal = document.getElementById("invitationModal");
  if (invitationModal) {
    invitationModal.addEventListener("click", function (e) {
      if (e.target === this) {
        closeInvitationModal();
      }
    });
  }

  // Закрытие модального окна управления командой
  const teamModal = document.getElementById("teamManagementModal");
  if (teamModal) {
    teamModal.addEventListener("click", function (e) {
      if (e.target === this) {
        closeTeamManagementModal();
      }
    });
  }

  // Закрытие по ESC
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeInvitationModal();
      closeTeamManagementModal();
    }
  });
}

function loadData() {
  loadInvitationsList();
  loadUsersList();
  loadTeamsData();
  loadPlayerSelect();
  updateStats();
}

function initTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const tabId = this.getAttribute("data-tab");

      tabBtns.forEach((b) => b.classList.remove("active"));
      tabPanes.forEach((p) => p.classList.remove("active"));

      this.classList.add("active");
      document.getElementById(tabId).classList.add("active");

      if (tabId === "pending-invitations") {
        loadInvitationsList();
      } else if (tabId === "user-management") {
        loadUsersList();
      }
    });
  });
}

function initInvitationTypes() {
  const typeCards = document.querySelectorAll(".invitation-type-card");
  const invitationForms = document.querySelectorAll(".invitation-form");

  typeCards.forEach((card) => {
    card.addEventListener("click", function () {
      const type = this.getAttribute("data-type");

      typeCards.forEach((c) => c.classList.remove("active"));
      invitationForms.forEach((f) => f.classList.remove("active"));

      this.classList.add("active");
      document.getElementById(`${type}-form`).classList.add("active");
    });
  });
}

function setupFormHandlers() {
  const coachForm = document.getElementById("coachInvitationForm");
  if (coachForm) {
    coachForm.addEventListener("submit", function (e) {
      e.preventDefault();
      inviteCoach();
    });
  }

  const parentForm = document.getElementById("parentInvitationForm");
  if (parentForm) {
    parentForm.addEventListener("submit", function (e) {
      e.preventDefault();
      inviteParent();
    });
  }

  const playerForm = document.getElementById("playerInvitationForm");
  if (playerForm) {
    playerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      createPlayer();
    });
  }
}

// Функция приглашения тренера
// Функция приглашения тренера
async function inviteCoach() {
  const formData = {
    firstName: document.getElementById("coachFirstName").value.trim(),
    lastName: document.getElementById("coachLastName").value.trim(),
    email: document.getElementById("coachEmail").value.trim().toLowerCase(),
    phone: document.getElementById("coachPhone").value.trim(),
    team: document.getElementById("coachTeam").value,
    experience: document.getElementById("coachExperience").value,
  };

  if (!validateCoachData(formData)) return;

  const invitation = {
    id: generateId(),
    type: "coach",
    email: formData.email,
    data: formData,
    status: "pending",
    created: new Date().toISOString(),
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };

  invitations.push(invitation);
  localStorage.setItem("invitations", JSON.stringify(invitations));

  // ИСПРАВЛЕННАЯ ССЫЛКА - правильный путь
  const currentUrl = window.location.href;
  const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/"));
  const invitationLink = `${baseUrl}/complete-registration.html?token=${invitation.id}`;

  // Показываем модальное окно с приглашением
  showInvitationModal(invitation, formData, invitationLink);

  updateStats();
  document.getElementById("coachInvitationForm").reset();
}

// Функция приглашения родителя
async function inviteParent() {
  const formData = {
    firstName: document.getElementById("parentFirstName").value.trim(),
    lastName: document.getElementById("parentLastName").value.trim(),
    email: document.getElementById("parentEmail").value.trim().toLowerCase(),
    phone: document.getElementById("parentPhone").value.trim(),
    playerId: document.getElementById("parentPlayer").value,
    relationship: document.getElementById("parentRelationship").value,
  };

  if (!validateParentData(formData)) return;

  const invitation = {
    id: generateId(),
    type: "parent",
    email: formData.email,
    data: formData,
    status: "pending",
    created: new Date().toISOString(),
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };

  invitations.push(invitation);
  localStorage.setItem("invitations", JSON.stringify(invitations));

  // ИСПРАВЛЕННАЯ ССЫЛКА - правильный путь
  const currentUrl = window.location.href;
  const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/"));
  const invitationLink = `${baseUrl}/complete-registration.html?token=${invitation.id}`;

  // Показываем модальное окно с приглашением
  showInvitationModal(invitation, formData, invitationLink);

  updateStats();
  document.getElementById("parentInvitationForm").reset();
}

// Функция создания футболиста
// Функция создания футболиста
async function createPlayer() {
  const formData = {
    firstName: document.getElementById("playerFirstName").value.trim(),
    lastName: document.getElementById("playerLastName").value.trim(),
    email: document.getElementById("playerEmail").value.trim().toLowerCase(),
    birthDate: document.getElementById("playerBirthDate").value,
    position: document.getElementById("playerPosition").value,
    team: document.getElementById("playerTeam").value,
    parentEmail: document
      .getElementById("playerParentEmail")
      .value.trim()
      .toLowerCase(),
    medicalInfo: document.getElementById("playerMedicalInfo").value.trim(),
    createLogin: document.getElementById("playerCreateLogin").checked,
  };

  if (!validatePlayerData(formData)) return;

  // Создаем пользователя футболиста
  const playerUser = {
    id: generateId(),
    email: formData.email,
    password: "temp123", // Временный пароль
    role: "player",
    firstName: formData.firstName,
    lastName: formData.lastName,
    name: `${formData.firstName} ${formData.lastName}`,
    birthDate: formData.birthDate,
    position: formData.position,
    team: formData.team,
    medicalInfo: formData.medicalInfo,
    status: formData.createLogin ? "active" : "pending",
    registrationDate: new Date().toISOString(),
    needsPassword: formData.createLogin, // Если создан логин, нужно сменить пароль
    parentEmail: formData.parentEmail || null,
  };

  // Добавляем футболиста в users
  users.push(playerUser);
  localStorage.setItem("users", JSON.stringify(users));

  // Обновляем команду
  if (teams[formData.team]) {
    teams[formData.team].players.push(playerUser.id);
    localStorage.setItem("teams", JSON.stringify(teams));
  }

  // Если указан email родителя, создаем приглашение для родителя
  if (formData.parentEmail) {
    const parentInvitation = {
      id: generateId(),
      type: "parent",
      email: formData.parentEmail,
      data: {
        firstName: "Родитель", // Можно запросить имя родителя отдельно
        lastName: playerUser.lastName,
        playerId: playerUser.id,
        playerName: playerUser.name,
        relationship: "parent",
      },
      status: "pending",
      created: new Date().toISOString(),
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };

    invitations.push(parentInvitation);
    localStorage.setItem("invitations", JSON.stringify(invitations));

    // Показываем ссылку для родителя
    const currentUrl = window.location.href;
    const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/"));
    const invitationLink = `${baseUrl}/complete-registration.html?token=${parentInvitation.id}`;

    showSuccessMessage(
      `Футболист ${playerUser.name} успешно добавлен в систему!<br>
       Ссылка для регистрации родителя: <a href="${invitationLink}" target="_blank">${invitationLink}</a>`
    );
  } else {
    showSuccessMessage(
      `Футболист ${playerUser.name} успешно добавлен в систему!<br>
       ${
         formData.createLogin
           ? "Футболист может войти в систему с email: " +
             formData.email +
             " и временным паролем: temp123"
           : "Учетная запись ожидает активации администратором."
       }`
    );
  }

  updateStats();
  loadTeamsData();
  loadPlayerSelect(); // Обновляем список футболистов для привязки родителей
  document.getElementById("playerInvitationForm").reset();
}

// Валидация данных
function validateCoachData(data) {
  if (!data.firstName || !data.lastName || !data.email || !data.team) {
    showError("Заполните все обязательные поля");
    return false;
  }

  if (!isValidEmail(data.email)) {
    showError("Введите корректный email");
    return false;
  }

  if (users.find((u) => u.email === data.email)) {
    showError("Пользователь с таким email уже существует");
    return false;
  }

  if (
    invitations.find((i) => i.email === data.email && i.status === "pending")
  ) {
    showError("Приглашение для этого email уже отправлено");
    return false;
  }

  return true;
}

function validateParentData(data) {
  if (
    !data.firstName ||
    !data.lastName ||
    !data.email ||
    !data.phone ||
    !data.playerId ||
    !data.relationship
  ) {
    showError("Заполните все обязательные поля");
    return false;
  }

  if (!isValidEmail(data.email)) {
    showError("Введите корректный email");
    return false;
  }

  if (users.find((u) => u.email === data.email)) {
    showError("Пользователь с таким email уже существует");
    return false;
  }

  if (
    invitations.find((i) => i.email === data.email && i.status === "pending")
  ) {
    showError("Приглашение для этого email уже отправлено");
    return false;
  }

  return true;
}

function validatePlayerData(data) {
  if (
    !data.firstName ||
    !data.lastName ||
    !data.email ||
    !data.birthDate ||
    !data.team
  ) {
    showError("Заполните все обязательные поля");
    return false;
  }

  if (!isValidEmail(data.email)) {
    showError("Введите корректный email футболиста");
    return false;
  }

  // Проверяем, нет ли уже пользователя с таким email
  if (users.find((u) => u.email === data.email)) {
    showError("Пользователь с таким email уже существует");
    return false;
  }

  // Проверка возраста и команды
  const age = calculateAge(new Date(data.birthDate));
  const teamAge = parseInt(data.team.replace("u", ""));

  if (age > teamAge) {
    showError(
      `Возраст футболиста (${age} лет) не соответствует выбранной команде ${data.team.toUpperCase()} (до ${teamAge} лет)`
    );
    return false;
  }

  // Если указан email родителя, проверяем его
  if (data.parentEmail && !isValidEmail(data.parentEmail)) {
    showError("Введите корректный email родителя");
    return false;
  }

  return true;
}

function showInvitationModal(invitation, userData, invitationLink) {
  const modal = document.getElementById("invitationModal");
  const invitationLinkElement = document.getElementById("invitationLink");
  const userSummary = document.getElementById("userSummary");

  // Используем переданную ссылку
  invitationLinkElement.textContent = invitationLink;

  let summaryHTML = `
    <p><strong>Тип:</strong> ${getRoleName(invitation.type)}</p>
    <p><strong>Имя:</strong> ${userData.firstName} ${userData.lastName}</p>
    <p><strong>Email:</strong> ${userData.email}</p>
  `;

  if (userData.team) {
    summaryHTML += `<p><strong>Команда:</strong> ${getTeamName(
      userData.team
    )}</p>`;
  }

  if (userData.phone) {
    summaryHTML += `<p><strong>Телефон:</strong> ${userData.phone}</p>`;
  }

  userSummary.innerHTML = summaryHTML;
  modal.classList.remove("hidden");
}

function closeInvitationModal() {
  const modal = document.getElementById("invitationModal");
  if (modal) {
    modal.classList.add("hidden");
  }
}

function copyInvitationLink() {
  const linkElement = document.getElementById("invitationLink");
  const link = linkElement.textContent;

  navigator.clipboard.writeText(link).then(() => {
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = "✅ Скопировано!";
    button.style.background = "#27ae60";

    setTimeout(() => {
      button.textContent = originalText;
      button.style.background = "";
    }, 2000);
  });
}

// Вспомогательные функции
function generateId() {
  return Date.now() + Math.random().toString(36).substr(2, 9);
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function calculateAge(birthDate) {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

function showError(message) {
  const errorDiv = document.createElement("div");
  errorDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #f8d7da;
    color: #721c24;
    padding: 15px 20px;
    border-radius: 5px;
    border: 1px solid #f5c6cb;
    z-index: 1000;
    max-width: 300px;
  `;
  errorDiv.innerHTML = `❌ ${message}`;
  document.body.appendChild(errorDiv);

  setTimeout(() => {
    if (errorDiv.parentElement) {
      errorDiv.remove();
    }
  }, 5000);
}

function showSuccessMessage(message) {
  const successDiv = document.createElement("div");
  successDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #d4edda;
    color: #155724;
    padding: 15px 20px;
    border-radius: 5px;
    border: 1px solid #c3e6cb;
    z-index: 1000;
    max-width: 300px;
  `;
  successDiv.innerHTML = `✅ ${message}`;
  document.body.appendChild(successDiv);

  setTimeout(() => {
    if (successDiv.parentElement) {
      successDiv.remove();
    }
  }, 5000);
}
// Загрузка данных в интерфейс
function loadInvitationsList() {
  const invitationsList = document.getElementById("invitationsList");
  const roleFilter = document.getElementById("invitationRoleFilter").value;
  const statusFilter = document.getElementById("invitationStatusFilter").value;

  let filteredInvitations = invitations;

  if (roleFilter) {
    filteredInvitations = filteredInvitations.filter(
      (inv) => inv.type === roleFilter
    );
  }

  if (statusFilter !== "all") {
    filteredInvitations = filteredInvitations.filter(
      (inv) => inv.status === statusFilter
    );
  }

  if (filteredInvitations.length === 0) {
    invitationsList.innerHTML = '<p class="no-data">Нет приглашений</p>';
    return;
  }

  invitationsList.innerHTML = filteredInvitations
    .map(
      (invitation) => `
        <div class="invitation-item" data-id="${invitation.id}">
            <div class="invitation-info">
                <h4>${invitation.data.firstName} ${invitation.data.lastName} 
                    <span class="role-badge ${invitation.type}">${getRoleName(
        invitation.type
      )}</span>
                    <span class="status-badge status-${
                      invitation.status
                    }">${getStatusName(invitation.status)}</span>
                </h4>
                <p>Email: ${invitation.email}</p>
                ${
                  invitation.data.phone
                    ? `<p>Телефон: ${invitation.data.phone}</p>`
                    : ""
                }
                ${
                  invitation.data.team
                    ? `<p>Команда: ${getTeamName(invitation.data.team)}</p>`
                    : ""
                }
                ${
                  invitation.data.playerId
                    ? `<p>Футболист: ${getPlayerName(
                        invitation.data.playerId
                      )}</p>`
                    : ""
                }
                <p>Отправлено: ${new Date(
                  invitation.created
                ).toLocaleDateString("ru-RU")}</p>
                <p>Истекает: ${new Date(invitation.expires).toLocaleDateString(
                  "ru-RU"
                )}</p>
            </div>
            <div class="invitation-actions">
                ${
                  invitation.status === "pending"
                    ? `
                    <button class="btn btn-small btn-success" onclick="resendInvitation('${invitation.id}')">
                        📧 Переотправить
                    </button>
                    <button class="btn btn-small btn-danger" onclick="cancelInvitation('${invitation.id}')">
                        ❌ Отменить
                    </button>
                `
                    : ""
                }
                <button class="btn btn-small" onclick="copyInvitationLinkById('${
                  invitation.id
                }')">
                    📋 Ссылка
                </button>
            </div>
        </div>
    `
    )
    .join("");
}

function loadUsersList() {
  const usersList = document.getElementById("usersList");
  const roleFilter = document.getElementById("userRoleFilter").value;
  const searchTerm = document.getElementById("userSearch").value.toLowerCase();

  // Загружаем актуальные данные
  const users = JSON.parse(localStorage.getItem("users")) || [];
  console.log("Loading users list:", users); // Отладка

  let filteredUsers = users;

  if (roleFilter) {
    filteredUsers = filteredUsers.filter((user) => user.role === roleFilter);
  }

  if (searchTerm) {
    filteredUsers = filteredUsers.filter(
      (user) =>
        user.name.toLowerCase().includes(searchTerm) ||
        user.email.toLowerCase().includes(searchTerm)
    );
  }

  if (filteredUsers.length === 0) {
    usersList.innerHTML = '<p class="no-data">Нет пользователей</p>';
    return;
  }

  usersList.innerHTML = filteredUsers
    .map(
      (user) => `
        <div class="user-card">
            <div class="user-info">
                <h4>${user.name} 
                    <span class="role-badge ${user.role}">${getRoleName(
        user.role
      )}</span>
                    <span class="status-badge status-${user.status}">${
        user.status === "active" ? "Активен" : "Неактивен"
      }</span>
                </h4>
                <p>Email: ${user.email}</p>
                ${user.team ? `<p>Команда: ${getTeamName(user.team)}</p>` : ""}
                ${
                  user.position
                    ? `<p>Позиция: ${getPositionName(user.position)}</p>`
                    : ""
                }
                ${
                  user.birthDate
                    ? `<p>Дата рождения: ${new Date(
                        user.birthDate
                      ).toLocaleDateString("ru-RU")}</p>`
                    : ""
                }
                <p>Зарегистрирован: ${new Date(
                  user.registrationDate
                ).toLocaleDateString("ru-RU")}</p>
                ${
                  user.registrationCompleted
                    ? `<p>Активирован: ${new Date(
                        user.registrationCompleted
                      ).toLocaleDateString("ru-RU")}</p>`
                    : ""
                }
            </div>
            <div class="user-actions">
                ${
                  user.role !== "admin"
                    ? `
                    <button class="btn btn-small ${
                      user.status === "active" ? "btn-danger" : "btn-success"
                    }" onclick="toggleUserStatus('${user.id}')">
                        ${
                          user.status === "active"
                            ? "Деактивировать"
                            : "Активировать"
                        }
                    </button>
                `
                    : ""
                }
                <button class="btn btn-small" onclick="viewUserDetails('${
                  user.id
                }')">
                    👁️ Просмотр
                </button>
            </div>
        </div>
    `
    )
    .join("");
}
function loadTeamsData() {
  const teamIds = ["u10", "u12", "u14", "u16", "u18"];

  teamIds.forEach((teamId) => {
    const coachElement = document.getElementById(`coach-${teamId}`);
    const playersElement = document.getElementById(`players-${teamId}`);

    if (coachElement) {
      const teamCoach = users.find(
        (u) => u.role === "coach" && u.team === teamId && u.status === "active"
      );
      coachElement.textContent = teamCoach ? teamCoach.name : "Не назначен";
    }

    if (playersElement) {
      const teamPlayers = users.filter(
        (u) => u.role === "player" && u.team === teamId && u.status === "active"
      );
      playersElement.textContent = teamPlayers.length;
    }
  });
}

function loadPlayerSelect() {
  const playerSelect = document.getElementById("parentPlayer");
  const activePlayers = users.filter(
    (u) => u.role === "player" && u.status === "active"
  );

  playerSelect.innerHTML =
    '<option value="">Выберите футболиста</option>' +
    activePlayers
      .map(
        (player) =>
          `<option value="${player.id}">${player.name} (${getTeamName(
            player.team
          )}) - ${player.email}</option>`
      )
      .join("");
}

function updateStats() {
  const pendingCoaches = invitations.filter(
    (i) => i.type === "coach" && i.status === "pending"
  ).length;
  const pendingParents = invitations.filter(
    (i) => i.type === "parent" && i.status === "pending"
  ).length;
  const pendingPlayers = users.filter(
    (u) => u.role === "player" && u.status === "pending"
  ).length;

  document.getElementById("pendingCoaches").textContent = pendingCoaches;
  document.getElementById("pendingParents").textContent = pendingParents;
  document.getElementById("pendingPlayers").textContent = pendingPlayers;
}

// Вспомогательные функции для отображения
function getRoleName(role) {
  const roles = {
    admin: "Администратор",
    coach: "Тренер",
    player: "Футболист",
    parent: "Родитель",
  };
  return roles[role] || role;
}

function getTeamName(team) {
  const teams = {
    u10: "U10 (до 10 лет)",
    u12: "U12 (до 12 лет)",
    u14: "U14 (до 14 лет)",
    u16: "U16 (до 16 лет)",
    u18: "U18 (до 18 лет)",
  };
  return teams[team] || team;
}

function getPositionName(position) {
  const positions = {
    goalkeeper: "Вратарь",
    defender: "Защитник",
    midfielder: "Полузащитник",
    forward: "Нападающий",
  };
  return positions[position] || position;
}

function getStatusName(status) {
  const statuses = {
    pending: "Ожидает",
    completed: "Завершено",
    expired: "Просрочено",
  };
  return statuses[status] || status;
}

function getPlayerName(playerId) {
  const player = users.find((u) => u.id == playerId);
  return player ? player.name : "Неизвестно";
}

async function resendInvitation(invitationId) {
  const invitation = invitations.find((i) => i.id == invitationId);
  if (!invitation) return;

  const currentUrl = window.location.href;
  const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/"));
  const invitationLink = `${baseUrl}/school-history/complete-registration.html?token=${invitation.id}`;

  console.log("Переотправка приглашения:", invitation.email);
  console.log("Ссылка:", invitationLink);

  showSuccessMessage("Приглашение переотправлено!");
}

function cancelInvitation(invitationId) {
  if (!confirm("Вы уверены, что хотите отменить это приглашение?")) return;

  const invitationIndex = invitations.findIndex((i) => i.id == invitationId);
  if (invitationIndex !== -1) {
    invitations.splice(invitationIndex, 1);
    localStorage.setItem("invitations", JSON.stringify(invitations));
    loadInvitationsList();
    updateStats();
    showSuccessMessage("Приглашение отменено!");
  }
}

function copyInvitationLinkById(invitationId) {
  const currentUrl = window.location.href;
  const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf("/"));
  const invitationLink = `${baseUrl}/complete-registration.html?token=${invitationId}`;

  navigator.clipboard.writeText(invitationLink).then(() => {
    showSuccessMessage("Ссылка скопирована в буфер обмена!");
  });
}

function toggleUserStatus(userId) {
  // Загружаем актуальные данные
  let users = JSON.parse(localStorage.getItem("users")) || [];
  const userIndex = users.findIndex((u) => u.id == userId);

  if (userIndex === -1) {
    showError("Пользователь не найден");
    return;
  }

  const user = users[userIndex];
  user.status = user.status === "active" ? "inactive" : "active";

  // Сохраняем обновленные данные
  localStorage.setItem("users", JSON.stringify(users));

  // Перезагружаем список пользователей
  loadUsersList();

  showSuccessMessage(
    `Статус пользователя ${user.name} изменен на: ${
      user.status === "active" ? "Активен" : "Неактивен"
    }`
  );
}

function viewUserDetails(userId) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const user = users.find((u) => u.id == userId);

  if (!user) {
    showError("Пользователь не найден");
    return;
  }

  let details = `Пользователь: ${user.name}\n`;
  details += `Роль: ${getRoleName(user.role)}\n`;
  details += `Email: ${user.email}\n`;
  details += `Статус: ${user.status === "active" ? "Активен" : "Неактивен"}\n`;
  details += `Телефон: ${user.phone || "Не указан"}\n`;

  if (user.team) details += `Команда: ${getTeamName(user.team)}\n`;
  if (user.position) details += `Позиция: ${getPositionName(user.position)}\n`;
  if (user.birthDate)
    details += `Дата рождения: ${new Date(user.birthDate).toLocaleDateString(
      "ru-RU"
    )}\n`;
  if (user.experience) details += `Опыт: ${user.experience} лет\n`;
  if (user.children) details += `Дети: ${user.children.length}\n`;
  if (user.relationship) details += `Родство: ${user.relationship}\n`;

  details += `Дата регистрации: ${new Date(
    user.registrationDate
  ).toLocaleDateString("ru-RU")}\n`;
  if (user.registrationCompleted) {
    details += `Дата активации: ${new Date(
      user.registrationCompleted
    ).toLocaleDateString("ru-RU")}`;
  }

  alert(details);
}

// Функция управления командой (должна быть в глобальной области видимости)
function manageTeam(teamId) {
  console.log("Opening team management for:", teamId);
  currentManagingTeam = teamId;
  openTeamManagementModal(teamId);
}

function openTeamManagementModal(teamId) {
  const modal = document.getElementById("teamManagementModal");
  const team = teams[teamId];

  if (!modal) {
    console.error("Modal not found!");
    return;
  }

  if (!team) {
    console.error("Team not found:", teamId);
    return;
  }

  document.getElementById(
    "teamManagementTitle"
  ).textContent = `Управление командой: ${team.name}`;

  loadTeamMembers(teamId);
  modal.classList.remove("hidden");
}

function closeTeamManagementModal() {
  const modal = document.getElementById("teamManagementModal");
  if (modal) {
    modal.classList.add("hidden");
  }
  currentManagingTeam = null;
}

// Функция отправки email (заглушка)
async function sendInvitationEmail(email, role, userData, invitationLink) {
  console.log(`Отправка приглашения на ${email} для роли ${role}`);
  console.log("Ссылка:", invitationLink);
  return { success: true };
}

// Обработчики фильтров
document.addEventListener("DOMContentLoaded", function () {
  const invitationRoleFilter = document.getElementById("invitationRoleFilter");
  const invitationStatusFilter = document.getElementById(
    "invitationStatusFilter"
  );
  const userRoleFilter = document.getElementById("userRoleFilter");
  const userSearch = document.getElementById("userSearch");

  if (invitationRoleFilter) {
    invitationRoleFilter.addEventListener("change", loadInvitationsList);
  }

  if (invitationStatusFilter) {
    invitationStatusFilter.addEventListener("change", loadInvitationsList);
  }

  if (userRoleFilter) {
    userRoleFilter.addEventListener("change", loadUsersList);
  }

  if (userSearch) {
    userSearch.addEventListener("input", loadUsersList);
  }
});

// Инициализация демо-данных если их нет
function initializeDemoData() {
  if (users.length === 0) {
    users = [
      {
        id: 1,
        email: "tee.cuss13@gmail.com",
        password: "12345",
        role: "admin",
        name: "Администратор Системы",
        status: "active",
        registrationDate: new Date().toISOString(),
      },
      {
        id: 2,
        email: "coach@example.com",
        password: "12345",
        role: "coach",
        name: "Иван Тренеров",
        team: "u12",
        experience: 5,
        status: "active",
        registrationDate: new Date().toISOString(),
      },
      {
        id: 3,
        email: "player@example.com",
        password: "12345",
        role: "player",
        name: "Петр Футболистов",
        team: "u12",
        position: "midfielder",
        birthDate: "2010-05-15",
        status: "active",
        registrationDate: new Date().toISOString(),
      },
      {
        id: 4,
        email: "parent@example.com",
        password: "12345",
        role: "parent",
        name: "Мария Родителева",
        children: [3],
        phone: "+7-999-123-45-67",
        status: "active",
        registrationDate: new Date().toISOString(),
      },
    ];
    localStorage.setItem("users", JSON.stringify(users));
  }
}

initializeDemoData();
