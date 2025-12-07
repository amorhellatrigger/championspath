document.addEventListener("DOMContentLoaded", function () {
  loadInvitationData();
  setupFormHandler();
});

function loadInvitationData() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");

  console.log("Token from URL:", token); // Отладка

  if (!token) {
    console.log("No token found"); // Отладка
    showInvalidInvitation();
    return;
  }

  // Загружаем данные приглашения
  const invitations = JSON.parse(localStorage.getItem("invitations")) || [];
  console.log("All invitations:", invitations); // Отладка

  const invitation = invitations.find((i) => i.id === token);
  console.log("Found invitation:", invitation); // Отладка

  if (!invitation) {
    console.log("Invitation not found"); // Отладка
    showInvalidInvitation();
    return;
  }

  if (invitation.status !== "pending") {
    console.log("Invitation already used"); // Отладка
    showError("Данное приглашение уже использовано или отменено");
    return;
  }

  if (new Date(invitation.expires) < new Date()) {
    console.log("Invitation expired"); // Отладка
    showError("Срок действия приглашения истек");
    return;
  }

  console.log("Invitation is valid, displaying info"); // Отладка
  // Показываем информацию о приглашении
  displayInvitationInfo(invitation);

  // Показываем дополнительные поля в зависимости от роли
  showRoleSpecificFields(invitation.type);
}

function displayInvitationInfo(invitation) {
  const invitationDetails = document.getElementById("invitationDetails");
  console.log("Displaying invitation info:", invitation); // Отладка

  if (!invitationDetails) {
    console.error("invitationDetails element not found!");
    return;
  }

  let html = `
        <p><strong>Тип учетной записи:</strong> ${getRoleName(
          invitation.type
        )}</p>
        <p><strong>Email:</strong> ${invitation.email}</p>
    `;

  if (
    invitation.data &&
    invitation.data.firstName &&
    invitation.data.lastName
  ) {
    html += `<p><strong>Имя:</strong> ${invitation.data.firstName} ${invitation.data.lastName}</p>`;
  }

  if (invitation.data && invitation.data.team) {
    html += `<p><strong>Команда:</strong> ${getTeamName(
      invitation.data.team
    )}</p>`;
  }

  if (invitation.data && invitation.data.playerId) {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const player = users.find((u) => u.id == invitation.data.playerId);
    if (player) {
      html += `<p><strong>Футболист:</strong> ${player.name} (${getTeamName(
        player.team
      )})</p>`;
    }
  }

  invitationDetails.innerHTML = html;
  console.log("HTML content:", html); // Отладка
}

function showRoleSpecificFields(role) {
  // Скрываем все дополнительные секции
  document
    .querySelectorAll('.form-section[id$="-additional"]')
    .forEach((section) => {
      section.classList.add("hidden");
    });

  // Показываем нужную секцию
  const additionalSection = document.getElementById(`${role}-additional`);
  if (additionalSection) {
    additionalSection.classList.remove("hidden");
  }

  // Настраиваем сообщение об успехе
  setupSuccessMessage(role);
}

function setupSuccessMessage(role) {
  const roleMessage = document.getElementById("role-specific-message");

  const messages = {
    coach:
      "<p>Теперь вы можете управлять вашей командой, создавать тренировки и отслеживать прогресс футболистов.</p>",
    parent:
      "<p>Теперь вы можете отслеживать успехи вашего ребенка, просматривать расписание и общаться с тренером.</p>",
    player:
      "<p>Теперь вы можете просматривать свое расписание, отслеживать прогресс и получать задания от тренера.</p>",
  };

  roleMessage.innerHTML = messages[role] || "";
}

function setupFormHandler() {
  const form = document.getElementById("completeRegistrationForm");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    completeRegistration();
  });
}

