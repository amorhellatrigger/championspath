// player.js
document.addEventListener("DOMContentLoaded", function () {
  loadPlayerDashboard();
  setupLogout();
  initPlayerTabs();
  initScheduleFilters();
});

function loadPlayerDashboard() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser || currentUser.role !== "player") {
    alert("Доступ запрещен. Требуются права футболиста.");
    window.location.href = "login.html";
    return;
  }

  // Обновляем информацию в интерфейсе
  document.getElementById("playerName").textContent = currentUser.name;
  document.getElementById("profilePlayerName").textContent = currentUser.name;
  document.getElementById("profileTeam").textContent = `Команда: ${getTeamName(
    currentUser.team
  )}`;
  document.getElementById(
    "profilePosition"
  ).textContent = `Позиция: ${getPositionName(currentUser.position)}`;

  // Загружаем данные
  loadPlayerSchedule();
  loadPlayerProgress();
}

function loadPlayerSchedule() {
  const scheduleContainer = document.getElementById("scheduleContainer");
  if (!scheduleContainer) return;

  const scheduleData = [
    {
      date: new Date(Date.now() + 86400000).toISOString().split("T")[0],
      time: "17:00",
      type: "training",
      location: 'Стадион "Юность"',
      description: "Техническая тренировка - работа с мячом",
    },
    {
      date: new Date(Date.now() + 2 * 86400000).toISOString().split("T")[0],
      time: "17:00",
      type: "training",
      location: 'Стадион "Юность"',
      description: "Тактическая подготовка",
    },
    {
      date: new Date(Date.now() + 4 * 86400000).toISOString().split("T")[0],
      time: "14:00",
      type: "match",
      location: 'Стадион "Центральный"',
      description: 'Товарищеский матч vs "Восток"',
      opponent: 'Команда "Восток"',
    },
  ];

  scheduleContainer.innerHTML = scheduleData
    .map(
      (item) => `
        <div class="schedule-item ${item.type}">
          <div class="schedule-date">
            ${new Date(item.date).toLocaleDateString("ru-RU")} ${item.time}
          </div>
          <div class="schedule-type">
            ${item.type === "training" ? "🏃 Тренировка" : "⚽ Матч"}
          </div>
          <div class="schedule-location">📍 ${item.location}</div>
          <div class="schedule-description">${item.description}</div>
          ${
            item.opponent
              ? `<div class="schedule-opponent">vs ${item.opponent}</div>`
              : ""
          }
        </div>
      `
    )
    .join("");
}

// function loadPlayerProgress() {
//   const currentUser = JSON.parse(localStorage.getItem("currentUser"));
//   if (!currentUser) return;

//   const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
//   const userStats = playerStats[currentUser.id] || {
//     technical: [7, 8, 8, 7, 9, 8, 8, 9],
//     physical: [6, 7, 7, 8, 7, 8, 8, 7],
//     tactical: [7, 8, 7, 8, 8, 9, 7, 8],
//     attitude: [8, 9, 8, 9, 8, 9, 8, 9],
//     average: [7.0, 8.0, 7.5, 8.0, 8.0, 8.5, 7.75, 8.25],
//     goals: 3,
//     assists: 2,
//     cleanSheets: 1,
//   };

//   // Рассчитываем текущие показатели
//   const technicalAvg = calculateAverage(userStats.technical);
//   const physicalAvg = calculateAverage(userStats.physical);
//   const tacticalAvg = calculateAverage(userStats.tactical);
//   const attitudeAvg = calculateAverage(userStats.attitude);

//   // Обновляем интерфейс
//   document.getElementById("techValue").textContent = `${technicalAvg}/10`;
//   document.getElementById("physValue").textContent = `${physicalAvg}/10`;
//   document.getElementById("tacValue").textContent = `${tacticalAvg}/10`;
//   document.getElementById("attValue").textContent = `${attitudeAvg}/10`;

//   // Загружаем график
//   updateProgressChart("all");

//   // Загружаем комментарии тренера
//   loadCoachFeedback();

//   // Обновляем общую статистику
//   updatePlayerStats(userStats);
// }
// Добавьте в конец файла
document.addEventListener("DOMContentLoaded", function () {
  // Обработчики для кнопок графика
  document.addEventListener("click", function (e) {
    if (e.target.classList.contains("chart-btn")) {
      document
        .querySelectorAll(".chart-btn")
        .forEach((btn) => btn.classList.remove("active"));
      e.target.classList.add("active");
      const metric = e.target.getAttribute("data-metric");
      updateProgressChart(metric);
    }
  });
});
function initPlayerTabs() {
  const tabs = document.querySelectorAll(".content-tab");
  const panes = document.querySelectorAll(".content-pane");

  console.log("Found tabs:", tabs.length); // Для отладки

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

      // Загружаем данные для активной вкладки
      switch (tabId) {
        case "schedule":
          initCalendar(); // Используем календарь вместо простого расписания
          break;
        case "progress":
          loadPlayerProgress();
          break;
        case "training-tasks":
          loadTrainingTasks();
          break;
        case "messages":
          loadMessages();
          break;
      }
    });
  });
}

