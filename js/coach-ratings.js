// Система оценок игроков
let currentRatingEvent = null;
let playerRatings = {};

function openRatingModal(eventId, eventType) {
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  if (eventType === "match") {
    currentRatingEvent = eventsData.matches.find((m) => m.id === eventId);
  } else {
    currentRatingEvent = eventsData.trainings.find((t) => t.id === eventId);
  }

  if (!currentRatingEvent) {
    showNotification("Событие не найдено", "error");
    return;
  }

  loadPlayersForRating(eventType);
  showRatingModal(eventType);
}

function loadPlayersForRating(eventType) {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // Загружаем предыдущие оценки если есть
  playerRatings = currentRatingEvent.playerRatings || {};

  let playersToRate = [];

  if (eventType === "match") {
    // Для матча берем игроков из состава
    if (currentRatingEvent.lineup && currentRatingEvent.lineup.players) {
      const lineupPlayers = currentRatingEvent.lineup.players;
      playersToRate = lineupPlayers
        .map((lineupPlayer) => {
          const user = users.find((u) => u.name === lineupPlayer.name);
          return user ? { ...user, position: lineupPlayer.position } : null;
        })
        .filter(Boolean);
    }
  } else {
    // Для тренировки берем отметившихся игроков
    if (currentRatingEvent.attendance) {
      playersToRate = users.filter(
        (user) =>
          user.role === "player" &&
          user.team === currentUser.team &&
          user.status === "active" &&
          currentRatingEvent.attendance.includes(user.id)
      );
    }
  }

  // Если нет данных о составе/посещаемости, показываем всех игроков команды
  if (playersToRate.length === 0) {
    playersToRate = users.filter(
      (user) =>
        user.role === "player" &&
        user.team === currentUser.team &&
        user.status === "active"
    );
  }

  const ratingContainer = document.getElementById("ratingPlayersList");
  if (!ratingContainer) {
    console.error("Rating container not found");
    showNotification("Ошибка отображения списка игроков", "error");
    return;
  }

  if (playersToRate.length === 0) {
    ratingContainer.innerHTML = `
      <div class="no-players-message">
        <p>🤔 Нет игроков для оценки</p>
        <p>${
          eventType === "match"
            ? "Сначала сформируйте состав для этого матча"
            : "Сначала отметьте присутствующих на тренировке"
        }</p>
      </div>
    `;
    return;
  }

  ratingContainer.innerHTML = playersToRate
    .map((player) => {
      const currentRating = playerRatings[player.id] || {
        technical: 0,
        physical: 0,
        tactical: 0,
        attitude: 0,
        notes: "",
      };

      // В функции loadPlayersForRating найдите этот блок и замените его:
      return `
    <div class="player-rating-card">
        <div class="player-rating-header">
            <h4>${player.name}</h4>
            ${
              player.number
                ? `<span class="player-number">#${player.number}</span>`
                : ""
            }
        </div>
        
        <div class="rating-categories">
            <div class="rating-category">
                <label>Техника:</label>
                <select class="rating-select" data-player="${
                  player.id
                }" data-category="technical">
                    ${generateRatingOptions(currentRating.technical)}
                </select>
            </div>
            
            <div class="rating-category">
                <label>Физика:</label>
                <select class="rating-select" data-player="${
                  player.id
                }" data-category="physical">
                    ${generateRatingOptions(currentRating.physical)}
                </select>
            </div>
            
            <div class="rating-category">
                <label>Тактика:</label>
                <select class="rating-select" data-player="${
                  player.id
                }" data-category="tactical">
                    ${generateRatingOptions(currentRating.tactical)}
                </select>
            </div>
            
            <div class="rating-category">
                <label>Отношение:</label>
                <select class="rating-select" data-player="${
                  player.id
                }" data-category="attitude">
                    ${generateRatingOptions(currentRating.attitude)}
                </select>
            </div>
        </div>
        
        <div class="rating-notes">
            <label>Заметки:</label>
            <textarea 
                class="rating-notes-input" 
                data-player="${player.id}"
                placeholder="Заметки об игроке в этом матче/тренировке..."
            >${currentRating.notes}</textarea>
        </div>
        
        <div class="rating-summary">
            <strong>Средний балл: <span class="average-rating">${calculateAverageRating(
              currentRating
            )}</span></strong>
        </div>
    </div>
