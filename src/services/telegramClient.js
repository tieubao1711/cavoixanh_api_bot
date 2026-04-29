const env = require("../config/env");

async function request(method, body) {
  const response = await fetch(`https://api.telegram.org/bot${env.telegramToken}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!data.ok) {
    throw new Error(data.description || `Telegram API error at ${method}`);
  }

  return data;
}

async function getUpdates(offset) {
  const data = await request("getUpdates", {
    offset,
    timeout: 30,
    allowed_updates: ["message"],
  });

  return data.result || [];
}

function sendMessage(chatId, text, options = {}) {
  return request("sendMessage", {
    chat_id: chatId,
    text,
    ...options,
  });
}

module.exports = {
  getUpdates,
  sendMessage,
};