function initScheduleFilters() {
  const filterBtns = document.querySelectorAll(".filter-btn");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const filter = this.getAttribute("data-filter");

      // Деактивируем все кнопки
      filterBtns.forEach((b) => b.classList.remove("active"));

      // Активируем текущую
      this.classList.add("active");

      // Применяем фильтр
      applyScheduleFilter(filter);
    });
  });
}
// Замените функцию loadCoachFeedback на эту:
function loadCoachFeedback() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  // Получаем заметки тренера
  const coachNotes = JSON.parse(localStorage.getItem("coachNotes")) || [];

  // Фильтруем заметки для текущего игрока
  const playerNotes = coachNotes
    .filter((note) => note.playerId === currentUser.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const feedbackList = document.getElementById("feedbackList");
  if (!feedbackList) return;

  if (playerNotes.length === 0) {
    feedbackList.innerHTML = `
            <div class="no-feedback">
                <p>Пока нет комментариев от тренера</p>
                <p>Тренер добавит заметки после тренировок и матчей</p>
            </div>
        `;
    return;
  }

  feedbackList.innerHTML = playerNotes
    .map(
      (note) => `
        <div class="feedback-item">
            <div class="feedback-header">
                <span class="feedback-date">${new Date(
                  note.date
                ).toLocaleDateString("ru-RU")}</span>
                <span class="feedback-type">📝 Заметка тренера</span>
            </div>
            <div class="feedback-content">
                <p>${note.content}</p>
            </div>
        </div>
    `
    )
    .join("");
}
function applyScheduleFilter(filter) {
  // В реальной системе здесь был бы запрос к серверу
  console.log("Применен фильтр:", filter);
  loadPlayerSchedule(); // Перезагружаем расписание
}

