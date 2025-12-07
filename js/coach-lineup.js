// Формирование состава
let currentMatch = null;
let currentFormation = "4-4-2";
let selectedPlayers = {};
let availablePlayers = [];

const formationPositions = {
  "4-4-2": ["GK", "RB", "CB", "CB", "LB", "RM", "CM", "CM", "LM", "ST", "ST"],
  "4-3-3": ["GK", "RB", "CB", "CB", "LB", "CM", "CM", "CM", "RW", "ST", "LW"],
  "4-2-3-1": [
    "GK",
    "RB",
    "CB",
    "CB",
    "LB",
    "CDM",
    "CDM",
    "CAM",
    "RW",
    "ST",
    "LW",
  ],
  "3-5-2": [
    "GK",
    "CB",
    "CB",
    "CB",
    "RWB",
    "LWB",
    "CM",
    "CM",
    "CAM",
    "ST",
    "ST",
  ],
  "4-1-4-1": [
    "GK",
    "RB",
    "CB",
    "CB",
    "LB",
    "CDM",
    "RM",
    "CM",
    "CM",
    "LM",
    "ST",
  ],
};

const positionNames = {
  GK: "Вратарь",
  RB: "Правый защитник",
  CB: "Центральный защитник",
  LB: "Левый защитник",
  RWB: "Правый крайний защитник",
  LWB: "Левый крайний защитник",
  CDM: "Опорный полузащитник",
  CM: "Центральный полузащитник",
  CAM: "Атакующий полузащитник",
  RM: "Правый полузащитник",
  LM: "Левый полузащитник",
  RW: "Правый нападающий",
  LW: "Левый нападающий",
  ST: "Центральный нападающий",
};
// Структура данных для тренировок и матчей
function initializeEventsData() {
  let events = JSON.parse(localStorage.getItem("teamEvents")) || {};
  let playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};

  if (Object.keys(events).length === 0) {
    events = {
      matches: [],
      trainings: [],
    };
    localStorage.setItem("teamEvents", JSON.stringify(events));
  }

  if (Object.keys(playerStats).length === 0) {
    playerStats = {};
    localStorage.setItem("playerStats", JSON.stringify(playerStats));
  }

  return { events, playerStats };
}
function openLineupBuilder(matchId) {
  const matches = JSON.parse(localStorage.getItem("matches")) || [];
  currentMatch = matches.find((m) => m.id === matchId);

  if (!currentMatch) return;

  loadAvailablePlayers();
  renderFormationField();
  renderPositionSelectors();

  document.getElementById("formationModal").style.display = "block";
}

function loadAvailablePlayers() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];

  availablePlayers = users.filter(
    (user) =>
      user.role === "player" &&
      user.team === currentUser.team &&
      user.status === "active"
  );
}

function changeFormation() {
  currentFormation = document.getElementById("formationSelect").value;
  selectedPlayers = {}; // Сбрасываем выбранных игроков
  renderFormationField();
  renderPositionSelectors();
}

function renderFormationField() {
  const field = document.getElementById("formationField");
  const positions = formationPositions[currentFormation];

  field.innerHTML = "";

  // Координаты для позиций в зависимости от схемы
  const coordinates = getFormationCoordinates(currentFormation);

  positions.forEach((position, index) => {
    const playerElement = document.createElement("div");
    playerElement.className = "player-position";
    playerElement.style.left = `${coordinates[index].x}%`;
    playerElement.style.top = `${coordinates[index].y}%`;
    playerElement.innerHTML = `
            <div>${position}</div>
            ${
              selectedPlayers[position]
                ? `<small>${selectedPlayers[position].name}</small>`
                : ""
            }
        `;
    playerElement.onclick = () => selectPosition(position);
    field.appendChild(playerElement);
  });
}

