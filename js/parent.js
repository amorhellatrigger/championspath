// parent.js
document.addEventListener("DOMContentLoaded", function () {
  loadParentDashboard();
  setupLogout();
  initParentTabs(); // ЭТА СТРОЧКА ДОЛЖНА БЫТЬ!
});

function loadParentDashboard() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser || currentUser.role !== "parent") {
    alert("Доступ запрещен. Требуются права родителя.");
    window.location.href = "login.html";
    return;
  }

  // Обновляем информацию в интерфейсе
  document.getElementById("parentName").textContent = currentUser.name;

  // Загружаем информацию о детях
  loadChildrenInfo(currentUser);
}

function initParentTabs() {
  const tabs = document.querySelectorAll(".content-tab");
  const panes = document.querySelectorAll(".content-pane");

  console.log("Found tabs:", tabs.length); // Для отладки
  console.log("Found panes:", panes.length); // Для отладки

  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const tabId = this.getAttribute("data-tab");
      console.log("Tab clicked:", tabId); // Для отладки

      // Деактивируем все
      tabs.forEach((t) => t.classList.remove("active"));
      panes.forEach((p) => p.classList.remove("active"));

      // Активируем текущие
      this.classList.add("active");
      const targetPane = document.getElementById(tabId);
      if (targetPane) {
        targetPane.classList.add("active");
      } else {
        console.error("Tab pane not found:", tabId);
      }
    });
  });
}

// Остальной код остается без изменений...
function loadChildrenInfo(parent) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const childrenContainer = document.getElementById("childrenContainer");

  if (!childrenContainer) return;

  // Находим детей родителя
  const children = users.filter(
    (user) =>
      parent.children &&
      parent.children.includes(user.id) &&
      user.role === "player"
  );

  if (children.length === 0) {
    childrenContainer.innerHTML =
      '<p class="no-data">Нет привязанных футболистов</p>';
    return;
  }

  childrenContainer.innerHTML = children
    .map(
      (child) => `
      <div class="child-card" data-child-id="${child.id}">
        <h4>${child.name}</h4>
        <p>Команда: ${getTeamName(child.team)}</p>
        <p>Позиция: ${getPositionName(child.position)}</p>
        <p>Возраст: ${calculateAge(new Date(child.birthDate))} лет</p>
        <button class="btn btn-small select-child" onclick="selectChild('${
          child.id
        }')">
          Выбрать
        </button>
      </div>
    `
    )
    .join("");

  // Автоматически выбираем первого ребенка
  if (children.length > 0) {
    selectChild(children[0].id);
  }
}

function selectChild(childId) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const child = users.find(
    (user) => user.id === childId && user.role === "player"
  );

  if (child) {
    // Обновляем заголовки
    document.getElementById(
      "selectedChildName"
    ).textContent = `Расписание ${child.name}`;
    document.getElementById(
      "progressChildName"
    ).textContent = `Успеваемость ${child.name}`;
    document.getElementById(
      "attendanceChildName"
    ).textContent = `Посещаемость ${child.name}`;

    // Загружаем данные ребенка
    loadChildSchedule(child);
    loadChildProgress(child);
    loadChildAttendance(child);

    // Подсвечиваем выбранную карточку
    document.querySelectorAll(".child-card").forEach((card) => {
      card.classList.remove("selected");
    });
    document
      .querySelector(`[data-child-id="${childId}"]`)
      .classList.add("selected");
  }
}

function loadChildSchedule(child) {
  const scheduleContainer = document.getElementById("childSchedule");
  if (!scheduleContainer) return;

  // Загружаем реальные события ребенка
  const teamEvents = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  let events = [];

  // Добавляем тренировки команды ребенка
  teamEvents.trainings
    .filter((training) => training.team === child.team)
    .forEach((training) => {
      events.push({
        id: training.id,
        date: new Date(training.date),
        time: training.time,
        type: "training",
        title: `Тренировка: ${getTrainingFocusName(training.focus)}`,
        location: training.location || "Стадион команды",
        description: training.objectives,
      });
    });

  // Добавляем матчи команды ребенка
  teamEvents.matches
    .filter((match) => match.team === child.team)
    .forEach((match) => {
      events.push({
        id: match.id,
        date: new Date(match.date),
        time: match.time,
        type: "match",
        title: `Матч vs ${match.awayTeam}`,
        location: match.location,
        description: match.notes || "Официальный матч",
      });
    });

  // Сортируем по дате (ближайшие сначала)
  events.sort((a, b) => a.date - b.date);

  if (events.length === 0) {
    scheduleContainer.innerHTML = `
      <div class="no-events">
        <p>На данный момент событий нет</p>
        <p>Тренер добавит тренировки и матчи в ближайшее время</p>
      </div>
    `;
    return;
  }

  scheduleContainer.innerHTML = events
    .slice(0, 5) // Показываем только ближайшие 5 событий
    .map(
      (event) => `
      <div class="schedule-item ${event.type}">
        <div class="schedule-date">
          ${event.date.toLocaleDateString("ru-RU")} ${event.time}
        </div>
        <div class="schedule-type">
          ${event.type === "training" ? "🏃 Тренировка" : "⚽ Матч"}
        </div>
        <div class="schedule-location">📍 ${event.location}</div>
        <div class="schedule-description">${event.description}</div>
      </div>
    `
    )
    .join("");
}