// Замените функцию loadTrainingTasks на эту:
function loadTrainingTasks() {
  const tasksPane = document.getElementById("training-tasks");
  if (!tasksPane) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  // Получаем статистику игрока для рекомендаций
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const userStats = playerStats[currentUser.id] || {
    technical: [7, 8, 8, 7, 9, 8, 8, 9],
    physical: [6, 7, 7, 8, 7, 8, 8, 7],
    tactical: [7, 8, 7, 8, 8, 9, 7, 8],
    attitude: [8, 9, 8, 9, 8, 9, 8, 9],
  };

  // Анализируем слабые стороны
  const weakAreas = analyzeWeakAreas(userStats);

  // Получаем рекомендации
  const recommendations = generateRecommendations(
    weakAreas,
    currentUser.position
  );

  tasksPane.innerHTML = `
        <div class="training-recommendations">
            <div class="recommendations-header">
                <h3>Персональные рекомендации</h3>
                <p>На основе вашей статистики и позиции на поле</p>
            </div>

            <div class="weaknesses-analysis">
                <h4>Области для улучшения:</h4>
                <div class="weakness-list">
                    ${weakAreas
                      .map(
                        (area) => `
                        <div class="weakness-item ${area.type}">
                            <span class="weakness-name">${getAreaName(
                              area.type
                            )}</span>
                            <span class="weakness-score">${area.score}/10</span>
                            <div class="weakness-bar">
                                <div class="weakness-fill" style="width: ${
                                  area.score * 10
                                }%"></div>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            </div>

            <div class="recommendations-grid">
                ${recommendations
                  .map(
                    (rec) => `
                    <div class="recommendation-card" data-category="${
                      rec.category
                    }">
                        <div class="rec-header">
                            <h4>${rec.title}</h4>
                            <span class="rec-priority ${
                              rec.priority
                            }">${getPriorityName(rec.priority)}</span>
                        </div>
                        <div class="rec-description">
                            <p>${rec.description}</p>
                        </div>
                        <div class="rec-exercises">
                            <h5>Упражнения:</h5>
                            <ul>
                                ${rec.exercises
                                  .map((ex) => `<li>${ex}</li>`)
                                  .join("")}
                            </ul>
                        </div>
                        <div class="rec-metrics">
                            <span class="metric-improves">Улучшает: ${getAreaName(
                              rec.improves
                            )}</span>
                            <span class="metric-duration">⏱️ ${
                              rec.duration
                            }</span>
                        </div>
                        <div class="rec-actions">
                            <button class="btn btn-small" onclick="addToTrainingPlan('${
                              rec.id
                            }')">
                                Добавить в план
                            </button>
                            <button class="btn btn-outline" onclick="showExerciseDetails('${
                              rec.id
                            }')">
                                Подробнее
                            </button>
                        </div>
                    </div>
                `
                  )
                  .join("")}
            </div>

            <div class="current-training-plan">
                <h4>Мой текущий план тренировок</h4>
                <div class="training-plan-list" id="trainingPlanList">
                    <!-- Тут будут добавленные упражнения -->
                </div>
            </div>
        </div>
    `;

  loadCurrentTrainingPlan();
}

// Функция анализа слабых сторон
function analyzeWeakAreas(userStats) {
  const areas = [
    {
      type: "technical",
      score: calculateAverage(userStats.technical || [7]),
    },
    {
      type: "physical",
      score: calculateAverage(userStats.physical || [7]),
    },
    {
      type: "tactical",
      score: calculateAverage(userStats.tactical || [7]),
    },
    {
      type: "attitude",
      score: calculateAverage(userStats.attitude || [8]),
    },
  ];

  // Сортируем по возрастанию (сначала самые слабые)
  return areas.sort((a, b) => a.score - b.score);
}

// Функция генерации рекомендаций
function generateRecommendations(weakAreas, position) {
  const allRecommendations = [
    // Технические рекомендации
    {
      id: "tech-dribbling",
      category: "technical",
      title: "Улучшение дриблинга",
      description: "Развитие контроля мяча и обводки соперников",
      exercises: [
        "Конусный дриблинг - 3 подхода по 2 минуты",
        "Дриблинг с сопротивлением",
        "Зигзагообразный дриблинг",
      ],
      improves: "technical",
      duration: "20-30 мин",
      priority: "high",
      forPositions: ["forward", "midfielder", "defender"],
    },
    {
      id: "tech-passing",
      category: "technical",
      title: "Точность передач",
      description: "Улучшение коротких и длинных передач",
      exercises: [
        "Передачи в движении",
        "Точные передачи на дистанцию",
        'Игра в "квадрат"',
      ],
      improves: "technical",
      duration: "15-25 мин",
      priority: "medium",
      forPositions: ["midfielder", "defender", "forward"],
    },

    // Физические рекомендации
    {
      id: "phys-endurance",
      category: "physical",
      title: "Выносливость",
      description: "Улучшение аэробной выносливости для всей игры",
      exercises: [
        "Интервальный бег 4x400м",
        "Челночный бег 10x10м",
        "Бег с изменением скорости",
      ],
      improves: "physical",
      duration: "30-40 мин",
      priority: "high",
      forPositions: ["midfielder", "forward", "defender"],
    },
    {
      id: "phys-strength",
      category: "physical",
      title: "Силовая подготовка",
      description: "Развитие силы для единоборств",
      exercises: [
        "Приседания с весом - 3x10",
        "Выпады - 3x12",
        "Планка - 3x1 мин",
      ],
      improves: "physical",
      duration: "25-35 мин",
      priority: "medium",
      forPositions: ["defender", "forward", "goalkeeper"],
    },

    // Тактические рекомендации
    {
      id: "tac-positioning",
      category: "tactical",
      title: "Позиционная игра",
      description: "Улучшение понимания позиции и перемещений",
      exercises: [
        "Тактические упражнения на позицию",
        "Анализ игровых ситуаций",
        "Игра в ограниченном пространстве",
      ],
      improves: "tactical",
      duration: "20-30 мин",
      priority: "medium",
      forPositions: ["defender", "midfielder", "forward"],
    },
  ];

  // Фильтруем рекомендации по слабым сторонам и позиции
  const weakCategories = weakAreas.slice(0, 2).map((area) => area.type); // Берем 2 самые слабые области

  return allRecommendations
    .filter(
      (rec) =>
        weakCategories.includes(rec.category) &&
        rec.forPositions.includes(position)
    )
    .slice(0, 4); // Ограничиваем 4 рекомендациями
}

// Вспомогательные функции
function getAreaName(area) {
  const names = {
    technical: "Технические навыки",
    physical: "Физическая форма",
    tactical: "Тактическое понимание",
    attitude: "Отношение к тренировкам",
  };
  return names[area] || area;
}

function getPriorityName(priority) {
  const names = {
    high: "Высокий приоритет",
    medium: "Средний приоритет",
    low: "Низкий приоритет",
  };
  return names[priority] || priority;
}

// Функции для работы с планом тренировок
function addToTrainingPlan(recommendationId) {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  let trainingPlan =
    JSON.parse(localStorage.getItem(`trainingPlan_${currentUser.id}`)) || [];

  // Находим рекомендацию
  const recommendations = generateRecommendations([], currentUser.position);
  const recommendation = recommendations.find(
    (rec) => rec.id === recommendationId
  );

  if (
    recommendation &&
    !trainingPlan.find((item) => item.id === recommendationId)
  ) {
    trainingPlan.push({
      ...recommendation,
      addedDate: new Date().toISOString(),
      completed: false,
    });

    localStorage.setItem(
      `trainingPlan_${currentUser.id}`,
      JSON.stringify(trainingPlan)
    );
    loadCurrentTrainingPlan();
    showNotification("Упражнение добавлено в план тренировок!", "success");
  }
}

function loadCurrentTrainingPlan() {
  const planList = document.getElementById("trainingPlanList");
  if (!planList) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  const trainingPlan =
    JSON.parse(localStorage.getItem(`trainingPlan_${currentUser.id}`)) || [];

  if (trainingPlan.length === 0) {
    planList.innerHTML = `
            <div class="empty-plan">
                <p>План тренировок пуст</p>
                <p>Добавьте упражнения из рекомендаций выше</p>
            </div>
        `;
    return;
  }

  planList.innerHTML = trainingPlan
    .map(
      (item) => `
        <div class="plan-item ${item.completed ? "completed" : ""}">
            <div class="plan-item-header">
                <h5>${item.title}</h5>
                <div class="plan-actions">
                    <button class="btn btn-small" onclick="toggleExerciseCompletion('${
                      item.id
                    }')">
                        ${item.completed ? "❌ Отменить" : "✅ Выполнено"}
                    </button>
                    <button class="btn btn-outline btn-small" onclick="removeFromTrainingPlan('${
                      item.id
                    }')">
                        Удалить
                    </button>
                </div>
            </div>
            <div class="plan-item-details">
                <span class="plan-duration">⏱️ ${item.duration}</span>
                <span class="plan-improves">Улучшает: ${getAreaName(
                  item.improves
                )}</span>
            </div>
            ${
              item.completed
                ? '<div class="completion-badge">Выполнено</div>'
                : ""
            }
        </div>
    `
    )
    .join("");
}

function toggleExerciseCompletion(exerciseId) {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  let trainingPlan =
    JSON.parse(localStorage.getItem(`trainingPlan_${currentUser.id}`)) || [];
  const exercise = trainingPlan.find((item) => item.id === exerciseId);

  if (exercise) {
    exercise.completed = !exercise.completed;
    localStorage.setItem(
      `trainingPlan_${currentUser.id}`,
      JSON.stringify(trainingPlan)
    );
    loadCurrentTrainingPlan();

    if (exercise.completed) {
      showNotification("Упражнение отмечено как выполненное!", "success");
    }
  }
}

function removeFromTrainingPlan(exerciseId) {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  let trainingPlan =
    JSON.parse(localStorage.getItem(`trainingPlan_${currentUser.id}`)) || [];
  trainingPlan = trainingPlan.filter((item) => item.id !== exerciseId);

  localStorage.setItem(
    `trainingPlan_${currentUser.id}`,
    JSON.stringify(trainingPlan)
  );
  loadCurrentTrainingPlan();
  showNotification("Упражнение удалено из плана", "info");
}

function showExerciseDetails(exerciseId) {
  // Здесь можно реализовать подробное описание упражнения
  showNotification("Функция в разработке", "info");
}

function loadMessages() {
  const messagesList = document.querySelector(".messages-list");
  if (!messagesList) return;

  messagesList.innerHTML = `
      <div class="message-item">
        <div class="message-sender">Тренер Иванов</div>
        <div class="message-content">
          Отличная работа на последней тренировке! Особенно впечатлила твоя игра в обороне. Продолжай в том же духе.
        </div>
        <div class="message-date">15.12.2023 10:30</div>
      </div>
      <div class="message-item">
        <div class="message-sender">Тренер Иванов</div>
        <div class="message-content">
          Не забудь про индивидуальное задание на дриблинг. Постарайся уделить ему внимание перед следующей тренировкой.
        </div>
        <div class="message-date">14.12.2023 16:45</div>
      </div>
    `;
}

function completeTask(button) {
  const taskItem = button.closest(".task-item");
  const statusElement = taskItem.querySelector(".task-status");

  statusElement.textContent = "Выполнено";
  statusElement.className = "task-status completed";
  button.remove();

  showNotification("Задание отмечено как выполненное!", "success");
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
      <div class="notification-content">
        <span class="notification-message">${message}</span>
        <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
      </div>
    `;

  // Стили для уведомления
  notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${
        type === "success"
          ? "#d4edda"
          : type === "error"
          ? "#f8d7da"
          : "#d1ecf1"
      };
      color: ${
        type === "success"
          ? "#155724"
          : type === "error"
          ? "#721c24"
          : "#0c5460"
      };
      padding: 15px;
      border-radius: 5px;
      border: 1px solid ${
        type === "success"
          ? "#c3e6cb"
          : type === "error"
          ? "#f5c6cb"
          : "#bee5eb"
      };
      z-index: 1000;
      max-width: 300px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    `;

  document.body.appendChild(notification);

  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, 5000);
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
// Календарь
let currentDate = new Date();
let events = [];

function initCalendar() {
  loadEvents();
  renderCalendar();
  initScheduleViews();
}

function initScheduleViews() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const filter = this.getAttribute("data-filter");

      filterBtns.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");

      if (filter === "calendar") {
        document.getElementById("calendarView").classList.remove("hidden");
        document.getElementById("listView").classList.add("hidden");
      } else {
        document.getElementById("calendarView").classList.add("hidden");
        document.getElementById("listView").classList.remove("hidden");
        renderEventsList();
      }
    });
  });
}

function loadEvents() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  // Загружаем события конкретного игрока
  const playerEvents =
    JSON.parse(localStorage.getItem(`playerEvents_${currentUser.id}`)) || [];

  // Загружаем общие события команды
  const teamEvents = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  // Объединяем события
  events = [];

  // Добавляем матчи команды
  teamEvents.matches
    .filter(
      (match) => match.team === currentUser.team && match.status === "scheduled"
    )
    .forEach((match) => {
      events.push({
        id: match.id,
        date: new Date(match.date),
        time: match.time,
        type: "match",
        title: `Матч vs ${match.awayTeam}`,
        location: match.location,
        description: match.notes || "Официальный матч",
        opponent: match.awayTeam,
        lineup: match.lineup,
        ratings: match.playerRatings || {},
      });
    });

  // Добавляем тренировки команды
  teamEvents.trainings
    .filter(
      (training) =>
        training.team === currentUser.team && training.status === "scheduled"
    )
    .forEach((training) => {
      events.push({
        id: training.id,
        date: new Date(training.date),
        time: training.time,
        type: "training",
        title: `Тренировка: ${getTrainingFocusName(training.focus)}`,
        location: training.location || "Стадион команды",
        description: training.objectives,
        exercises: training.exercises,
        ratings: training.playerRatings || {},
      });
    });

  // Добавляем индивидуальные события игрока
  playerEvents.forEach((event) => {
    if (!events.find((e) => e.id === event.id)) {
      events.push({
        ...event,
        date: new Date(event.date),
      });
    }
  });

  console.log("Загружено событий:", events.length);
}
function loadPlayerProgress() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const userStats = playerStats[currentUser.id] || {
    technical: [7, 8, 8, 7, 9, 8, 8, 9],
    physical: [6, 7, 7, 8, 7, 8, 8, 7],
    tactical: [7, 8, 7, 8, 8, 9, 7, 8],
    attitude: [8, 9, 8, 9, 8, 9, 8, 9],
    average: [7.0, 8.0, 7.5, 8.0, 8.0, 8.5, 7.75, 8.25],
    goals: 3,
    assists: 2,
    cleanSheets: 1,
  };

  // Рассчитываем текущие показатели
  const technicalAvg = calculateAverage(userStats.technical);
  const physicalAvg = calculateAverage(userStats.physical);
  const tacticalAvg = calculateAverage(userStats.tactical);
  const attitudeAvg = calculateAverage(userStats.attitude);

  // Обновляем интерфейс
  document.getElementById("techValue").textContent = `${technicalAvg}/10`;
  document.getElementById("physValue").textContent = `${physicalAvg}/10`;
  document.getElementById("tacValue").textContent = `${tacticalAvg}/10`;
  document.getElementById("attValue").textContent = `${attitudeAvg}/10`;

  // Загружаем график
  updateProgressChart("all");

  // Загружаем комментарии тренера - ВАЖНО!
  loadCoachFeedback();

  // Обновляем общую статистику
  updatePlayerStats(userStats);
}

function calculateAverage(array) {
  if (array.length === 0) return 0;
  const sum = array.reduce((a, b) => a + b, 0);
  return (sum / array.length).toFixed(1);
}

function updateProgressMetrics(technical, physical, tactical, overall) {
  const metricCards = document.querySelectorAll(".metric-card");

  if (metricCards[0]) {
    metricCards[0].querySelector(
      ".metric-value"
    ).textContent = `${technical}/10`;
    metricCards[1].querySelector(
      ".metric-value"
    ).textContent = `${physical}/10`;
    metricCards[2].querySelector(
      ".metric-value"
    ).textContent = `${tactical}/10`;
  }
}

function updatePlayerStats(userStats) {
  const attendanceRate = document.getElementById("attendanceRate");
  const trainingCount = document.getElementById("trainingCount");
  const matchesPlayed = document.getElementById("matchesPlayed");

  if (attendanceRate) attendanceRate.textContent = "95%";
  if (trainingCount)
    trainingCount.textContent = userStats.average.length || "8";
  if (matchesPlayed) matchesPlayed.textContent = "12";
}
function renderCalendar() {
  const calendarGrid = document.getElementById("calendarGrid");
  const monthYear = document.getElementById("calendarMonth");

  // Установка заголовка месяца
  const monthNames = [
    "Январь",
    "Февраль",
    "Март",
    "Апрель",
    "Май",
    "Июнь",
    "Июль",
    "Август",
    "Сентябрь",
    "Октябрь",
    "Ноябрь",
    "Декабрь",
  ];
  monthYear.textContent = `${
    monthNames[currentDate.getMonth()]
  } ${currentDate.getFullYear()}`;

  // Очистка календаря
  calendarGrid.innerHTML = "";

  // Заголовки дней недели
  const dayNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  dayNames.forEach((day) => {
    const dayHeader = document.createElement("div");
    dayHeader.className = "calendar-day-header";
    dayHeader.textContent = day;
    calendarGrid.appendChild(dayHeader);
  });

  // Получение первого дня месяца
  const firstDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  );
  const startingDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Коррекция для понедельника

  // Получение последнего дня месяца
  const lastDay = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  );
  const totalDays = lastDay.getDate();

  // Добавление пустых ячеек для начала месяца
  for (let i = 0; i < startingDay; i++) {
    const emptyDay = document.createElement("div");
    emptyDay.className = "calendar-day other-month";
    calendarGrid.appendChild(emptyDay);
  }

  // Добавление дней месяца
  for (let day = 1; day <= totalDays; day++) {
    const dayElement = document.createElement("div");
    dayElement.className = "calendar-day";

    const dayDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    );
    const dayEvents = getEventsForDate(dayDate);

    if (dayEvents.length > 0) {
      dayElement.classList.add("has-events");
    }

    dayElement.innerHTML = `
              <div class="calendar-date">${day}</div>
              ${dayEvents
                .map(
                  (event) => `
                  <div class="calendar-event ${
                    event.type
                  }" onclick="openEventModal(${event.id})">
                      ${event.type === "training" ? "🏃" : "⚽"} ${event.time}
                  </div>
              `
                )
                .join("")}
          `;

    calendarGrid.appendChild(dayElement);
  }
}

function getEventsForDate(date) {
  return events.filter(
    (event) => event.date.toDateString() === date.toDateString()
  );
}

function changeMonth(direction) {
  currentDate.setMonth(currentDate.getMonth() + direction);
  renderCalendar();
}

function goToToday() {
  currentDate = new Date();
  renderCalendar();
}

function renderEventsList() {
  const eventsList = document.getElementById("eventsList");

  eventsList.innerHTML = events
    .sort((a, b) => a.date - b.date)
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
                  <div class="schedule-description">${event.title}</div>
                  ${
                    event.opponent
                      ? `<div class="schedule-opponent">vs ${event.opponent}</div>`
                      : ""
                  }
                  ${
                    event.type === "match"
                      ? `<button class="btn btn-small" onclick="viewLineup(${event.id})">Посмотреть состав</button>`
                      : ""
                  }
              </div>
          `
    )
    .join("");
}

