document.addEventListener("DOMContentLoaded", function () {
  if (window.location.pathname.includes("coach-dashboard.html")) {
    loadCoachDashboard();
  }
});

function loadCoachDashboard() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) {
    window.location.href = "login.html";
    return;
  }

  // Инициализируем данные
  initializeCoachData();
  initializeEventsData();

  // Обновляем информацию в интерфейсе
  document.getElementById("coachName").textContent = currentUser.name;
  document.getElementById("coachTeam").textContent = getTeamName(
    currentUser.team
  );
  document.getElementById(
    "coachInfo"
  ).textContent = `Тренер команды ${getTeamName(currentUser.team)}`;

  // Инициализация вкладок
  initCoachTabs();

  // Загрузка данных команды
  loadTeamData(currentUser.team);
  loadTrainingSchedule(currentUser.team);

  // Загрузка матчей и календаря
  loadMatchesList();
  initCoachCalendar();
}

function loadMatchesList() {
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };
  const matches = eventsData.matches || [];
  const container = document.getElementById("matchesList");

  if (!container) {
    console.error("matchesList container not found");
    return;
  }

  if (matches.length === 0) {
    container.innerHTML = `
      <div class="no-matches">
        <p>📅 Матчей пока нет</p>
        <p>Нажмите "Добавить матч" чтобы создать первый матч</p>
      </div>
    `;
    return;
  }

  // Фильтруем матчи текущей команды
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const teamMatches = matches.filter(
    (match) => match.team === currentUser.team
  );

  if (teamMatches.length === 0) {
    container.innerHTML = `
      <div class="no-matches">
        <p>📅 Матчей пока нет</p>
        <p>Нажмите "Добавить матч" чтобы создать первый матч</p>
      </div>
    `;
    return;
  }

  container.innerHTML = teamMatches
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((match) => {
      const matchDate = new Date(match.date);
      const isUpcoming = matchDate > new Date();
      const isToday = matchDate.toDateString() === new Date().toDateString();

      return `
        <div class="match-card ${isUpcoming ? "upcoming" : "completed"} ${
        isToday ? "today" : ""
      }">
          <div class="match-header">
            <div class="match-date">
              ${matchDate.toLocaleDateString("ru-RU")} ${match.time}
              ${isToday ? '<span class="today-badge">Сегодня</span>' : ""}
            </div>
            <div class="match-type">${getMatchTypeName(match.type)}</div>
          </div>
          <div class="match-teams">
            <span class="team-home">${match.homeTeam}</span>
            <span class="vs">vs</span>
            <span class="team-away">${match.awayTeam}</span>
          </div>
          <div class="match-location">📍 ${match.location}</div>
          ${match.notes ? `<div class="match-notes">${match.notes}</div>` : ""}
          <div class="match-actions">
            ${
              isUpcoming
                ? `<button class="btn btn-small btn-primary" onclick="openLineupBuilder('${
                    match.id
                  }')">
                ${match.lineup ? "Изменить состав" : "Сформировать состав"}
              </button>`
                : `<div class="match-completed-actions">
                <button class="btn btn-small btn-secondary" onclick="viewMatchLineup('${
                  match.id
                }')">
                  ${
                    match.lineup ? "Посмотреть состав" : "Состав не сформирован"
                  }
                </button>
                  ${
                    match.status === "completed"
                      ? `<button class="btn btn-small btn-success" onclick="openMatchRatingModal('${match.id}')">
    📊 Оценить игроков
  </button>`
                      : `<button class="btn btn-small btn-warning" onclick="completeEvent('${match.id}', 'match')">
                          Завершить матч
                        </button>`
                  }
              </div>`
            }
            <button class="btn btn-small btn-danger" onclick="deleteMatch('${
              match.id
            }')">Удалить</button>
          </div>
        </div>
      `;
    })
    .join("");
}
function refreshCoachCalendar() {
  loadCoachEvents();
  renderCoachCalendar();
  showNotification("Календарь обновлен", "success");
}
// Добавьте функцию инициализации в coach.js
function initializeEventsData() {
  let events = JSON.parse(localStorage.getItem("teamEvents")) || {};

  if (
    Object.keys(events).length === 0 ||
    !events.matches ||
    !events.trainings
  ) {
    events = {
      matches: [],
      trainings: [],
    };
    localStorage.setItem("teamEvents", JSON.stringify(events));
  }
}
// Инициализация данных при загрузке
function initializeCoachData() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (!currentUser) return;

  // Инициализируем события команды
  let teamEvents = JSON.parse(localStorage.getItem("teamEvents"));
  if (!teamEvents || !teamEvents.matches || !teamEvents.trainings) {
    teamEvents = {
      matches: [],
      trainings: [],
    };
    localStorage.setItem("teamEvents", JSON.stringify(teamEvents));
  }

  // Инициализируем статистику игроков
  let playerStats = JSON.parse(localStorage.getItem("playerStats"));
  if (!playerStats) {
    playerStats = {};

    // Создаем статистику для всех игроков команды
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const teamPlayers = users.filter(
      (user) => user.role === "player" && user.team === currentUser.team
    );

    teamPlayers.forEach((player) => {
      playerStats[player.id] = {
        technical: [7, 8, 7, 8],
        physical: [6, 7, 7, 8],
        tactical: [7, 8, 7, 8],
        attitude: [8, 9, 8, 9],
        average: [7.0, 8.0, 7.5, 8.5],
        events: [],
      };
    });

    localStorage.setItem("playerStats", JSON.stringify(playerStats));
  }
}
function initCoachTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const tabId = this.getAttribute("data-tab");

      // Деактивируем все кнопки и панели
      tabBtns.forEach((b) => b.classList.remove("active"));
      tabPanes.forEach((p) => p.classList.remove("active"));

      // Активируем текущие
      this.classList.add("active");
      document.getElementById(tabId).classList.add("active");

      // Инициализация специфичных для вкладки функций
      if (tabId === "reports") {
        initReportsTab();
      } else if (tabId === "player-progress") {
        initPlayerProgressTab(); // НОВОЕ: инициализация вкладки прогресса
      }
    });
  });
}
function loadTeamData(team) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const teamPlayers = users.filter(
    (u) => u.role === "player" && u.team === team && u.status === "active"
  );

  // Обновляем статистику
  document.getElementById("totalPlayers").textContent = teamPlayers.length;

  // Рассчитываем средний возраст
  if (teamPlayers.length > 0) {
    const totalAge = teamPlayers.reduce((sum, player) => {
      const birthDate = new Date(player.birthDate);
      const age = new Date().getFullYear() - birthDate.getFullYear();
      return sum + age;
    }, 0);
    document.getElementById("avgAge").textContent = Math.round(
      totalAge / teamPlayers.length
    );
  }

  // Считаем количество тренировок в неделю
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };
  const teamTrainings = eventsData.trainings.filter(
    (training) => training.team === team
  );

  const weeklyTrainings =
    teamTrainings.length > 0
      ? Math.min(5, Math.ceil(teamTrainings.length / 4))
      : 3;
  document.getElementById("trainingCount").textContent = weeklyTrainings;

  // Загружаем список игроков
  const playersContainer = document.getElementById("playersContainer");
  if (playersContainer) {
    playersContainer.innerHTML = teamPlayers
      .map((player) => {
        const stats = playerStats[player.id] || {};
        return `
          <div class="player-card">
            <div class="player-info">
              <h5>${player.name}</h5>
              <p>Позиция: ${getPositionName(player.position)}</p>
              <p>Возраст: ${calculateAge(player.birthDate)} лет</p>
              <p>Номер: ${player.number || "Не назначен"}</p>
              <div class="player-stats">
                <small>Голы: ${stats.goals || 0} | Пасы: ${
          stats.assists || 0
        }</small>
                ${
                  player.position === "goalkeeper"
                    ? `<small>Сейвы: ${stats.saves || 0}</small>`
                    : ""
                }
              </div>
            </div>
            <div class="player-actions">
              <button class="btn btn-small" onclick="viewPlayerProgress('${
                player.id
              }')">
                Просмотр прогресса
              </button>
              <button class="btn btn-small btn-secondary" onclick="editPlayer('${
                player.id
              }')">
                Редактировать статистику
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }
}
// Обновляем вкладку прогресса игроков
function initPlayerProgressTab() {
  loadPlayerProgressPlayers();
  setupProgressChart();
}

function loadPlayerProgressPlayers() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const teamPlayers = users.filter(
    (u) =>
      u.role === "player" &&
      u.team === currentUser.team &&
      u.status === "active"
  );

  const playerSelect = document.getElementById("playerSelect");
  if (playerSelect) {
    playerSelect.innerHTML =
      '<option value="">Выберите футболиста</option>' +
      teamPlayers
        .map((player) => `<option value="${player.id}">${player.name}</option>`)
        .join("");

    playerSelect.addEventListener("change", function () {
      const playerId = this.value;
      if (playerId) {
        loadPlayerProgressData(playerId);
        loadCoachNotesForPlayer(playerId); // Загружаем заметки для выбранного игрока
      } else {
        // Очищаем заметки если игрок не выбран
        document.getElementById("coachNotes").value = "";
      }
    });
  }

  const metricSelect = document.getElementById("metricSelect");
  if (metricSelect) {
    metricSelect.addEventListener("change", function () {
      const playerId = document.getElementById("playerSelect").value;
      if (playerId) {
        loadPlayerProgressData(playerId);
      }
    });
  }
}

function loadCoachNotesForPlayer(playerId) {
  const coachNotes = document.getElementById("coachNotes");
  if (!coachNotes) return;

  // Получаем сохраненные заметки
  const coachNotesData = JSON.parse(localStorage.getItem("coachNotes")) || [];

  // Находим последнюю заметку для этого игрока
  const playerNotes = coachNotesData
    .filter((note) => note.playerId === playerId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  if (playerNotes.length > 0) {
    // Показываем последнюю заметку
    coachNotes.value = playerNotes[0].content;
  } else {
    // Очищаем поле если заметок нет
    coachNotes.value = "";
  }
}

function loadPlayerProgressData(playerId) {
  const metric = document.getElementById("metricSelect").value;
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const stats = playerStats[playerId] || {};

  let chartData = [];
  let chartLabel = "";

  switch (metric) {
    case "attendance":
      chartData = [85, 90, 78, 95, 88, 92, 87];
      chartLabel = "Посещаемость (%)";
      break;
    case "technical":
      chartData = stats.technical || [7, 8, 7, 8, 7, 8];
      chartLabel = "Технические навыки";
      break;
    case "physical":
      chartData = stats.physical || [6, 7, 7, 8, 7, 8];
      chartLabel = "Физические показатели";
      break;
    case "tactical":
      chartData = stats.tactical || [7, 8, 7, 8, 7, 8];
      chartLabel = "Тактическое понимание";
      break;
  }

  renderProgressChart(chartData, chartLabel);
}

function renderProgressChart(data, label) {
  const chartContainer = document.getElementById("progressChartPlaceholder");

  if (data.length === 0) {
    chartContainer.innerHTML = "<p>Нет данных для отображения</p>";
    return;
  }

  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);
  const chartHeight = 200;
  const chartWidth = 400;

  // Создаем красивый линейный график
  chartContainer.innerHTML = `
    <div class="progress-chart-container" style="background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
      <h4 style="margin-bottom: 20px; color: #333; text-align: center;">${label}</h4>
      <div class="chart-container" style="position: relative; height: ${chartHeight}px; border-left: 2px solid #ddd; border-bottom: 2px solid #ddd; padding: 10px;">
        <svg width="100%" height="100%" viewBox="0 0 ${chartWidth} ${chartHeight}">
          <!-- Сетка -->
          <defs>
            <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#e0e0e0" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          <!-- Линия графика -->
          <polyline 
            points="${data
              .map(
                (value, index) =>
                  `${(index / (data.length - 1)) * (chartWidth - 40) + 20},${
                    chartHeight -
                    20 -
                    ((value - minValue) / (maxValue - minValue || 1)) *
                      (chartHeight - 40)
                  }`
              )
              .join(" ")}"
            fill="none" 
            stroke="#2196F3" 
            stroke-width="3"
            stroke-linejoin="round"
          />
          
          <!-- Точки данных -->
          ${data
            .map(
              (value, index) => `
            <circle 
              cx="${(index / (data.length - 1)) * (chartWidth - 40) + 20}" 
              cy="${
                chartHeight -
                20 -
                ((value - minValue) / (maxValue - minValue || 1)) *
                  (chartHeight - 40)
              }" 
              r="4" 
              fill="#2196F3"
              stroke="white"
              stroke-width="2"
            />
            <text 
              x="${(index / (data.length - 1)) * (chartWidth - 40) + 20}" 
              y="${
                chartHeight -
                20 -
                ((value - minValue) / (maxValue - minValue || 1)) *
                  (chartHeight - 40) -
                10
              }" 
              text-anchor="middle" 
              font-size="12" 
              fill="#666"
            >${value}</text>
          `
            )
            .join("")}
        </svg>
        
        <!-- Подписи осей -->
        <div style="position: absolute; bottom: -25px; left: 0; right: 0; text-align: center; color: #666; font-size: 12px;">
          Время (последние ${data.length} событий)
        </div>
        <div style="position: absolute; top: 50%; left: -40px; transform: rotate(-90deg); color: #666; font-size: 12px;">
          Оценка
        </div>
      </div>
      
      <div class="chart-stats" style="margin-top: 15px; text-align: center;">
        <span style="margin: 0 10px;">📈 Макс: ${maxValue}</span>
        <span style="margin: 0 10px;">📉 Мин: ${minValue}</span>
        <span style="margin: 0 10px;">📊 Сред: ${(
          data.reduce((a, b) => a + b, 0) / data.length
        ).toFixed(1)}</span>
      </div>
    </div>
  `;
}

function setupProgressChart() {
  // Инициализация пустого графика
  document.getElementById("progressChartPlaceholder").innerHTML = `
    <div class="no-data-message">
      <p>Выберите игрока и метрику для отображения графика</p>
    </div>
  `;
}
function loadTrainingSchedule(team) {
  // Загрузка реальных тренировок из teamEvents
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const teamTrainings = eventsData.trainings.filter(
    (training) => training.team === team
  );

  const upcomingTrainings = document.getElementById("upcomingTrainings");
  if (!upcomingTrainings) return;

  if (teamTrainings.length === 0) {
    upcomingTrainings.innerHTML = `
      <div class="no-trainings">
        <p>🏃 Тренировок пока нет</p>
        <p>Добавьте первую тренировку в форме выше</p>
      </div>
    `;
    return;
  }

  // Сортируем тренировки по дате (ближайшие сначала)
  const sortedTrainings = teamTrainings.sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  upcomingTrainings.innerHTML = sortedTrainings
    .map((training) => {
      const trainingDate = new Date(training.date);
      const isToday = trainingDate.toDateString() === new Date().toDateString();
      const isCompleted = training.status === "completed";

      return `
        <div class="training-item ${isToday ? "today" : ""} ${
        isCompleted ? "completed" : ""
      }">
          <div class="training-header">
            <div class="training-date">
              ${trainingDate.toLocaleDateString("ru-RU")} ${training.time}
              ${isToday ? '<span class="today-badge">Сегодня</span>' : ""}
              ${
                isCompleted
                  ? '<span class="completed-badge">Завершена</span>'
                  : ""
              }
            </div>
            <div class="training-focus">${getTrainingFocusName(
              training.focus
            )}</div>
          </div>
          <div class="training-objectives">${
            training.objectives || "Без описания"
          }</div>
          ${
            training.duration
              ? `<div class="training-duration"><strong>Продолжительность:</strong> ${training.duration} минут</div>`
              : ""
          }
          ${
            training.exercises
              ? `<div class="training-exercises"><strong>Упражнения:</strong> ${training.exercises}</div>`
              : ""
          }
          <div class="training-actions">
            ${
              !isCompleted
                ? `
              <button class="btn btn-small btn-warning" onclick="openTrainingRating('${training.id}')">
                Завершить тренировку
              </button>
            `
                : `
              <button class="btn btn-small btn-success" onclick="openTrainingRating('${training.id}')">
    Просмотреть оценки
              </button>
            `
            }
            <button class="btn btn-small btn-danger" onclick="deleteTraining('${
              training.id
            }')">
              Удалить
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}
function deleteTraining(trainingId) {
  if (!confirm("Вы уверены, что хотите удалить эту тренировку?")) {
    return;
  }

  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const updatedTrainings = eventsData.trainings.filter(
    (training) => training.id !== trainingId
  );
  eventsData.trainings = updatedTrainings;
  localStorage.setItem("teamEvents", JSON.stringify(eventsData));

  showNotification("Тренировка удалена", "success");

  // Перезагружаем расписание тренировок
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  loadTrainingSchedule(currentUser.team);
}
function calculateAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age;
}
function saveTraining() {
  const trainingDate = document.getElementById("trainingDate").value;
  const trainingTime = document.getElementById("trainingTime").value;
  const trainingDuration = document.getElementById("trainingDuration").value; // НОВОЕ ПОЛЕ
  const focus = document.getElementById("trainingFocus").value;
  const objectives = document.getElementById("trainingObjectives").value;
  const exercises = document.getElementById("trainingExercises").value;
  const selectedTests = getSelectedTests(); // Для нормативов

  if (!trainingDate || !trainingTime || !trainingDuration) {
    showNotification(
      "Заполните дату, время и продолжительность тренировки",
      "error"
    );
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const teamId = currentUser.team;

  const newTraining = {
    id: generateTrainingId(),
    date: trainingDate,
    time: trainingTime,
    duration: trainingDuration, // НОВОЕ ПОЛЕ
    focus: focus,
    objectives: objectives,
    exercises: exercises,
    tests: selectedTests, // Для нормативов
    team: teamId,
    created: new Date().toISOString(),
    status: "scheduled",
    playerRatings: {},
    attendance: [],
  };

  // Сохраняем тренировку в teamEvents
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  eventsData.trainings.push(newTraining);
  localStorage.setItem("teamEvents", JSON.stringify(eventsData));

  showNotification("Тренировка успешно добавлена!", "success");

  // Автоматически создаем событие для игроков
  createPlayerEvent(newTraining, "training");

  // Перезагружаем расписание тренировок
  loadTrainingSchedule(teamId);

  // Очищаем форму
  document.getElementById("trainingDate").value = "";
  document.getElementById("trainingTime").value = "";
  document.getElementById("trainingObjectives").value = "";
  document.getElementById("trainingExercises").value = "";
}
function generateTrainingId() {
  return (
    "training_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
  );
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
// Функция для показа/скрытия секции нормативов
function toggleTestsSection() {
  const focus = document.getElementById("trainingFocus").value;
  const testsSection = document.getElementById("testsSection");
  testsSection.style.display = focus === "tests" ? "block" : "none";
}

// Функция для показа нормативов
function showTestStandards() {
  const standards = {
    sprint30: { excellent: "4.8 сек", good: "5.2 сек", average: "5.6 сек" },
    sprint100: { excellent: "14.0 сек", good: "15.0 сек", average: "16.0 сек" },
    jump: { excellent: "2.20 м", good: "2.00 м", average: "1.80 м" },
    endurance: { excellent: "3:30 мин", good: "4:00 мин", average: "4:30 мин" },
    dribble: { excellent: "9.0 сек", good: "10.0 сек", average: "11.0 сек" },
    passing: { excellent: "8/10", good: "6/10", average: "4/10" },
    shooting: { excellent: "7/10", good: "5/10", average: "3/10" },
  };

  const selectedTests = getSelectedTests();
  let standardsHTML = "<h4>Нормативы для выбранных упражнений:</h4>";

  selectedTests.forEach((test) => {
    if (standards[test]) {
      standardsHTML += `
        <div class="test-standard">
          <strong>${getTestName(test)}:</strong>
          Отлично: ${standards[test].excellent}, 
          Хорошо: ${standards[test].good}, 
          Удовл: ${standards[test].average}
        </div>
      `;
    }
  });

  alert(standardsHTML);
}

function getSelectedTests() {
  const checkboxes = document.querySelectorAll('input[name="test"]:checked');
  return Array.from(checkboxes).map((cb) => cb.value);
}

function getTestName(test) {
  const names = {
    sprint30: "Бег 30 метров",
    sprint100: "Бег 100 метров",
    jump: "Прыжок в длину",
    endurance: "Бег 1000 метров",
    dribble: "Дриблинг 50 метров",
    passing: "Точность передач",
    shooting: "Точность ударов",
  };
  return names[test] || test;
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
// Функция сохранения тренировки
function saveTraining() {
  const trainingDate = document.getElementById("trainingDate").value;
  const trainingTime = document.getElementById("trainingTime").value;
  const focus = document.getElementById("trainingFocus").value;
  const objectives = document.getElementById("trainingObjectives").value;
  const exercises = document.getElementById("trainingExercises").value;

  if (!trainingDate || !trainingTime) {
    showNotification("Заполните дату и время тренировки", "error");
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const teamId = currentUser.team;

  const newTraining = {
    id: generateTrainingId(),
    date: trainingDate,
    time: trainingTime,
    focus: focus,
    objectives: objectives,
    exercises: exercises,
    team: teamId,
    created: new Date().toISOString(),
    status: "scheduled",
    playerRatings: {},
    attendance: [], // Список присутствующих игроков
  };

  // Сохраняем тренировку
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };
  eventsData.trainings.push(newTraining);
  localStorage.setItem("teamEvents", JSON.stringify(eventsData));

  showNotification("Тренировка успешно добавлена!", "success");

  // Автоматически создаем событие для игроков
  createPlayerEvent(newTraining, "training");

  // Перезагружаем расписание тренировок
  loadTrainingSchedule(teamId);
}

function generateTrainingId() {
  return (
    "training_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9)
  );
}
// Функция просмотра прогресса игрока
function viewPlayerProgress(playerId) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const player = users.find((u) => u.id === playerId);
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const stats = playerStats[playerId] || {
    technical: [7, 8, 7, 8],
    physical: [6, 7, 7, 8],
    tactical: [7, 8, 7, 8],
    attitude: [8, 9, 8, 9],
    average: [7.0, 8.0, 7.5, 8.5],
    events: [],
  };

  // Рассчитываем средние значения
  const techAvg = calculateAverage(stats.technical);
  const physAvg = calculateAverage(stats.physical);
  const tacAvg = calculateAverage(stats.tactical);
  const attAvg = calculateAverage(stats.attitude);
  const overallAvg = calculateAverage(stats.average);

  const modalHTML = `
    <div id="progressModal" class="modal" style="display: block;">
      <div class="modal-content" style="max-width: 800px;">
        <div class="modal-header">
          <h3>Прогресс игрока: ${player.name}</h3>
          <span class="close-modal" onclick="closeModal('progressModal')">×</span>
        </div>
        <div class="progress-content">
          <div class="player-info">
            <p><strong>Команда:</strong> ${getTeamName(player.team)}</p>
            <p><strong>Позиция:</strong> ${getPositionName(player.position)}</p>
            <p><strong>Возраст:</strong> ${calculateAge(
              player.birthDate
            )} лет</p>
          </div>
          
          <div class="progress-stats">
            <div class="stat-card">
              <h4>Технические навыки</h4>
              <div class="stat-value">${techAvg}/10</div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${
                  techAvg * 10
                }%"></div>
              </div>
            </div>
            <div class="stat-card">
              <h4>Физическая форма</h4>
              <div class="stat-value">${physAvg}/10</div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${
                  physAvg * 10
                }%"></div>
              </div>
            </div>
            <div class="stat-card">
              <h4>Тактическое понимание</h4>
              <div class="stat-value">${tacAvg}/10</div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${tacAvg * 10}%"></div>
              </div>
            </div>
            <div class="stat-card">
              <h4>Отношение</h4>
              <div class="stat-value">${attAvg}/10</div>
              <div class="progress-bar">
                <div class="progress-fill" style="width: ${attAvg * 10}%"></div>
              </div>
            </div>
          </div>

          <div class="progress-history">
            <h4>История оценок</h4>
            ${
              stats.events && stats.events.length > 0
                ? stats.events
                    .map(
                      (event) => `
                <div class="event-rating">
                  <span class="event-date">${new Date(
                    event.date
                  ).toLocaleDateString("ru-RU")}</span>
                  <span class="event-type">${
                    event.type === "match" ? "⚽ Матч" : "🏃 Тренировка"
                  }</span>
                  <span class="event-rating-value">${event.average}/10</span>
                </div>
              `
                    )
                    .join("")
                : "<p>Оценок пока нет</p>"
            }
          </div>
          
          <div class="modal-actions">
            <button class="btn btn-primary" onclick="closeModal('progressModal')">Закрыть</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Удаляем существующее модальное окно если есть
  const existingModal = document.getElementById("progressModal");
  if (existingModal) {
    existingModal.remove();
  }

  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

// Универсальная функция закрытия модальных окон
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.remove();
  }
}

function calculateAverage(arr) {
  if (!arr || arr.length === 0) return 0;
  const sum = arr.reduce((a, b) => a + b, 0);
  return (sum / arr.length).toFixed(1);
}

// Заглушка для редактирования игрока
function editPlayer(playerId) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const player = users.find((u) => u.id === playerId);
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};

  if (!player) {
    showNotification("Игрок не найден", "error");
    return;
  }

  const stats = playerStats[playerId] || {
    goals: 0,
    assists: 0,
    saves: 0,
    matches: 0,
  };

  const modalHTML = `
    <div id="editPlayerModal" class="modal" style="display: block;">
      <div class="modal-content">
        <div class="modal-header">
          <h3>Редактирование статистики: ${player.name}</h3>
          <button class="close-modal" onclick="closeEditPlayerModal()">×</button>
        </div>
        <div class="edit-player-form">
          <div class="player-info">
            <p><strong>Команда:</strong> ${getTeamName(player.team)}</p>
            <p><strong>Позиция:</strong> ${getPositionName(player.position)}</p>
          </div>
          
          <div class="stats-form">
            <div class="form-row">
              <div class="form-group">
                <label for="playerGoals">Забито голов</label>
                <input type="number" id="playerGoals" min="0" value="${
                  stats.goals || 0
                }">
              </div>
              <div class="form-group">
                <label for="playerAssists">Голевых передач</label>
                <input type="number" id="playerAssists" min="0" value="${
                  stats.assists || 0
                }">
              </div>
            </div>
            
            ${
              player.position === "goalkeeper"
                ? `
              <div class="form-group">
                <label for="playerSaves">Сейвов (для вратаря)</label>
                <input type="number" id="playerSaves" min="0" value="${
                  stats.saves || 0
                }">
              </div>
            `
                : ""
            }
            
            <div class="form-group">
              <label for="playerMatches">Сыграно матчей</label>
              <input type="number" id="playerMatches" min="0" value="${
                stats.matches || 0
              }">
            </div>
          </div>
          
          <div class="form-actions">
            <button class="btn btn-primary" onclick="savePlayerStats('${playerId}')">
              Сохранить статистику
            </button>
            <button class="btn btn-secondary" onclick="closeEditPlayerModal()">
              Отмена
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const existingModal = document.getElementById("editPlayerModal");
  if (existingModal) existingModal.remove();

  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function savePlayerStats(playerId) {
  const goals = parseInt(document.getElementById("playerGoals").value) || 0;
  const assists = parseInt(document.getElementById("playerAssists").value) || 0;
  const saves = parseInt(document.getElementById("playerSaves")?.value) || 0;
  const matches = parseInt(document.getElementById("playerMatches").value) || 0;

  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};

  if (!playerStats[playerId]) {
    playerStats[playerId] = {};
  }

  playerStats[playerId].goals = goals;
  playerStats[playerId].assists = assists;
  playerStats[playerId].saves = saves;
  playerStats[playerId].matches = matches;

  localStorage.setItem("playerStats", JSON.stringify(playerStats));

  showNotification("Статистика игрока сохранена!", "success");
  closeEditPlayerModal();
  loadTeamData(JSON.parse(localStorage.getItem("currentUser")).team);
}