function loadChildProgress(child) {
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const stats = playerStats[child.id] || {
    technical: [7, 8, 8, 7, 9, 8, 8, 9],
    physical: [6, 7, 7, 8, 7, 8, 8, 7],
    tactical: [7, 8, 7, 8, 8, 9, 7, 8],
    attitude: [8, 9, 8, 9, 8, 9, 8, 9],
  };

  // Добавляем проверки для каждого массива
  const technicalArray = Array.isArray(stats.technical)
    ? stats.technical
    : [7, 8, 8, 7];
  const physicalArray = Array.isArray(stats.physical)
    ? stats.physical
    : [6, 7, 7, 8];
  const tacticalArray = Array.isArray(stats.tactical)
    ? stats.tactical
    : [7, 8, 7, 8];
  const attitudeArray = Array.isArray(stats.attitude)
    ? stats.attitude
    : [8, 9, 8, 9];

  // Рассчитываем средние значения
  const technicalAvg = calculateAverage(technicalArray);
  const physicalAvg = calculateAverage(physicalArray);
  const tacticalAvg = calculateAverage(tacticalArray);
  const attitudeAvg = calculateAverage(attitudeArray);

  // Обновляем интерфейс
  document.getElementById("techValue").textContent = `${technicalAvg}/10`;
  document.getElementById("physValue").textContent = `${physicalAvg}/10`;
  document.getElementById("tacValue").textContent = `${tacticalAvg}/10`;
  document.getElementById("attValue").textContent = `${attitudeAvg}/10`;
}

function loadChildAttendance(child) {
  const attendanceList = document.getElementById("attendanceList");
  const attendanceRate = document.getElementById("attendanceRate");
  const trainingCount = document.getElementById("trainingCount");
  const matchesCount = document.getElementById("matchesCount");

  if (!attendanceList) return;

  // Генерируем реалистичные данные посещаемости
  const attendanceData = generateAttendanceData();

  // Обновляем статистику
  if (attendanceRate) attendanceRate.textContent = "92%";
  if (trainingCount) trainingCount.textContent = "24/26";
  if (matchesCount) matchesCount.textContent = "8/10";

  // Обновляем историю посещений с красивым оформлением
  attendanceList.innerHTML = attendanceData
    .map(
      (item) => `
      <div class="attendance-record">
        <div class="attendance-date-badge">
          ${new Date(item.date).toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </div>
        <div class="attendance-details">
          <div class="attendance-type ${item.type}">
            ${item.type === "training" ? "🏃 Тренировка" : "⚽ Матч"}
          </div>
          <div class="attendance-status ${item.status}">
            ${
              item.status === "present"
                ? "✅ Присутствовал"
                : item.status === "absent"
                ? "❌ Отсутствовал"
                : "⚠️ Опоздал"
            }
          </div>
          ${
            item.reason
              ? `<div class="attendance-reason">${item.reason}</div>`
              : ""
          }
        </div>
      </div>
    `
    )
    .join("");
}

function generateAttendanceData() {
  const today = new Date();
  return [
    {
      date: new Date(today.getFullYear(), today.getMonth(), 11)
        .toISOString()
        .split("T")[0],
      status: "present",
      type: "training",
    },
    {
      date: new Date(today.getFullYear(), today.getMonth(), 10)
        .toISOString()
        .split("T")[0],
      status: "present",
      type: "training",
    },
    {
      date: new Date(today.getFullYear(), today.getMonth(), 9)
        .toISOString()
        .split("T")[0],
      status: "absent",
      type: "training",
      reason: "Болезнь",
    },
    {
      date: new Date(today.getFullYear(), today.getMonth(), 8)
        .toISOString()
        .split("T")[0],
      status: "present",
      type: "match",
    },
    {
      date: new Date(today.getFullYear(), today.getMonth(), 6)
        .toISOString()
        .split("T")[0],
      status: "present",
      type: "training",
    },
    {
      date: new Date(today.getFullYear(), today.getMonth(), 4)
        .toISOString()
        .split("T")[0],
      status: "late",
      type: "training",
      reason: "Опоздание 15 мин",
    },
  ];
}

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

// Вспомогательные функции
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

function getTrainingFocusName(focus) {
  const focuses = {
    technical: "Техническая подготовка",
    tactical: "Тактическая подготовка",
    physical: "Физическая подготовка",
    game: "Игровая практика",
  };
  return focuses[focus] || focus;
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

function calculateAverage(array) {
  // Добавляем проверку на существование массива
  if (!array || !Array.isArray(array) || array.length === 0) {
    return "0.0"; // Возвращаем строку с нулем
  }
  const sum = array.reduce((a, b) => a + b, 0);
  return (sum / array.length).toFixed(1);
}