function openEventModal(eventId) {
  const event = events.find((e) => e.id === eventId);
  if (!event) return;

  const modal = document.getElementById("eventModal");
  const title = document.getElementById("modalEventTitle");
  const content = document.getElementById("modalEventContent");

  title.textContent = event.title;

  if (event.type === "training") {
    content.innerHTML = `
        <div class="event-details">
          <p><strong>📅 Дата и время:</strong> ${event.date.toLocaleDateString(
            "ru-RU"
          )} ${event.time}</p>
          <p><strong>📍 Место:</strong> ${event.location}</p>
          <p><strong>🎯 Фокус тренировки:</strong> ${event.title.replace(
            "Тренировка: ",
            ""
          )}</p>
          ${
            event.description
              ? `<p><strong>📝 Цели:</strong> ${event.description}</p>`
              : ""
          }
          ${
            event.exercises
              ? `<p><strong>💪 Упражнения:</strong> ${event.exercises}</p>`
              : ""
          }
          ${
            event.duration
              ? `<p><strong>⏱️ Продолжительность:</strong> ${event.duration} минут</p>`
              : ""
          }
        </div>
        
        ${
          event.ratings && event.ratings[currentUser.id]
            ? `
          <div class="training-results">
            <h4>Мои результаты</h4>
            <div class="training-ratings">
              <div class="rating-item">
                <span>Техника:</span>
                <span class="rating-value">${
                  event.ratings[currentUser.id].technical || "Не оценено"
                }/10</span>
              </div>
              <div class="rating-item">
                <span>Физика:</span>
                <span class="rating-value">${
                  event.ratings[currentUser.id].physical || "Не оценено"
                }/10</span>
              </div>
              ${
                event.ratings[currentUser.id].notes
                  ? `
                <div class="training-notes">
                  <strong>Заметки тренера:</strong>
                  <p>${event.ratings[currentUser.id].notes}</p>
                </div>
              `
                  : ""
              }
            </div>
          </div>
        `
            : ""
        }
      `;
  } else {
    content.innerHTML = `
        <div class="event-details">
          <p><strong>📅 Дата и время:</strong> ${event.date.toLocaleDateString(
            "ru-RU"
          )} ${event.time}</p>
          <p><strong>📍 Место:</strong> ${event.location}</p>
          <p><strong>⚽ Тип матча:</strong> ${event.description}</p>
          ${
            event.opponent
              ? `<p><strong>🆚 Соперник:</strong> ${event.opponent}</p>`
              : ""
          }
        </div>
        
        ${
          event.ratings && event.ratings[currentUser.id]
            ? `
          <div class="match-results">
            <h4>Моя статистика в матче</h4>
            <div class="match-stats">
              <div class="stat-item">
                <span>Оценка:</span>
                <span class="stat-value">${calculateAverageRating(
                  event.ratings[currentUser.id]
                )}/10</span>
              </div>
              ${
                event.ratings[currentUser.id].goals
                  ? `
                <div class="stat-item">
                  <span>Голы:</span>
                  <span class="stat-value">${
                    event.ratings[currentUser.id].goals
                  }</span>
                </div>
              `
                  : ""
              }
              ${
                event.ratings[currentUser.id].assists
                  ? `
                <div class="stat-item">
                  <span>Передачи:</span>
                  <span class="stat-value">${
                    event.ratings[currentUser.id].assists
                  }</span>
                </div>
              `
                  : ""
              }
              ${
                event.ratings[currentUser.id].notes
                  ? `
                <div class="match-notes">
                  <strong>Комментарий тренера:</strong>
                  <p>${event.ratings[currentUser.id].notes}</p>
                </div>
              `
                  : ""
              }
            </div>
          </div>
        `
            : ""
        }
        
        <div class="event-actions">
          <button class="btn btn-primary" onclick="viewLineup(${
            event.id
          })">👥 Посмотреть состав команды</button>
        </div>
      `;
  }

  modal.style.display = "block";
}

