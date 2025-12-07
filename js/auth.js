// auth.js - Обработка авторизации
document.addEventListener("DOMContentLoaded", function () {
  initializeDemoData();
  setupLoginForm();
});

// Инициализация демо-данных
function initializeDemoData() {
  let users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.length === 0) {
    users = [
      {
        id: 1,
        email: "tee.cuss13@gmail.com",
        password: "12345",
        role: "admin",
        name: "Администратор Системы",
        status: "active",
      },
      {
        id: 2,
        email: "coach@example.com",
        password: "12345",
        role: "coach",
        name: "Иван Тренеров",
        team: "u12",
        status: "active",
      },
      {
        id: 3,
        email: "player@example.com", // исправлено - добавлен .com
        password: "12345",
        role: "player",
        name: "Петр Футболистов",
        team: "u12",
        position: "midfielder",
        status: "active",
      },
      {
        id: 4,
        email: "parent@example.com",
        password: "12345",
        role: "parent",
        name: "Мария Родителева",
        children: [3],
        status: "active",
      },
    ];
    localStorage.setItem("users", JSON.stringify(users));
  }
}

// Настройка обработки формы входа
function setupLoginForm() {
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      console.log("Попытка входа:", email, password); // для отладки

      // Проверяем учетные данные
      const users = JSON.parse(localStorage.getItem("users")) || [];
      const user = users.find(
        (u) =>
          u.email === email && u.password === password && u.status === "active"
      );

      if (user) {
        console.log("Пользователь найден:", user); // для отладки

        // Сохраняем текущего пользователя
        localStorage.setItem("currentUser", JSON.stringify(user));

        // Перенаправляем по роли
        redirectByRole(user.role);
      } else {
        alert("Неверный email или пароль. Проверьте введенные данные.");
        console.log("Пользователь не найден"); // для отладки
      }
    });
  }
}

// Перенаправление по роли пользователя
function redirectByRole(role) {
  console.log("Перенаправление для роли:", role); // для отладки

  switch (role) {
    case "admin":
      window.location.href = "admin-dashboard.html";
      break;
    case "coach":
      window.location.href = "coach-dashboard.html";
      break;
    case "player":
      window.location.href = "player-dashboard.html";
      break;
    case "parent":
      window.location.href = "parent-dashboard.html";
      break;
    default:
      alert("Неизвестная роль пользователя");
  }
}

// Функция для выхода
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "login.html";
}