function getFormationCoordinates(formation) {
  // Простые координаты для демонстрации
  const baseCoordinates = {
    "4-4-2": [
      { x: 50, y: 90 }, // GK
      { x: 85, y: 70 }, // RB
      { x: 65, y: 70 }, // CB
      { x: 35, y: 70 }, // CB
      { x: 15, y: 70 }, // LB
      { x: 85, y: 50 }, // RM
      { x: 65, y: 50 }, // CM
      { x: 35, y: 50 }, // CM
      { x: 15, y: 50 }, // LM
      { x: 65, y: 25 }, // ST
      { x: 35, y: 25 }, // ST
    ],
    "4-3-3": [
      { x: 50, y: 90 }, // GK
      { x: 85, y: 70 }, // RB
      { x: 65, y: 70 }, // CB
      { x: 35, y: 70 }, // CB
      { x: 15, y: 70 }, // LB
      { x: 65, y: 50 }, // CM
      { x: 50, y: 50 }, // CM
      { x: 35, y: 50 }, // CM
      { x: 85, y: 25 }, // RW
      { x: 50, y: 25 }, // ST
      { x: 15, y: 25 }, // LW
    ],
  };

  return baseCoordinates[formation] || baseCoordinates["4-4-2"];
}

function renderPositionSelectors() {
  const container = document.getElementById("positionSelectors");
  const positions = formationPositions[currentFormation];

  container.innerHTML = positions
    .map(
      (position) => `
        <div class="position-selector">
            <label>${positionNames[position] || position}:</label>
            <div class="available-players">
                <div class="player-option ${
                  !selectedPlayers[position] ? "selected" : ""
                }" 
                     onclick="selectPlayerForPosition('${position}', null)">
                    Не выбран
                </div>
                ${availablePlayers
                  .filter(
                    (player) =>
                      getPlayerPosition(player) === position ||
                      (position === "CB" &&
                        getPlayerPosition(player) === "defender") ||
                      (position === "CM" &&
                        getPlayerPosition(player) === "midfielder") ||
                      (position === "ST" &&
                        getPlayerPosition(player) === "forward")
                  )
                  .map(
                    (player) => `
                        <div class="player-option ${
                          selectedPlayers[position]?.id === player.id
                            ? "selected"
                            : ""
                        }" 
                             onclick="selectPlayerForPosition('${position}', ${JSON.stringify(
                      player
                    ).replace(/"/g, "&quot;")})">
                            ${player.name} (#${player.number || "?"})
                        </div>
                    `
                  )
                  .join("")}
            </div>
        </div>
    `
    )
    .join("");
}

function selectPosition(position) {
  // Можно добавить подсветку выбранной позиции
  console.log("Selected position:", position);
}

function selectPlayerForPosition(position, player) {
  if (player) {
    selectedPlayers[position] = player;
  } else {
    delete selectedPlayers[position];
  }
  renderFormationField();
  renderPositionSelectors();
}

function getPlayerPosition(player) {
  // Преобразуем позицию игрока в стандартный формат
  const pos = player.position?.toLowerCase();
  if (pos?.includes("goalkeeper")) return "GK";
  if (pos?.includes("defender")) return "CB";
  if (pos?.includes("midfielder")) return "CM";
  if (pos?.includes("forward")) return "ST";
  return player.position;
}

function saveLineup() {
  if (!currentMatch) return;

  const lineup = {
    formation: currentFormation,
    players: Object.entries(selectedPlayers).map(([position, player]) => ({
      position: position,
      name: player.name,
      number: player.number || Math.floor(Math.random() * 99) + 1,
    })),
  };

  // Сохраняем состав в teamEvents
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const matchIndex = eventsData.matches.findIndex(
    (m) => m.id === currentMatch.id
  );

  if (matchIndex !== -1) {
    eventsData.matches[matchIndex].lineup = lineup;
    localStorage.setItem("teamEvents", JSON.stringify(eventsData));
  }

  showNotification("Состав успешно сохранен!", "success");
  closeFormationModal();
  loadMatchesList();
}
function closeFormationModal() {
  document.getElementById("formationModal").style.display = "none";
  currentMatch = null;
  selectedPlayers = {};
}