function closeEditPlayerModal() {
  const modal = document.getElementById("editPlayerModal");
  if (modal) modal.remove();
}
// Календарь для тренера
let coachCurrentDate = new Date();
let coachEvents = [];

function initCoachCalendar() {
  loadCoachEvents();
  renderCoachCalendar();
}

function loadCoachEvents() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  coachEvents = [];

  // Добавляем матчи команды
  eventsData.matches
    .filter((match) => match.team === currentUser.team)
    .forEach((match) => {
      coachEvents.push({
        id: match.id,
        date: new Date(match.date),
        time: match.time,
        type: "match",
        title: `⚽ ${match.homeTeam} vs ${match.awayTeam}`,
        location: match.location,
        description: match.notes || `${getMatchTypeName(match.type)} матч`,
        status: match.status || "scheduled",
      });
    });

  // Добавляем тренировки команды
  eventsData.trainings
    .filter((training) => training.team === currentUser.team)
    .forEach((training) => {
      coachEvents.push({
        id: training.id,
        date: new Date(training.date),
        time: training.time,
        type: "training",
        title: `🏃 ${getTrainingFocusName(training.focus)}`,
        location: "Стадион команды", // Добавляем локацию по умолчанию
        description: training.objectives || "Тренировка",
        status: training.status || "scheduled",
      });
    });

  console.log("Загружено событий для тренера:", coachEvents.length);
}
function renderCoachCalendar() {
  const calendarGrid = document.getElementById("coachCalendarGrid");
  const monthYear = document.getElementById("coachCalendarMonth");

  if (!calendarGrid) return;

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
    monthNames[coachCurrentDate.getMonth()]
  } ${coachCurrentDate.getFullYear()}`;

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
    coachCurrentDate.getFullYear(),
    coachCurrentDate.getMonth(),
    1
  );
  const startingDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;

  // Получение последнего дня месяца
  const lastDay = new Date(
    coachCurrentDate.getFullYear(),
    coachCurrentDate.getMonth() + 1,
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
      coachCurrentDate.getFullYear(),
      coachCurrentDate.getMonth(),
      day
    );
    const dayEvents = getCoachEventsForDate(dayDate);

    if (dayEvents.length > 0) {
      dayElement.classList.add("has-events");
    }

    dayElement.innerHTML = `
      <div class="calendar-date">${day}</div>
      ${dayEvents
        .map(
          (event) => `
          <div class="calendar-event ${event.type} ${event.status}" 
               onclick="openCoachEventModal('${event.id}', '${event.type}')">
            ${event.type === "training" ? "🏃" : "⚽"} ${event.time}
          </div>
        `
        )
        .join("")}
    `;

    calendarGrid.appendChild(dayElement);
  }
}

function getCoachEventsForDate(date) {
  return coachEvents.filter(
    (event) => event.date.toDateString() === date.toDateString()
  );
}

function changeCoachMonth(direction) {
  coachCurrentDate.setMonth(coachCurrentDate.getMonth() + direction);
  renderCoachCalendar();
}

function goToCoachToday() {
  coachCurrentDate = new Date();
  renderCoachCalendar();
}

function openCoachEventModal(eventId, eventType) {
  const event = coachEvents.find((e) => e.id === eventId);
  if (!event) return;

  let actions = "";
  if (event.status === "scheduled") {
    if (eventType === "match") {
      actions = `
        <button class="btn btn-primary" onclick="openLineupBuilder('${event.id}')">
          Сформировать состав
        </button>
        <button class="btn btn-warning" onclick="completeEvent('${event.id}', 'match')">
          Завершить матч
        </button>
      `;
    } else {
      actions = `
        <button class="btn btn-warning" onclick="completeEvent('${event.id}', 'training')">
          Завершить тренировку
        </button>
      `;
    }
  } else {
    if (eventType === "match") {
      actions = `
        <button class="btn btn-success" onclick="openRatingModal('${event.id}', 'match')">
          Оценить игроков
        </button>
        <button class="btn btn-secondary" onclick="viewMatchLineup('${event.id}')">
          Посмотреть состав
        </button>
      `;
    } else {
      actions = `
        <button class="btn btn-success" onclick="openRatingModal('${event.id}', 'training')">
          Оценить игроков
        </button>
      `;
    }
  }

  const modalHTML = `
    <div id="coachEventModal" class="modal" style="display: block;">
      <div class="modal-content">
        <div class="modal-header">
          <h3>${event.title}</h3>
          <button class="close-modal" onclick="closeCoachEventModal()">×</button>
        </div>
        <div class="event-details">
          <p><strong>Дата и время:</strong> ${event.date.toLocaleDateString(
            "ru-RU"
          )} ${event.time}</p>
          <p><strong>Место:</strong> ${event.location}</p>
          <p><strong>Описание:</strong> ${event.description}</p>
          <p><strong>Статус:</strong> ${
            event.status === "scheduled" ? "Запланировано" : "Завершено"
          }</p>
        </div>
        <div class="event-actions">
          ${actions}
          <button class="btn btn-danger" onclick="deleteCoachEvent('${
            event.id
          }', '${eventType}')">
            Удалить
          </button>
        </div>
      </div>
    </div>
  `;

  // Удаляем существующее модальное окно если есть
  const existingModal = document.getElementById("coachEventModal");
  if (existingModal) {
    existingModal.remove();
  }

  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function closeCoachEventModal() {
  const modal = document.getElementById("coachEventModal");
  if (modal) {
    modal.remove();
  }
}

function deleteCoachEvent(eventId, eventType) {
  if (!confirm(`Вы уверены, что хотите удалить это событие?`)) {
    return;
  }

  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  if (eventType === "match") {
    eventsData.matches = eventsData.matches.filter(
      (match) => match.id !== eventId
    );
  } else {
    eventsData.trainings = eventsData.trainings.filter(
      (training) => training.id !== eventId
    );
  }

  localStorage.setItem("teamEvents", JSON.stringify(eventsData));
  showNotification("Событие удалено", "success");
  closeCoachEventModal();
  loadCoachEvents();
  renderCoachCalendar();
  loadMatchesList();
}
// Система отчетности
function initReportsTab() {
  loadReportTemplates();
  setupReportFilters();
}

function loadReportTemplates() {
  const templatesContainer = document.getElementById("reportTemplates");
  if (!templatesContainer) return;

  templatesContainer.innerHTML = `
    <div class="report-templates-grid">
      <div class="report-template-card" onclick="generateReport('player-progress')">
        <div class="template-icon">📊</div>
        <h4>Отчет по прогрессу игроков</h4>
        <p>Анализ прогресса всех игроков команды за выбранный период</p>
        <div class="template-features">
          <span>Средние оценки</span>
          <span>Динамика прогресса</span>
          <span>Сравнительный анализ</span>
        </div>
      </div>

      <div class="report-template-card" onclick="generateReport('attendance')">
        <div class="template-icon">📅</div>
        <h4>Отчет по посещаемости</h4>
        <p>Статистика посещения тренировок и матчей</p>
        <div class="template-features">
          <span>Процент посещаемости</span>
          <span>Рейтинг игроков</span>
          <span>Графики посещений</span>
        </div>
      </div>

      <div class="report-template-card" onclick="generateReport('match-results')">
        <div class="template-icon">⚽</div>
        <h4>Отчет по результатам матчей</h4>
        <p>Статистика выступлений команды в матчах</p>
        <div class="template-features">
          <span>Результаты матчей</span>
          <span>Статистика игроков</span>
          <span>Анализ эффективности</span>
        </div>
      </div>

      <div class="report-template-card" onclick="generateReport('training-effectiveness')">
        <div class="template-icon">🏃</div>
        <h4>Эффективность тренировок</h4>
        <p>Анализ результативности тренировочного процесса</p>
        <div class="template-features">
          <span>Прогресс по навыкам</span>
          <span>Эффективность упражнений</span>
          <span>Рекомендации</span>
        </div>
      </div>

      <div class="report-template-card" onclick="generateReport('team-overview')">
        <div class="template-icon">👥</div>
        <h4>Общий отчет по команде</h4>
        <p>Комплексный анализ состояния команды</p>
        <div class="template-features">
          <span>Общая статистика</span>
          <span>Сильные/слабые стороны</span>
          <span>Рекомендации</span>
        </div>
      </div>

      <div class="report-template-card" onclick="generateReport('individual-player')">
        <div class="template-icon">👤</div>
        <h4>Индивидуальный отчет игрока</h4>
        <p>Детальный анализ прогресса конкретного игрока</p>
        <div class="template-features">
          <span>Личная статистика</span>
          <span>Сравнение с командой</span>
          <span>Рекомендации</span>
        </div>
      </div>
    </div>
  `;
}

function setupReportFilters() {
  const periodSelect = document.getElementById("reportPeriod");
  const playerSelect = document.getElementById("reportPlayer");

  if (periodSelect) {
    periodSelect.innerHTML = `
      <option value="week">За неделю</option>
      <option value="month" selected>За месяц</option>
      <option value="quarter">За квартал</option>
      <option value="year">За год</option>
      <option value="all">За все время</option>
      <option value="custom">Произвольный период</option>
    `;
  }

  if (playerSelect) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const teamPlayers = users.filter(
      (u) =>
        u.role === "player" &&
        u.team === currentUser.team &&
        u.status === "active"
    );

    playerSelect.innerHTML =
      '<option value="all">Все игроки</option>' +
      teamPlayers
        .map((player) => `<option value="${player.id}">${player.name}</option>`)
        .join("");
  }
}

function generateReport(reportType) {
  const period = document.getElementById("reportPeriod")?.value || "month";
  const playerId = document.getElementById("reportPlayer")?.value || "all";
  const format = document.getElementById("reportFormat")?.value || "pdf";

  showNotification(
    `Генерация отчета "${getReportTypeName(reportType)}"...`,
    "info"
  );

  // Имитация генерации отчета
  setTimeout(() => {
    const reportData = createReportData(reportType, period, playerId);
    const reportContent = generateReportContent(reportData, reportType);

    if (format === "pdf") {
      downloadPDFReport(reportContent, reportData.title);
    } else {
      downloadHTMLReport(reportContent, reportData.title);
    }
  }, 2000);
}

function createReportData(reportType, period, playerId) {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const teamPlayers = users.filter(
    (u) =>
      u.role === "player" &&
      u.team === currentUser.team &&
      u.status === "active"
  );

  const selectedPlayer =
    playerId !== "all" ? teamPlayers.find((p) => p.id === playerId) : null;

  const baseData = {
    title: getReportTypeName(reportType),
    period: period,
    generated: new Date().toLocaleDateString("ru-RU"),
    team: getTeamName(currentUser.team),
    coach: currentUser.name,
    totalPlayers: teamPlayers.length,
  };

  switch (reportType) {
    case "player-progress":
      return {
        ...baseData,
        players: teamPlayers.map((player) => {
          const stats = playerStats[player.id] || {};
          return {
            name: player.name,
            position: getPositionName(player.position),
            technical: calculateAverage(stats.technical || []),
            physical: calculateAverage(stats.physical || []),
            tactical: calculateAverage(stats.tactical || []),
            attitude: calculateAverage(stats.attitude || []),
            overall: calculateAverage(stats.average || []),
            progress: calculateProgress(stats.average || []),
          };
        }),
      };

    case "attendance":
      return {
        ...baseData,
        attendance: teamPlayers.map((player) => ({
          name: player.name,
          totalEvents: 24,
          attended: 22,
          percentage: 92,
          lastMonth: 95,
          trend: "up",
        })),
      };

    case "match-results":
      return {
        ...baseData,
        matches: eventsData.matches
          .filter((match) => match.team === currentUser.team)
          .map((match) => ({
            date: new Date(match.date).toLocaleDateString("ru-RU"),
            opponent: match.awayTeam,
            result: "2:1",
            type: getMatchTypeName(match.type),
            location: match.location,
          })),
      };

    case "training-effectiveness":
      return {
        ...baseData,
        trainings: eventsData.trainings
          .filter((training) => training.team === currentUser.team)
          .map((training) => ({
            date: new Date(training.date).toLocaleDateString("ru-RU"),
            focus: getTrainingFocusName(training.focus),
            objectives: training.objectives,
            effectiveness: Math.floor(Math.random() * 30) + 70, // 70-100%
          })),
        skillsProgress: {
          technical: "+15%",
          physical: "+8%",
          tactical: "+12%",
          teamwork: "+20%",
        },
      };

    case "team-overview":
      return {
        ...baseData,
        avgAge: calculateTeamAverageAge(teamPlayers),
        positions: calculatePositionDistribution(teamPlayers),
        performance: {
          matches: { played: 12, wins: 8, draws: 2, losses: 2 },
          goals: { scored: 28, conceded: 12 },
          discipline: { yellow: 15, red: 1 },
        },
      };

    case "individual-player":
      if (!selectedPlayer) return baseData;

      const stats = playerStats[selectedPlayer.id] || {};
      return {
        ...baseData,
        player: {
          name: selectedPlayer.name,
          position: getPositionName(selectedPlayer.position),
          age: calculateAge(selectedPlayer.birthDate),
          number: selectedPlayer.number || "Не назначен",
        },
        ratings: {
          technical: calculateAverage(stats.technical || []),
          physical: calculateAverage(stats.physical || []),
          tactical: calculateAverage(stats.tactical || []),
          attitude: calculateAverage(stats.attitude || []),
          overall: calculateAverage(stats.average || []),
        },
        strengths: ["Техника", "Работоспособность", "Тактическое понимание"],
        improvements: ["Физическая форма", "Игра головой"],
        recommendations: [
          "Увеличить объем силовых тренировок",
          "Работать над игрой в воздухе",
          "Развивать скоростные качества",
        ],
      };

    default:
      return baseData;
  }
}

function generateReportContent(reportData, reportType) {
  let content = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${reportData.title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; border-bottom: 2px solid #2196F3; padding-bottom: 20px; margin-bottom: 30px; }
        .header h1 { color: #2196F3; margin: 0; }
        .header .subtitle { color: #666; font-size: 16px; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #2196F3; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #f5f5f5; font-weight: bold; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
        .stat-card { background: #f8f9fa; padding: 15px; border-radius: 8px; text-align: center; }
        .stat-value { font-size: 24px; font-weight: bold; color: #2196F3; }
        .progress-bar { background: #e0e0e0; border-radius: 10px; height: 10px; margin: 5px 0; }
        .progress-fill { background: #4CAF50; height: 100%; border-radius: 10px; }
        .recommendation { background: #e3f2fd; padding: 10px; margin: 5px 0; border-radius: 5px; border-left: 4px solid #2196F3; }
        .footer { margin-top: 50px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${reportData.title}</h1>
        <div class="subtitle">
          Команда: ${reportData.team} | Тренер: ${
    reportData.coach
  } | Период: ${getPeriodName(reportData.period)}
        </div>
        <div class="subtitle">Сгенерировано: ${reportData.generated}</div>
      </div>
  `;

  switch (reportType) {
    case "player-progress":
      content += generatePlayerProgressReport(reportData);
      break;
    case "attendance":
      content += generateAttendanceReport(reportData);
      break;
    case "match-results":
      content += generateMatchResultsReport(reportData);
      break;
    case "training-effectiveness":
      content += generateTrainingEffectivenessReport(reportData);
      break;
    case "team-overview":
      content += generateTeamOverviewReport(reportData);
      break;
    case "individual-player":
      content += generateIndividualPlayerReport(reportData);
      break;
  }

  content += `
      <div class="footer">
        Отчет сгенерирован системой ChampionsPath<br>
        ${new Date().getFullYear()} © Все права защищены
      </div>
    </body>
    </html>
  `;

  return content;
}