function completeRegistration() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");

  console.log("Starting registration with token:", token);

  if (!token) {
    showError("Недействительная ссылка регистрации");
    return;
  }

  const password = document.getElementById("userPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  console.log("Password:", password, "Confirm:", confirmPassword);

  // Валидация
  if (!validateForm(password, confirmPassword)) {
    return;
  }

  // Загружаем данные
  let invitations = JSON.parse(localStorage.getItem("invitations")) || [];
  let users = JSON.parse(localStorage.getItem("users")) || [];

  const invitationIndex = invitations.findIndex((i) => i.id === token);
  console.log("Found invitation index:", invitationIndex);

  if (invitationIndex === -1) {
    showError("Приглашение не найдено");
    return;
  }

  const invitation = invitations[invitationIndex];
  console.log("Found invitation:", invitation);

  // Проверяем, не истекло ли приглашение
  if (new Date(invitation.expires) < new Date()) {
    showError("Срок действия приглашения истек");
    return;
  }

  // Проверяем, не использовано ли уже приглашение
  if (invitation.status !== "pending") {
    showError("Данное приглашение уже использовано");
    return;
  }

  // Создаем пользователя
  const user = {
    id: generateId(),
    email: invitation.email,
    password: password,
    role: invitation.type,
    name: `${invitation.data.firstName} ${invitation.data.lastName}`,
    firstName: invitation.data.firstName,
    lastName: invitation.data.lastName,
    phone: invitation.data.phone || "",
    team: invitation.data.team || "",
    status: "active", // Сразу активируем аккаунт
    registrationDate: new Date().toISOString(),
    registrationCompleted: new Date().toISOString(),
    needsPassword: false,
  };

  // Добавляем дополнительные данные
  if (invitation.type === "parent" && invitation.data.playerId) {
    user.children = [invitation.data.playerId];
    user.relationship = invitation.data.relationship;
  }

  if (invitation.type === "coach") {
    user.experience = invitation.data.experience || "";
  }

  // Проверяем, нет ли уже пользователя с таким email
  const existingUserIndex = users.findIndex(
    (u) => u.email === invitation.email
  );
  if (existingUserIndex !== -1) {
    // Обновляем существующего пользователя
    users[existingUserIndex] = { ...users[existingUserIndex], ...user };
    console.log("Updated existing user:", users[existingUserIndex]);
  } else {
    // Добавляем нового пользователя
    users.push(user);
    console.log("Created new user:", user);
  }

  // Обновляем статус приглашения
  invitations[invitationIndex].status = "completed";
  invitations[invitationIndex].completedAt = new Date().toISOString();

  // Сохраняем данные - ВАЖНО: сохраняем обновленные массивы
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("invitations", JSON.stringify(invitations));

  console.log("Registration completed successfully");
  console.log("All users after registration:", users);
  console.log("Updated invitations:", invitations);

  // Показываем успех
  showSuccess();
}
function validateForm(password, confirmPassword) {
  if (password.length < 8) {
    showError("Пароль должен содержать минимум 8 символов");
    return false;
  }

  if (password !== confirmPassword) {
    showError("Пароли не совпадают");
    return false;
  }

  if (!document.getElementById("agreeTerms").checked) {
    showError("Необходимо согласие с правилами системы");
    return false;
  }

  if (!document.getElementById("confirmData").checked) {
    showError("Подтвердите правильность указанных данных");
    return false;
  }

  return true;
}

function showSuccess() {
  document.getElementById("completeRegistrationForm").classList.add("hidden");
  document.getElementById("success-message").classList.remove("hidden");

  // Автоматически авторизуем пользователя после регистрации
  autoLoginAfterRegistration();
}

function autoLoginAfterRegistration() {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");

  if (!token) return;

  const invitations = JSON.parse(localStorage.getItem("invitations")) || [];
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const invitation = invitations.find((i) => i.id === token);
  if (!invitation) return;

  const user = users.find((u) => u.email === invitation.email);
  if (!user) return;

  // Сохраняем данные текущего пользователя
  localStorage.setItem(
    "currentUser",
    JSON.stringify({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      team: user.team,
    })
  );

  // Обновляем сообщение об успехе с информацией о доступе
  const roleMessage = document.getElementById("role-specific-message");
  const accessMessages = {
    coach: `
      <p>✅ Ваш аккаунт активирован!</p>
      <p>Теперь вы можете:</p>
      <ul>
        <li>Управлять вашей командой ${getTeamName(user.team)}</li>
        <li>Создавать тренировки и упражнения</li>
        <li>Отслеживать прогресс футболистов</li>
        <li>Составлять расписание занятий</li>
      </ul>
      <div class="success-actions">
        <a href="coach-dashboard.html" class="btn btn-primary">Перейти в панель тренера</a>
        <a href="index.html" class="btn btn-secondary">На главную</a>
      </div>
    `,
    parent: `
      <p>✅ Ваш аккаунт активирован!</p>
      <p>Теперь вы можете:</p>
      <ul>
        <li>Отслеживать успехи вашего ребенка</li>
        <li>Просматривать расписание тренировок</li>
        <li>Общаться с тренером</li>
        <li>Получать уведомления о мероприятиях</li>
      </ul>
      <div class="success-actions">
        <a href="parent-dashboard.html" class="btn btn-primary">Перейти в панель родителя</a>
        <a href="index.html" class="btn btn-secondary">На главную</a>
      </div>
    `,
    player: `
      <p>✅ Ваш аккаунт активирован!</p>
      <p>Теперь вы можете:</p>
      <ul>
        <li>Просматривать свое расписание</li>
        <li>Отслеживать свой прогресс</li>
        <li>Получать задания от тренера</li>
        <li>Общаться с командой</li>
      </ul>
      <div class="success-actions">
        <a href="player-dashboard.html" class="btn btn-primary">Перейти в панель футболиста</a>
        <a href="index.html" class="btn btn-secondary">На главную</a>
      </div>
    `,
  };

  roleMessage.innerHTML = accessMessages[user.role] || "";
}
function showError(message) {
  const errorElement = document.getElementById("error-message");
  const errorText = document.getElementById("errorText");

  errorText.textContent = message;
  errorElement.classList.remove("hidden");

  setTimeout(() => {
    errorElement.classList.add("hidden");
  }, 5000);
}

function showInvalidInvitation() {
  document.getElementById("completeRegistrationForm").classList.add("hidden");
  document.getElementById("invitation-info").classList.add("hidden");
  document.getElementById("invalid-invitation").classList.remove("hidden");
}

// Вспомогательные функции
function generateId() {
  return Date.now() + Math.random().toString(36).substr(2, 9);
}

function getRoleName(role) {
  const roles = {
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
