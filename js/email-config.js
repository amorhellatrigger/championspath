// email-config.js - Конфигурация Unisender
const UNISENDER_CONFIG = {
  apiKey: "your_unisender_api_key_here", // Замените на ваш API ключ
  senderName: "ChampionsPath",
  senderEmail: "noreply@championspath.ru",
  listId: "1", // ID списка рассылки в Unisender
};

// Функция проверки конфигурации
function checkUnisenderConfig() {
  return (
    UNISENDER_CONFIG.apiKey &&
    UNISENDER_CONFIG.apiKey !== "your_unisender_api_key_here"
  );
}

// Функция тестирования подключения
async function testUnisenderConnection() {
  if (!checkUnisenderConfig()) {
    return { success: false, error: "API ключ не настроен" };
  }

  try {
    // Тестовый запрос к Unisender API
    const response = await fetch(
      "https://api.unisender.com/ru/api/getLists?format=json",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `api_key=${UNISENDER_CONFIG.apiKey}`,
      }
    );

    const result = await response.json();

    if (result.error) {
      return { success: false, error: result.error };
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Функция отправки email через Unisender
async function sendUnisenderEmail(toEmail, subject, body) {
  if (!checkUnisenderConfig()) {
    console.warn("Unisender не настроен. Email не отправлен.");
    return { success: false, error: "Unisender не настроен" };
  }

  try {
    const response = await fetch(
      "https://api.unisender.com/ru/api/sendEmail?format=json",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          api_key: UNISENDER_CONFIG.apiKey,
          email: toEmail,
          sender_name: UNISENDER_CONFIG.senderName,
          sender_email: UNISENDER_CONFIG.senderEmail,
          subject: subject,
          body: body,
          list_id: UNISENDER_CONFIG.listId,
        }),
      }
    );

    const result = await response.json();

    if (result.error) {
      console.error("Ошибка Unisender:", result.error);
      return { success: false, error: result.error };
    }

    console.log("Email отправлен через Unisender:", result);
    return { success: true, result: result };
  } catch (error) {
    console.error("Ошибка отправки email:", error);
    return { success: false, error: error.message };
  }
}
