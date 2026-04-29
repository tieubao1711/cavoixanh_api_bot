const rechargeHandler = require("./rechargeHandler");
const withdrawHandler = require("./withdrawHandler");
const telegramClient = require("../services/telegramClient");

async function handleUpdate(update) {
  const message = update.message;
  const text = message?.text?.trim();
  const chatId = message?.chat?.id;

  if (!chatId || !text) return;

  const [commandWithBotName, ...args] = text.split(/\s+/);
  const command = commandWithBotName.split("@")[0].toLowerCase();

  try {
    if (command === "/start" || command === "/help") {
      await sendHelp(chatId);
      return;
    }

    if (command === "/naptien") {
      await rechargeHandler.handleRecharge(chatId, message, args);
      return;
    }

    if (command === "/ruttien") {
      await withdrawHandler.handleWithdraw(chatId, message, args);
    }
  } catch (error) {
    console.error("Command failed:", error);
    await telegramClient.sendMessage(chatId, `Loi: ${error.message}`);
  }
}

function sendHelp(chatId) {
  return telegramClient.sendMessage(
    chatId,
    [
      "Cac lenh ho tro:",
      "/naptien amount - tao link/QR nap tien. Vi du: /naptien 100000",
      "/ruttien amount - tao lenh rut bang tai khoan mac dinh trong .env",
      "/ruttien amount bankCode accountNumber accountName - rut voi thong tin ngan hang chi dinh",
    ].join("\n"),
  );
}

module.exports = {
  handleUpdate,
};