// Загрузка списка матчей
// Загрузка списка матчей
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

  //   if (matches.length === 0) {
  //     container.innerHTML = `
  //             <div class="no-matches">
  //                 <p>📅 Матчей пока нет</p>
  //                 <p>Нажмите "Добавить матч" чтобы создать первый матч</p>
  //             </div>
  //         `;
  //     return;
  //   }

  container.innerHTML = matches
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((match) => {
      const matchDate = new Date(match.date);
      const isUpcoming = matchDate > new Date();
      const isToday = matchDate.toDateString() === new Date().toDateString();

      return `
                <div class="match-card ${
                  isUpcoming ? "upcoming" : "completed"
                } ${isToday ? "today" : ""}">
                    <div class="match-header">
                        <div class="match-date">
                            ${matchDate.toLocaleDateString("ru-RU")} ${
        match.time
      }
                            ${
                              isToday
                                ? '<span class="today-badge">Сегодня</span>'
                                : ""
                            }
                        </div>
                        <div class="match-type">${getMatchTypeName(
                          match.type
                        )}</div>
                    </div>
                    <div class="match-teams">
                        <span class="team-home">${match.homeTeam}</span>
                        <span class="vs">vs</span>
                        <span class="team-away">${match.awayTeam}</span>
                    </div>
                    <div class="match-location">📍 ${match.location}</div>
                    ${
                      match.notes
                        ? `<div class="match-notes">${match.notes}</div>`
                        : ""
                    }
                    <div class="match-actions">
                        ${
                          isUpcoming
                            ? `<button class="btn btn-small btn-primary" onclick="openLineupBuilder('${
                                match.id
                              }')">
                                ${
                                  match.lineup
                                    ? "Изменить состав"
                                    : "Сформировать состав"
                                }
                            </button>`
                            : `<div class="match-completed-actions">
                                <button class="btn btn-small btn-secondary" onclick="viewMatchLineup('${
                                  match.id
                                }')">
                                    ${
                                      match.lineup
                                        ? "Посмотреть состав"
                                        : "Состав не сформирован"
                                    }
                                </button>
                                ${
                                  match.status === "completed"
                                    ? `<button class="btn btn-small btn-success" onclick="openRatingModal('${match.id}', 'match')">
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

function viewMatchLineup(matchId) {
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const match = eventsData.matches.find((m) => m.id === matchId);

  if (!match || !match.lineup) {
    showNotification("Состав для этого матча еще не сформирован", "error");
    return;
  }

  const modalHTML = `
    <div id="lineupModal" class="modal" style="display: block;">
      <div class="modal-content" style="max-width: 700px;">
        <div class="modal-header">
          <h3>Состав на матч</h3>
          <span class="close-modal" onclick="closeModal('lineupModal')">×</span>
        </div>
        <div class="lineup-content">
          <div class="match-info">
            <h4>${match.homeTeam} vs ${match.awayTeam}</h4>
            <p><strong>Дата:</strong> ${new Date(match.date).toLocaleDateString(
              "ru-RU"
            )} ${match.time}</p>
            <p><strong>Схема:</strong> ${match.lineup.formation}</p>
            <p><strong>Место:</strong> ${match.location}</p>
          </div>
          
          <div class="lineup-display">
            <h4>Стартовый состав:</h4>
            <div class="lineup-players-grid">
              ${match.lineup.players
                .map(
                  (player, index) => `
                <div class="lineup-player-card ${
                  index < 11 ? "starting" : "substitute"
                }">
                  <div class="player-number">#${player.number}</div>
                  <div class="player-info">
                    <div class="player-name">${player.name}</div>
                  </div>
                </div>
              `
                )
                .join("")}
            </div>
          </div>
          
          <div class="modal-actions">
            <button class="btn btn-primary" onclick="closeModal('lineupModal')">Закрыть</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const existingModal = document.getElementById("lineupModal");
  if (existingModal) existingModal.remove();

  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

// Вспомогательные функции для мини-поля
function getMiniPlayerX(index) {
  const positions = [50, 15, 35, 65, 85, 15, 35, 65, 85, 35, 65];
  return positions[index] || 50;
}

function getMiniPlayerY(index) {
  const positions = [90, 70, 70, 70, 70, 50, 50, 50, 50, 25, 25];
  return positions[index] || 50;
}

// Инициализация
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("matchesList")) {
    loadMatchesList();
  }
});

// Функции для работы с матчами
function openMatchForm() {
  console.log("openMatchForm called"); // Для отладки

  // Устанавливаем сегодняшнюю дату как минимальную
  const today = new Date().toISOString().split("T")[0];
  document.getElementById("matchDate").min = today;
  document.getElementById("matchDate").value = today;

  // Устанавливаем текущего тренера и команду
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  if (currentUser) {
    document.getElementById("homeTeam").value = getTeamName(currentUser.team);
  }

  document.getElementById("matchFormModal").style.display = "block";
}

function closeMatchForm() {
  document.getElementById("matchFormModal").style.display = "none";
  // Очищаем форму
  document.getElementById("matchForm").reset();
}