function viewLineup(eventId) {
  const event = events.find((e) => e.id === eventId);
  if (!event || !event.lineup) return;

  const modal = document.getElementById("lineupModal");
  const content = document.getElementById("lineupContent");

  content.innerHTML = `
          <div class="lineup-info">
              <p><strong>Схема:</strong> ${event.lineup.formation}</p>
              <p><strong>Матч:</strong> ${event.title}</p>
          </div>
          <div class="lineup-display">
              <h4>Стартовый состав:</h4>
              ${event.lineup.players
                .map(
                  (player) => `
                  <div class="lineup-player">
                      <strong>${player.position}</strong> - ${player.name} (#${player.number})
                  </div>
              `
                )
                .join("")}
          </div>
      `;

  modal.style.display = "block";
  closeEventModal();
}

function closeEventModal() {
  document.getElementById("eventModal").style.display = "none";
}

function closeLineupModal() {
  document.getElementById("lineupModal").style.display = "none";
}

// Закрытие модальных окон при клике вне их
window.onclick = function (event) {
  const eventModal = document.getElementById("eventModal");
  const lineupModal = document.getElementById("lineupModal");

  if (event.target === eventModal) {
    closeEventModal();
  }
  if (event.target === lineupModal) {
    closeLineupModal();
  }
};

// Обновите функцию loadPlayerDashboard
function loadPlayerDashboard() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));

  if (!currentUser || currentUser.role !== "player") {
    alert("Доступ запрещен. Требуются права футболиста.");
    window.location.href = "login.html";
    return;
  }

  // Инициализируем данные событий
  initializePlayerEvents();

  // Обновляем информацию в интерфейсе
  document.getElementById("playerName").textContent = currentUser.name;
  document.getElementById("profilePlayerName").textContent = currentUser.name;
  document.getElementById("profileTeam").textContent = `Команда: ${getTeamName(
    currentUser.team
  )}`;
  document.getElementById(
    "profilePosition"
  ).textContent = `Позиция: ${getPositionName(currentUser.position)}`;

  // Инициализация вкладок ДО загрузки данных
  initPlayerTabs();
  initScheduleFilters();

  // Загружаем данные для активной вкладки (по умолчанию - расписание)
  initCalendar();
  loadPlayerProgress();
}