function generatePlayerProgressReport(data) {
  return `
    <div class="section">
      <h2>Прогресс игроков команды</h2>
      <table>
        <thead>
          <tr>
            <th>Игрок</th>
            <th>Позиция</th>
            <th>Техника</th>
            <th>Физика</th>
            <th>Тактика</th>
            <th>Отношение</th>
            <th>Общий балл</th>
            <th>Динамика</th>
          </tr>
        </thead>
        <tbody>
          ${data.players
            .map(
              (player) => `
            <tr>
              <td>${player.name}</td>
              <td>${player.position}</td>
              <td>${player.technical}/10</td>
              <td>${player.physical}/10</td>
              <td>${player.tactical}/10</td>
              <td>${player.attitude}/10</td>
              <td><strong>${player.overall}/10</strong></td>
              <td>${player.progress}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function generateAttendanceReport(data) {
  return `
    <div class="section">
      <h2>Статистика посещаемости</h2>
      <table>
        <thead>
          <tr>
            <th>Игрок</th>
            <th>Посещено</th>
            <th>Всего событий</th>
            <th>Процент</th>
            <th>Динамика</th>
          </tr>
        </thead>
        <tbody>
          ${data.attendance
            .map(
              (att) => `
            <tr>
              <td>${att.name}</td>
              <td>${att.attended}</td>
              <td>${att.totalEvents}</td>
              <td><strong>${att.percentage}%</strong></td>
              <td>${att.trend === "up" ? "📈" : "📉"} ${att.lastMonth}%</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function generateMatchResultsReport(data) {
  return `
    <div class="section">
      <h2>Результаты матчей</h2>
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Соперник</th>
            <th>Результат</th>
            <th>Тип матча</th>
            <th>Место</th>
          </tr>
        </thead>
        <tbody>
          ${data.matches
            .map(
              (match) => `
            <tr>
              <td>${match.date}</td>
              <td>${match.opponent}</td>
              <td><strong>${match.result}</strong></td>
              <td>${match.type}</td>
              <td>${match.location}</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function generateTrainingEffectivenessReport(data) {
  return `
    <div class="section">
      <h2>Эффективность тренировок</h2>
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Фокус тренировки</th>
            <th>Цели</th>
            <th>Эффективность</th>
          </tr>
        </thead>
        <tbody>
          ${data.trainings
            .map(
              (training) => `
            <tr>
              <td>${training.date}</td>
              <td>${training.focus}</td>
              <td>${training.objectives}</td>
              <td><strong>${training.effectiveness}%</strong></td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
      
      <h3>Прогресс навыков</h3>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Технические</div>
          <div class="stat-value">${data.skillsProgress.technical}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Физические</div>
          <div class="stat-value">${data.skillsProgress.physical}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Тактические</div>
          <div class="stat-value">${data.skillsProgress.tactical}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Командная игра</div>
          <div class="stat-value">${data.skillsProgress.teamwork}</div>
        </div>
      </div>
    </div>
  `;
}

function generateTeamOverviewReport(data) {
  return `
    <div class="section">
      <h2>Общая статистика команды</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Игроков в команде</div>
          <div class="stat-value">${data.totalPlayers}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Средний возраст</div>
          <div class="stat-value">${data.avgAge} лет</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Сыграно матчей</div>
          <div class="stat-value">${data.performance.matches.played}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Побед</div>
          <div class="stat-value">${data.performance.matches.wins}</div>
        </div>
      </div>
      
      <h3>Распределение по позициям</h3>
      <table>
        <thead>
          <tr>
            <th>Позиция</th>
            <th>Количество</th>
            <th>Процент</th>
          </tr>
        </thead>
        <tbody>
          ${Object.entries(data.positions)
            .map(
              ([position, count]) => `
            <tr>
              <td>${getPositionName(position)}</td>
              <td>${count}</td>
              <td>${Math.round((count / data.totalPlayers) * 100)}%</td>
            </tr>
          `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function generateIndividualPlayerReport(data) {
  return `
    <div class="section">
      <h2>Информация об игроке</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Имя</div>
          <div class="stat-value">${data.player.name}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Позиция</div>
          <div class="stat-value">${data.player.position}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Возраст</div>
          <div class="stat-value">${data.player.age}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Номер</div>
          <div class="stat-value">${data.player.number}</div>
        </div>
      </div>
      
      <h3>Оценки навыков</h3>
      <table>
        <thead>
          <tr>
            <th>Навык</th>
            <th>Оценка</th>
            <th>Прогресс</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Технические</td>
            <td>${data.ratings.technical}/10</td>
            <td><div class="progress-bar"><div class="progress-fill" style="width: ${
              data.ratings.technical * 10
            }%"></div></div></td>
          </tr>
          <tr>
            <td>Физические</td>
            <td>${data.ratings.physical}/10</td>
            <td><div class="progress-bar"><div class="progress-fill" style="width: ${
              data.ratings.physical * 10
            }%"></div></div></td>
          </tr>
          <tr>
            <td>Тактические</td>
            <td>${data.ratings.tactical}/10</td>
            <td><div class="progress-bar"><div class="progress-fill" style="width: ${
              data.ratings.tactical * 10
            }%"></div></div></td>
          </tr>
          <tr>
            <td>Отношение</td>
            <td>${data.ratings.attitude}/10</td>
            <td><div class="progress-bar"><div class="progress-fill" style="width: ${
              data.ratings.attitude * 10
            }%"></div></div></td>
          </tr>
          <tr>
            <td><strong>Общий балл</strong></td>
            <td><strong>${data.ratings.overall}/10</strong></td>
            <td><div class="progress-bar"><div class="progress-fill" style="width: ${
              data.ratings.overall * 10
            }%"></div></div></td>
          </tr>
        </tbody>
      </table>
      
      <h3>Сильные стороны</h3>
      <ul>
        ${data.strengths.map((strength) => `<li>${strength}</li>`).join("")}
      </ul>
      
      <h3>Зоны для улучшения</h3>
      <ul>
        ${data.improvements
          .map((improvement) => `<li>${improvement}</li>`)
          .join("")}
      </ul>
      
      <h3>Рекомендации</h3>
      ${data.recommendations
        .map(
          (rec) => `
        <div class="recommendation">${rec}</div>
      `
        )
        .join("")}
    </div>
  `;
}

function downloadPDFReport(content, title) {
  // В реальном приложении здесь был бы вызов сервера для генерации PDF
  // Для демонстрации создаем HTML файл
  downloadHTMLReport(content, title);
}

function downloadHTMLReport(content, title) {
  const blob = new Blob([content], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title}_${new Date().toISOString().split("T")[0]}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showNotification(`Отчет "${title}" успешно скачан!`, "success");
}

// Вспомогательные функции
function getReportTypeName(type) {
  const types = {
    "player-progress": "Отчет по прогрессу игроков",
    attendance: "Отчет по посещаемости",
    "match-results": "Отчет по результатам матчей",
    "training-effectiveness": "Эффективность тренировок",
    "team-overview": "Общий отчет по команде",
    "individual-player": "Индивидуальный отчет игрока",
  };
  return types[type] || type;
}

function getPeriodName(period) {
  const periods = {
    week: "Неделя",
    month: "Месяц",
    quarter: "Квартал",
    year: "Год",
    all: "Все время",
    custom: "Произвольный период",
  };
  return periods[period] || period;
}

function calculateProgress(ratings) {
  if (ratings.length < 2) return "Нет данных";
  const first = ratings[0];
  const last = ratings[ratings.length - 1];
  const diff = last - first;
  return diff > 0 ? `+${diff.toFixed(1)}` : `${diff.toFixed(1)}`;
}

function calculateTeamAverageAge(players) {
  if (players.length === 0) return 0;
  const totalAge = players.reduce(
    (sum, player) => sum + calculateAge(player.birthDate),
    0
  );
  return Math.round(totalAge / players.length);
}

function calculatePositionDistribution(players) {
  const distribution = {};
  players.forEach((player) => {
    distribution[player.position] = (distribution[player.position] || 0) + 1;
  });
  return distribution;
}
// Добавьте в конец coach.js
// document.addEventListener("DOMContentLoaded", function () {
//   // Обработчик для сохранения заметок тренера
//   const saveNotesBtn = document.querySelector(".player-notes .btn-small");
//   if (saveNotesBtn) {
//     saveNotesBtn.addEventListener("click", function () {
//       const notes = document.getElementById("coachNotes").value;
//       const playerSelect = document.getElementById("playerSelect");
//       const playerId = playerSelect.value;

//       if (!playerId) {
//         showNotification("Сначала выберите игрока", "error");
//         return;
//       }

//       if (!notes.trim()) {
//         showNotification("Введите заметки", "error");
//         return;
//       }

//       // Сохраняем заметки в статистике игрока
//       const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
//       if (!playerStats[playerId]) {
//         playerStats[playerId] = {};
//       }
//       playerStats[playerId].coachNotes = notes;
//       localStorage.setItem("playerStats", JSON.stringify(playerStats));

//       showNotification("Заметки сохранены", "success");
//     });
//   }
// });
// Добавьте эту функцию в coach.js
// Обновите функцию сохранения заметок тренера
// В coach.js - функция сохранения заметок
function saveCoachNotes() {
  const playerSelect = document.getElementById("playerSelect");
  const coachNotes = document.getElementById("coachNotes");

  if (!playerSelect || !coachNotes) {
    console.error("Elements not found");
    return;
  }

  const playerId = playerSelect.value;
  const notes = coachNotes.value.trim();

  console.log("Saving notes for player:", playerId, "Notes:", notes);

  if (!playerId) {
    showNotification("Сначала выберите игрока", "error");
    return;
  }

  if (!notes) {
    showNotification("Введите заметки для игрока", "error");
    return;
  }

  // Сохраняем заметки в отдельном хранилище
  const coachNotesData = JSON.parse(localStorage.getItem("coachNotes")) || [];

  // Добавляем новую заметку
  coachNotesData.push({
    playerId: playerId,
    content: notes,
    date: new Date().toISOString(),
    type: "feedback",
    category: "general",
  });

  localStorage.setItem("coachNotes", JSON.stringify(coachNotesData));

  // Проверяем сохранение
  console.log(
    "Saved coach notes:",
    JSON.parse(localStorage.getItem("coachNotes"))
  );

  showNotification("Заметки сохранены", "success");
}
// Обновите функцию загрузки игроков для заметок

document.addEventListener("DOMContentLoaded", function () {
  if (window.location.pathname.includes("coach-dashboard.html")) {
    loadCoachDashboard();

    // Обработчик для сохранения заметок тренера
    const saveNotesBtn = document.querySelector(".player-notes .btn-small");
    if (saveNotesBtn) {
      saveNotesBtn.addEventListener("click", saveCoachNotes);
    }
  }
});