function saveMatch() {
  const matchDate = document.getElementById("matchDate").value;
  const matchTime = document.getElementById("matchTime").value;
  const homeTeam = document.getElementById("homeTeam").value;
  const awayTeam = document.getElementById("awayTeam").value;
  const location = document.getElementById("matchLocation").value;
  const matchType = document.getElementById("matchType").value;
  const notes = document.getElementById("matchNotes").value;

  // Валидация
  if (!matchDate || !matchTime || !awayTeam || !location) {
    showNotification("Заполните все обязательные поля", "error");
    return;
  }

  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const teamId = currentUser.team;

  // Создаем объект матча
  const newMatch = {
    id: generateMatchId(),
    date: matchDate,
    time: matchTime,
    homeTeam: homeTeam,
    awayTeam: awayTeam,
    location: location,
    type: matchType,
    notes: notes,
    team: teamId,
    created: new Date().toISOString(),
    lineup: null,
    status: "scheduled",
    playerRatings: {},
  };

  // Сохраняем в teamEvents
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  eventsData.matches.push(newMatch);
  localStorage.setItem("teamEvents", JSON.stringify(eventsData));

  showNotification("Матч успешно добавлен!", "success");
  closeMatchForm();
  loadMatchesList();

  // Автоматически создаем событие для игроков
  createPlayerEvent(newMatch, "match");
}
// Создание события для игроков команды
function createPlayerEvent(event, type) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const teamPlayers = users.filter(
    (user) =>
      user.role === "player" &&
      user.team === event.team &&
      user.status === "active"
  );

  // Для каждого игрока создаем событие в его календаре
  teamPlayers.forEach((player) => {
    let playerEvents =
      JSON.parse(localStorage.getItem(`playerEvents_${player.id}`)) || [];

    const playerEvent = {
      id: event.id,
      date: new Date(event.date),
      time: event.time,
      type: type,
      title:
        type === "match"
          ? `Матч vs ${event.awayTeam}`
          : `Тренировка: ${getTrainingFocusName(event.focus)}`,
      location: event.location,
      description: type === "match" ? event.notes : event.objectives,
      team: event.team,
      originalEvent: event.id,
    };

    if (type === "match") {
      playerEvent.opponent = event.awayTeam;
    }

    // Проверяем, нет ли уже такого события
    const existingIndex = playerEvents.findIndex((e) => e.id === event.id);
    if (existingIndex === -1) {
      playerEvents.push(playerEvent);
      localStorage.setItem(
        `playerEvents_${player.id}`,
        JSON.stringify(playerEvents)
      );
    }
  });

  console.log(`Событие создано для ${teamPlayers.length} игроков`);
}
function generateMatchId() {
  return "match_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}

function showNotification(message, type = "info") {
  // Создаем уведомление
  const notification = document.createElement("div");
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
        padding: 15px 20px;
        border-radius: 5px;
        border: 1px solid ${
          type === "success"
            ? "#c3e6cb"
            : type === "error"
            ? "#f5c6cb"
            : "#bee5eb"
        };
        z-index: 10000;
        max-width: 300px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    if (notification.parentElement) {
      notification.remove();
    }
  }, 5000);
}