// Добавьте функцию инициализации событий игрока
function initializePlayerEvents() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  let playerEvents =
    JSON.parse(localStorage.getItem(`playerEvents_${currentUser.id}`)) || [];

  // Если у игрока нет событий, создаем демо-события из командных событий
  if (playerEvents.length === 0) {
    const teamEvents = JSON.parse(localStorage.getItem("teamEvents")) || {
      matches: [],
      trainings: [],
    };

    // Создаем события для игрока из командных событий
    teamEvents.matches.forEach((match) => {
      if (match.team === currentUser.team) {
        playerEvents.push({
          id: match.id,
          date: match.date,
          time: match.time,
          type: "match",
          title: `Матч vs ${match.awayTeam}`,
          location: match.location,
          description: match.notes || "Официальный матч",
          opponent: match.awayTeam,
        });
      }
    });

    teamEvents.trainings.forEach((training) => {
      if (training.team === currentUser.team) {
        playerEvents.push({
          id: training.id,
          date: training.date,
          time: training.time,
          type: "training",
          title: `Тренировка: ${getTrainingFocusName(training.focus)}`,
          location: training.location || "Стадион команды",
          description: training.objectives,
        });
      }
    });

    localStorage.setItem(
      `playerEvents_${currentUser.id}`,
      JSON.stringify(playerEvents)
    );
  }
}
// Добавьте эти функции если их нет
function getTrainingFocusName(focus) {
  const focuses = {
    technical: "Техническая подготовка",
    tactical: "Тактическая подготовка",
    physical: "Физическая подготовка",
    game: "Игровая практика",
  };
  return focuses[focus] || focus;
}