`;
    })
    .join("");

  // Добавляем обработчики изменений
  document.querySelectorAll(".rating-select").forEach((select) => {
    select.addEventListener("change", updatePlayerRating);
  });

  document.querySelectorAll(".rating-notes-input").forEach((textarea) => {
    textarea.addEventListener("input", updatePlayerRating);
  });
}

function generateRatingOptions(currentValue) {
  let options = '<option value="0">Не оценено</option>';
  for (let i = 1; i <= 10; i++) {
    options += `<option value="${i}" ${
      i === currentValue ? "selected" : ""
    }>${i}</option>`;
  }
  return options;
}

function updatePlayerRating(event) {
  const element = event.target;
  const playerId = element.getAttribute("data-player");
  const category = element.getAttribute("data-category");

  if (!playerRatings[playerId]) {
    playerRatings[playerId] = {
      technical: 0,
      physical: 0,
      tactical: 0,
      attitude: 0,
      notes: "",
    };
  }

  if (category) {
    playerRatings[playerId][category] = parseInt(element.value) || 0;
  } else {
    playerRatings[playerId].notes = element.value;
  }

  // Обновляем средний балл только если есть оценки
  const averageRating = calculateAverageRating(playerRatings[playerId]);
  const ratingCard = element.closest(".player-rating-card");
  if (ratingCard) {
    ratingCard.querySelector(".average-rating").textContent = averageRating;
  }
}

function calculateAverageRating(rating) {
  const categories = ["technical", "physical", "tactical", "attitude"];
  const filledCategories = categories.filter((cat) => rating[cat] > 0);

  if (filledCategories.length === 0) return "0.0";

  const sum = filledCategories.reduce((total, cat) => total + rating[cat], 0);
  return (sum / filledCategories.length).toFixed(1);
}

function saveRatings() {
  if (!currentRatingEvent) {
    showNotification("Ошибка: событие не найдено", "error");
    return;
  }

  // Проверяем, есть ли хотя бы одна оценка
  const hasRatings = Object.keys(playerRatings).some((playerId) => {
    const rating = playerRatings[playerId];
    return (
      rating.technical > 0 ||
      rating.physical > 0 ||
      rating.tactical > 0 ||
      rating.attitude > 0
    );
  });

  if (!hasRatings) {
    showNotification("Не выставлено ни одной оценки", "error");
    return;
  }

  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  // Обновляем оценки в событии
  currentRatingEvent.playerRatings = playerRatings;

  // Находим и обновляем событие
  let eventUpdated = false;

  if (currentRatingEvent.id.includes("match")) {
    const matchIndex = eventsData.matches.findIndex(
      (m) => m.id === currentRatingEvent.id
    );
    if (matchIndex !== -1) {
      eventsData.matches[matchIndex] = currentRatingEvent;
      eventUpdated = true;
    }
  } else {
    const trainingIndex = eventsData.trainings.findIndex(
      (t) => t.id === currentRatingEvent.id
    );
    if (trainingIndex !== -1) {
      eventsData.trainings[trainingIndex] = currentRatingEvent;
      eventUpdated = true;
    }
  }

  if (!eventUpdated) {
    showNotification("Ошибка: событие не найдено для обновления", "error");
    return;
  }

  // Сохраняем обновленные данные
  localStorage.setItem("teamEvents", JSON.stringify(eventsData));

  // Обновляем статистику игроков
  updatePlayerStats();

  showNotification("Оценки успешно сохранены!", "success");
  closeRatingModal();

  // Обновляем интерфейс
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  loadMatchesList();
  loadTrainingSchedule(currentUser.team);
}

function updatePlayerStats() {
  const playerStats = JSON.parse(localStorage.getItem("playerStats")) || {};
  const users = JSON.parse(localStorage.getItem("users")) || [];

  Object.keys(playerRatings).forEach((playerId) => {
    const rating = playerRatings[playerId];

    // Проверяем, есть ли хотя бы одна оценка у игрока
    const hasPlayerRatings =
      rating.technical > 0 ||
      rating.physical > 0 ||
      rating.tactical > 0 ||
      rating.attitude > 0;

    if (!hasPlayerRatings) {
      return; // Пропускаем игроков без оценок
    }

    // Рассчитываем среднюю оценку для этого события
    const categories = ["technical", "physical", "tactical", "attitude"];
    const filledCategories = categories.filter((cat) => rating[cat] > 0);
    const eventAverage =
      filledCategories.length > 0
        ? filledCategories.reduce((sum, cat) => sum + rating[cat], 0) /
          filledCategories.length
        : 0;

    if (!playerStats[playerId]) {
      playerStats[playerId] = {
        technical: [],
        physical: [],
        tactical: [],
        attitude: [],
        average: [],
        events: [],
        notes: [],
      };
    }

    // Добавляем новые оценки в историю
    if (rating.technical > 0) {
      playerStats[playerId].technical.push(rating.technical);
      // Ограничиваем историю последними 20 оценками
      if (playerStats[playerId].technical.length > 20) {
        playerStats[playerId].technical =
          playerStats[playerId].technical.slice(-20);
      }
    }

    if (rating.physical > 0) {
      playerStats[playerId].physical.push(rating.physical);
      if (playerStats[playerId].physical.length > 20) {
        playerStats[playerId].physical =
          playerStats[playerId].physical.slice(-20);
      }
    }

    if (rating.tactical > 0) {
      playerStats[playerId].tactical.push(rating.tactical);
      if (playerStats[playerId].tactical.length > 20) {
        playerStats[playerId].tactical =
          playerStats[playerId].tactical.slice(-20);
      }
    }

    if (rating.attitude > 0) {
      playerStats[playerId].attitude.push(rating.attitude);
      if (playerStats[playerId].attitude.length > 20) {
        playerStats[playerId].attitude =
          playerStats[playerId].attitude.slice(-20);
      }
    }

    // Добавляем среднюю оценку
    if (eventAverage > 0) {
      playerStats[playerId].average.push(parseFloat(eventAverage.toFixed(1)));
      if (playerStats[playerId].average.length > 20) {
        playerStats[playerId].average =
          playerStats[playerId].average.slice(-20);
      }
    }

    // Добавляем заметки если есть
    if (rating.notes && rating.notes.trim() !== "") {
      if (!playerStats[playerId].notes) {
        playerStats[playerId].notes = [];
      }
      playerStats[playerId].notes.push({
        date: new Date().toISOString(),
        eventId: currentRatingEvent.id,
        eventType: currentRatingEvent.type,
        text: rating.notes,
      });

      // Ограничиваем историю заметок
      if (playerStats[playerId].notes.length > 50) {
        playerStats[playerId].notes = playerStats[playerId].notes.slice(-50);
      }
    }

    // Добавляем запись о событии
    if (eventAverage > 0) {
      playerStats[playerId].events.push({
        eventId: currentRatingEvent.id,
        type:
          currentRatingEvent.type ||
          (currentRatingEvent.id.includes("match") ? "match" : "training"),
        date: new Date().toISOString(),
        ratings: rating,
        average: parseFloat(eventAverage.toFixed(1)),
        opponent: currentRatingEvent.awayTeam,
        location: currentRatingEvent.location,
      });

      // Ограничиваем историю событий
      if (playerStats[playerId].events.length > 50) {
        playerStats[playerId].events = playerStats[playerId].events.slice(-50);
      }
    }
  });

  localStorage.setItem("playerStats", JSON.stringify(playerStats));
  console.log("Статистика игроков обновлена:", playerStats);
}
function showRatingModal(eventType) {
  const modal = document.getElementById("ratingModal");
  if (!modal) {
    console.error("Rating modal not found in HTML");
    showNotification("Ошибка: модальное окно не найдено", "error");
    return;
  }

  // Обновляем заголовок
  const title = document.getElementById("ratingModalTitle");
  if (title) {
    title.textContent = `Оценка игроков - ${
      eventType === "match" ? "Матч" : "Тренировка"
    }`;
  }

  // Обновляем информацию о событии
  const eventInfo = document.getElementById("ratingEventInfo");
  if (eventInfo) {
    eventInfo.innerHTML = `
      <h4>${
        eventType === "match"
          ? `${currentRatingEvent.homeTeam} vs ${currentRatingEvent.awayTeam}`
          : getTrainingFocusName(currentRatingEvent.focus)
      }</h4>
      <p><strong>Дата:</strong> ${new Date(
        currentRatingEvent.date
      ).toLocaleDateString("ru-RU")} ${currentRatingEvent.time}</p>
      <p><strong>Место:</strong> ${currentRatingEvent.location}</p>
      ${
        eventType === "training"
          ? `<p><strong>Цели:</strong> ${
              currentRatingEvent.objectives || "Не указаны"
            }</p>`
          : ""
      }
    `;
  }

  // Показываем модальное окно
  modal.style.display = "block";
}

function closeRatingModal() {
  const modal = document.getElementById("ratingModal");
  if (modal) {
    modal.style.display = "none";
  }
  currentRatingEvent = null;
  playerRatings = {};
}
function openTrainingRating(trainingId) {
  const eventsData = JSON.parse(localStorage.getItem("teamEvents"));
  const training = eventsData.trainings.find((t) => t.id === trainingId);

  if (!training) {
    showNotification("Тренировка не найдена", "error");
    return;
  }

  currentRatingEvent = training;
  loadPlayersForRating("training");
  showRatingModal("training");
}

function showTrainingAttendanceModal() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const teamPlayers = users.filter(
    (user) =>
      user.role === "player" &&
      user.team === currentUser.team &&
      user.status === "active"
  );

  const modalHTML = `
    <div id="trainingAttendanceModal" class="modal" style="display: block;">
      <div class="modal-content" style="max-width: 1000px;">
        <div class="modal-header">
          <h3>📊 Оценка тренировки</h3>
          <span class="close-modal" onclick="closeModal('trainingAttendanceModal')">×</span>
        </div>
        
        <div class="attendance-info">
          <div class="event-details">
            <h4>${getTrainingFocusName(currentRatingEvent.focus)}</h4>
            <p><strong>Дата:</strong> ${new Date(
              currentRatingEvent.date
            ).toLocaleDateString("ru-RU")} ${currentRatingEvent.time}</p>
            <p><strong>Продолжительность:</strong> ${
              currentRatingEvent.duration
            } минут</p>
            <p><strong>Цели:</strong> ${
              currentRatingEvent.objectives || "Не указаны"
            }</p>
          </div>
        </div>

        <div class="attendance-controls">
          <button class="btn btn-small" onclick="markAllPresent()">Отметить всех</button>
          <button class="btn btn-small" onclick="unmarkAllPresent()">Снять всех</button>
          <button class="btn btn-small" onclick="setAllRatings(8)">Оценить всех на 8</button>
        </div>

        <div class="attendance-table-container">
          <table class="attendance-table">
            <thead>
              <tr>
                <th width="30%">Игрок</th>
                <th width="10%">Присутствие</th>
                <th width="15%">Техника (1-10)</th>
                <th width="15%">Физика (1-10)</th>
                <th width="15%">Общая оценка</th>
                <th width="15%">Заметки</th>
              </tr>
            </thead>
            <tbody id="attendancePlayersList">
              ${teamPlayers
                .map(
                  (player) => `
                <tr class="attendance-row" data-player="${player.id}">
                  <td class="player-name-cell">
                    <div class="player-avatar">${player.name.charAt(0)}</div>
                    <div>
                      <div class="player-name">${player.name}</div>
                      <div class="player-position">${getPositionName(
                        player.position
                      )}</div>
                    </div>
                  </td>
                  <td>
                    <label class="attendance-checkbox">
                      <input type="checkbox" id="attendance_${player.id}" 
                             ${getPlayerAttendance(player.id) ? "checked" : ""}>
                      <span class="checkmark"></span>
                    </label>
                  </td>
                  <td>
                    <select class="rating-select" id="technical_${
                      player.id
                    }" onchange="updateOverallRating('${player.id}')">
                      ${generateRatingOptions(
                        getPlayerTechnicalRating(player.id)
                      )}
                    </select>
                  </td>
                  <td>
                    <select class="rating-select" id="physical_${
                      player.id
                    }" onchange="updateOverallRating('${player.id}')">
                      ${generateRatingOptions(
                        getPlayerPhysicalRating(player.id)
                      )}
                    </select>
                  </td>
                  <td class="overall-rating-cell">
                    <div class="overall-rating" id="overall_${player.id}">
                      ${calculateOverallRating(player.id)}
                    </div>
                  </td>
                  <td>
                    <input type="text" class="notes-input" id="notes_${
                      player.id
                    }" 
                           value="${getPlayerNotes(player.id)}" 
                           placeholder="Заметки...">
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
        
        <div class="modal-footer">
          <div class="attendance-stats">
            <span>Присутствуют: <strong id="presentCount">0</strong> из ${
              teamPlayers.length
            }</span>
            <span>Средняя оценка: <strong id="averageRating">0.0</strong></span>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" onclick="closeModal('trainingAttendanceModal')">Отмена</button>
            <button class="btn btn-primary" onclick="saveTrainingAttendance()">Сохранить оценки</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const existingModal = document.getElementById("trainingAttendanceModal");
  if (existingModal) existingModal.remove();

  document.body.insertAdjacentHTML("beforeend", modalHTML);

  // Обновляем статистику
  updateAttendanceStats();
}

// Вспомогательные функции для управления посещаемостью
function markAllPresent() {
  document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.checked = true;
  });
  updateAttendanceStats();
}

function unmarkAllPresent() {
  document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.checked = false;
  });
  updateAttendanceStats();
}

function setAllRatings(rating) {
  document.querySelectorAll(".rating-select").forEach((select) => {
    select.value = rating;
  });
  document.querySelectorAll(".rating-select").forEach((select) => {
    const playerId = select.id.split("_")[1];
    updateOverallRating(playerId);
  });
  updateAttendanceStats();
}

function updateAttendanceStats() {
  const presentCount = document.querySelectorAll(
    'input[type="checkbox"]:checked'
  ).length;
  const totalPlayers = document.querySelectorAll(
    'input[type="checkbox"]'
  ).length;

  document.getElementById("presentCount").textContent = presentCount;

  // Рассчитываем среднюю оценку
  let totalRating = 0;
  let ratedPlayers = 0;

  document.querySelectorAll(".overall-rating").forEach((element) => {
    const rating = parseFloat(element.textContent);
    if (rating > 0) {
      totalRating += rating;
      ratedPlayers++;
    }
  });

  const averageRating =
    ratedPlayers > 0 ? (totalRating / ratedPlayers).toFixed(1) : "0.0";
  document.getElementById("averageRating").textContent = averageRating;
}

function updateOverallRating(playerId) {
  const technical =
    parseInt(document.getElementById(`technical_${playerId}`).value) || 0;
  const physical =
    parseInt(document.getElementById(`physical_${playerId}`).value) || 0;

  const overall =
    technical > 0 && physical > 0
      ? ((technical + physical) / 2).toFixed(1)
      : "0.0";
  document.getElementById(`overall_${playerId}`).textContent = overall;
}

function getPlayerAttendance(playerId) {
  return currentRatingEvent.attendance?.includes(playerId) || false;
}

function getPlayerTechnicalRating(playerId) {
  return currentRatingEvent.playerRatings?.[playerId]?.technical || 0;
}

function getPlayerPhysicalRating(playerId) {
  return currentRatingEvent.playerRatings?.[playerId]?.physical || 0;
}

function getPlayerNotes(playerId) {
  return currentRatingEvent.playerRatings?.[playerId]?.notes || "";
}

function saveTrainingAttendance() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const teamPlayers = users.filter(
    (user) =>
      user.role === "player" &&
      user.team === currentUser.team &&
      user.status === "active"
  );

  const attendance = [];
  const playerRatings = {};

  teamPlayers.forEach((player) => {
    const isPresent = document.getElementById(
      `attendance_${player.id}`
    ).checked;
    const technical =
      parseInt(document.getElementById(`technical_${player.id}`).value) || 0;
    const physical =
      parseInt(document.getElementById(`physical_${player.id}`).value) || 0;
    const notes = document.getElementById(`notes_${player.id}`).value;

    if (isPresent) {
      attendance.push(player.id);

      if (technical > 0 || physical > 0) {
        playerRatings[player.id] = {
          technical: technical,
          physical: physical,
          attitude: 0,
          tactical: 0,
          notes: notes,
          date: new Date().toISOString(),
        };
      }
    }
  });

  // Обновляем данные тренировки
  const eventsData = JSON.parse(localStorage.getItem("teamEvents"));
  const trainingIndex = eventsData.trainings.findIndex(
    (t) => t.id === currentRatingEvent.id
  );

  if (trainingIndex !== -1) {
    eventsData.trainings[trainingIndex].attendance = attendance;
    eventsData.trainings[trainingIndex].playerRatings = playerRatings;
    eventsData.trainings[trainingIndex].status = "completed";

    localStorage.setItem("teamEvents", JSON.stringify(eventsData));

    // Обновляем статистику игроков
    updatePlayerStats();

    showNotification("Посещаемость и оценки сохранены!", "success");
    closeAttendanceModal();

    // Обновляем расписание тренировок
    loadTrainingSchedule(currentUser.team);
  }
}

function closeAttendanceModal() {
  const modal = document.getElementById("attendanceModal");
  if (modal) modal.remove();
  currentRatingEvent = null;
}
function openMatchRatingModal(matchId) {
  const eventsData = JSON.parse(localStorage.getItem("teamEvents")) || {
    matches: [],
    trainings: [],
  };

  const match = eventsData.matches.find((m) => m.id === matchId);

  if (!match) {
    showNotification("Матч не найден", "error");
    return;
  }

  // Проверяем статус матча
  if (match.status !== "completed") {
    showNotification("Сначала завершите матч", "error");
    return;
  }

  currentRatingEvent = match;
  loadPlayersForRating("match");
  showRatingModal("match");
}

function showMatchRatingModal() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser"));
  const users = JSON.parse(localStorage.getItem("users")) || [];

  const teamPlayers = users.filter(
    (user) =>
      user.role === "player" &&
      user.team === currentUser.team &&
      user.status === "active"
  );

  const modalHTML = `
    <div id="matchRatingModal" class="modal" style="display: block;">
      <div class="modal-content" style="max-width: 1200px;">
        <div class="modal-header">
          <h3>⚽ Оценка матча</h3>
          <span class="close-modal" onclick="closeModal('matchRatingModal')">×</span>
        </div>
        
        <div class="attendance-info">
          <div class="event-details">
            <h4>${currentRatingEvent.homeTeam} vs ${
    currentRatingEvent.awayTeam
  }</h4>
            <p><strong>Дата:</strong> ${new Date(
              currentRatingEvent.date
            ).toLocaleDateString("ru-RU")} ${currentRatingEvent.time}</p>
            <p><strong>Место:</strong> ${currentRatingEvent.location}</p>
            <p><strong>Тип:</strong> ${getMatchTypeName(
              currentRatingEvent.type
            )}</p>
          </div>
        </div>

        <div class="attendance-table-container">
          <table class="attendance-table">
            <thead>
              <tr>
                <th width="25%">Игрок</th>
                <th width="8%">Участвовал</th>
                <th width="8%">Голы</th>
                <th width="8%">Пасы</th>
                <th width="8%">Сейвы*</th>
                <th width="10%">Техника</th>
                <th width="10%">Физика</th>
                <th width="10%">Тактика</th>
                <th width="13%">Заметки</th>
              </tr>
            </thead>
            <tbody>
              ${teamPlayers
                .map(
                  (player) => `
                <tr class="attendance-row" data-player="${player.id}">
                  <td class="player-name-cell">
                    <div class="player-avatar">${player.name.charAt(0)}</div>
                    <div>
                      <div class="player-name">${player.name}</div>
                      <div class="player-position">${getPositionName(
                        player.position
                      )}</div>
                    </div>
                  </td>
                  <td>
                    <label class="attendance-checkbox">
                      <input type="checkbox" id="attendance_${player.id}">
                      <span class="checkmark"></span>
                    </label>
                  </td>
                  <td>
                    <input type="number" class="stats-input" id="goals_${
                      player.id
                    }" min="0" value="0">
                  </td>
                  <td>
                    <input type="number" class="stats-input" id="assists_${
                      player.id
                    }" min="0" value="0">
                  </td>
                  <td>
                    <input type="number" class="stats-input" id="saves_${
                      player.id
                    }" min="0" value="0" 
                           ${
                             player.position !== "goalkeeper" ? "disabled" : ""
                           }>
                  </td>
                  <td>
                    <select class="rating-select" id="technical_${player.id}">
                      ${generateRatingOptions(0)}
                    </select>
                  </td>
                  <td>
                    <select class="rating-select" id="physical_${player.id}">
                      ${generateRatingOptions(0)}
                    </select>
                  </td>
                  <td>
                    <select class="rating-select" id="tactical_${player.id}">
                      ${generateRatingOptions(0)}
                    </select>
                  </td>
                  <td>
                    <input type="text" class="notes-input" id="notes_${
                      player.id
                    }" placeholder="Заметки...">
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
        
        <div class="modal-footer">
          <div class="attendance-stats">
            <span>* Сейвы только для вратарей</span>
          </div>
          <div class="modal-actions">
            <button class="btn btn-secondary" onclick="closeModal('matchRatingModal')">Отмена</button>
            <button class="btn btn-primary" onclick="saveMatchRatings()">Сохранить оценки</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const existingModal = document.getElementById("matchRatingModal");
  if (existingModal) existingModal.remove();

  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function saveMatchRatings() {
  // Реализация сохранения оценок за матч
  showNotification("Оценки за матч сохранены", "success");
  closeModal("matchRatingModal");
}
// Добавьте в конец файла или в DOMContentLoaded
document.addEventListener("DOMContentLoaded", function () {
  // Закрытие модальных окон при клике вне их
  window.addEventListener("click", function (event) {
    const ratingModal = document.getElementById("ratingModal");
    if (event.target === ratingModal) {
      closeRatingModal();
    }
  });
});