// Обновите функцию loadMatchesList для лучшего отображения
function loadMatchesList() {
  const matches = JSON.parse(localStorage.getItem("matches")) || [];
  const container = document.getElementById("matchesList");

  //   if (matches.length === 0) {
  //     container.innerHTML = `
  //             <div class="no-matches">
  //                 <p>Матчей пока нет</p>
  //                 <p>Нажмите "Добавить матч" чтобы создать первый матч</p>
  //             </div>
  //         `;
  //     return;
  //   }

  container.innerHTML = matches
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((match) => {
      const matchDate = new Date(match.date);
      const isUpcoming = matchDate > new Date();
      const isToday = matchDate.toDateString() === new Date().toDateString();

      return `
                <div class="match-card ${
                  isUpcoming ? "upcoming" : "completed"
                } ${isToday ? "today" : ""}">
                    <div class="match-header">
                        <div class="match-date">
                            ${matchDate.toLocaleDateString("ru-RU")} ${
        match.time
      }
                            ${
                              isToday
                                ? '<span class="today-badge">Сегодня</span>'
                                : ""
                            }
                        </div>
                        <div class="match-type">${getMatchTypeName(
                          match.type
                        )}</div>
                    </div>
                    <div class="match-teams">
                        <span class="team-home">${match.homeTeam}</span>
                        <span class="vs">vs</span>
                        <span class="team-away">${match.awayTeam}</span>
                    </div>
                    <div class="match-location">📍 ${match.location}</div>
                    ${
                      match.notes
                        ? `<div class="match-notes">${match.notes}</div>`
                        : ""
                    }
                    <div class="match-actions">
                    ${
                      isUpcoming
                        ? `<button class="btn btn-small btn-primary" onclick="openLineupBuilder('${
                            match.id
                          }')">
                            ${
                              match.lineup
                                ? "Изменить состав"
                                : "Сформировать состав"
                            }
                        </button>`
                        : `<div class="match-completed-actions">
                            <button class="btn btn-small btn-secondary" onclick="viewMatchLineup('${
                              match.id
                            }')">
                                ${
                                  match.lineup
                                    ? "Посмотреть состав"
                                    : "Состав не сформирован"
                                }
                            </button>
                            ${
                              match.status === "completed"
                                ? `<button class="btn btn-small btn-success" onclick="openRatingModal('${match.id}', 'match')">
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
function completeEvent(eventId, eventType) {
  if (
    !confirm(
      `Вы уверены, что хотите завершить это ${
        eventType === "match" ? "матч" : "тренировку"
      }?`
    )
  ) {
    return;
  }

  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  if (eventType === "match") {
    const matchIndex = eventsData.matches.findIndex((m) => m.id === eventId);
    if (matchIndex !== -1) {
      eventsData.matches[matchIndex].status = "completed";
      localStorage.setItem("teamEvents", JSON.stringify(eventsData));
      showNotification("Матч завершен!", "success");
      loadMatchesList(); // Обновляем список
    }
  } else {
    const trainingIndex = eventsData.trainings.findIndex(
      (t) => t.id === eventId
    );
    if (trainingIndex !== -1) {
      eventsData.trainings[trainingIndex].status = "completed";
      localStorage.setItem("teamEvents", JSON.stringify(eventsData));
      showNotification("Тренировка завершена!", "success");

      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      loadTrainingSchedule(currentUser.team);
    }
  }
}
function getMatchTypeName(type) {
  const types = {
    friendly: "Товарищеский",
    league: "Чемпионат",
    cup: "Кубок",
    tournament: "Турнир",
  };
  return types[type] || type;
}

function deleteMatch(matchId) {
  if (!confirm("Вы уверены, что хотите удалить этот матч?")) {
    return;
  }

  // Удаляем из teamEvents
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const updatedMatches = eventsData.matches.filter(
    (match) => match.id !== matchId
  );
  eventsData.matches = updatedMatches;
  localStorage.setItem("teamEvents", JSON.stringify(eventsData));

  showNotification("Матч удален", "success");
  loadMatchesList();
}

// Обновите функцию openLineupBuilder для работы с новым форматом ID
function openLineupBuilder(matchId) {
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  currentMatch = eventsData.matches.find((m) => m.id === matchId);

  if (!currentMatch) {
    showNotification("Матч не найден", "error");
    return;
  }

  loadAvailablePlayers();
  renderFormationField();
  renderPositionSelectors();

  // Загружаем существующий состав если есть
  if (currentMatch.lineup) {
    currentFormation = currentMatch.lineup.formation;
    document.getElementById("formationSelect").value = currentFormation;

    currentMatch.lineup.players.forEach((player) => {
      const user = availablePlayers.find((p) => p.name === player.name);
      if (user) {
        selectedPlayers[player.position] = user;
      }
    });

    renderFormationField();
    renderPositionSelectors();
  }

  document.getElementById("formationModal").style.display = "block";
}

// Добавьте обработчик закрытия модальных окон по клику вне их
document.addEventListener("DOMContentLoaded", function () {
  // Закрытие модальных окон при клике вне их
  window.onclick = function (event) {
    const matchFormModal = document.getElementById("matchFormModal");
    const formationModal = document.getElementById("formationModal");

    if (event.target === matchFormModal) {
      closeMatchForm();
    }
    if (event.target === formationModal) {
      closeFormationModal();
    }
  };

  // Загружаем список матчей при загрузке страницы
  if (document.getElementById("matchesList")) {
    loadMatchesList();
  }
});