// Замените функцию renderProgressChart на эту:
function renderProgressChart(userStats) {
  const progressChart = document.getElementById("progressChart");
  if (!progressChart) return;

  // Создаем canvas для графика
  progressChart.innerHTML = `
        <div class="chart-container">
            <canvas id="progressChartCanvas" width="400" height="200"></canvas>
        </div>
    `;

  // Ждем пока DOM обновится
  setTimeout(() => {
    const ctx = document.getElementById("progressChartCanvas").getContext("2d");

    // Подготовка данных
    const labels = [
      "Неделя 1",
      "Неделя 2",
      "Неделя 3",
      "Неделя 4",
      "Неделя 5",
      "Неделя 6",
      "Неделя 7",
      "Неделя 8",
    ];
    const technicalData = userStats.technical || [7, 8, 8, 7, 9, 8, 8, 9];
    const physicalData = userStats.physical || [6, 7, 7, 8, 7, 8, 8, 7];
    const tacticalData = userStats.tactical || [7, 8, 7, 8, 8, 9, 7, 8];
    const attitudeData = userStats.attitude || [8, 9, 8, 9, 8, 9, 8, 9];

    // Создаем простой график с помощью canvas
    drawSimpleChart(ctx, labels, {
      technical: technicalData,
      physical: physicalData,
      tactical: tacticalData,
      attitude: attitudeData,
    });
  }, 100);
}

function drawSimpleChart(ctx, labels, datasets) {
  const colors = {
    technical: "#3498db",
    physical: "#e74c3c",
    tactical: "#2ecc71",
    attitude: "#f39c12",
  };

  const padding = 40;
  const width = ctx.canvas.width - padding * 2;
  const height = ctx.canvas.height - padding * 2;

  // Очищаем canvas
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Рисуем оси
  ctx.strokeStyle = "#ccc";
  ctx.lineWidth = 1;

  // Ось Y
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, padding + height);
  ctx.stroke();

  // Ось X
  ctx.beginPath();
  ctx.moveTo(padding, padding + height);
  ctx.lineTo(padding + width, padding + height);
  ctx.stroke();

  // Разметка оси Y
  for (let i = 0; i <= 10; i++) {
    const y = padding + height - (i / 10) * height;
    ctx.fillStyle = "#666";
    ctx.fillText(i.toString(), padding - 15, y + 3);
    ctx.beginPath();
    ctx.moveTo(padding - 5, y);
    ctx.lineTo(padding, y);
    ctx.stroke();
  }

  // Рисуем линии данных
  Object.keys(datasets).forEach((key, index) => {
    const data = datasets[key];
    ctx.strokeStyle = colors[key];
    ctx.lineWidth = 2;
    ctx.beginPath();

    data.forEach((value, i) => {
      const x = padding + (i / (data.length - 1)) * width;
      const y = padding + height - (value / 10) * height;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    ctx.stroke();

    // Рисуем точки
    data.forEach((value, i) => {
      const x = padding + (i / (data.length - 1)) * width;
      const y = padding + height - (value / 10) * height;

      ctx.fillStyle = colors[key];
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  // Легенда
  const legendY = padding + height + 20;
  Object.keys(datasets).forEach((key, index) => {
    const x = padding + index * 100;

    ctx.fillStyle = colors[key];
    ctx.fillRect(x, legendY, 15, 15);

    ctx.fillStyle = "#333";
    ctx.fillText(getAreaName(key), x + 20, legendY + 12);
  });
}

// Обновите функцию updateProgressChart для работы с новым графиком
function updateProgressChart(metric = "all") {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const userStats = playerStats[currentUser.id] || {
    technical: [7, 8, 8, 7, 9, 8, 8, 9],
    physical: [6, 7, 7, 8, 7, 8, 8, 7],
    tactical: [7, 8, 7, 8, 8, 9, 7, 8],
    attitude: [8, 9, 8, 9, 8, 9, 8, 9],
  };

  renderProgressChart(userStats);
}
