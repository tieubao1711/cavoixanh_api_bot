const { handleUpdate } = require("./handlers/botHandler");
const telegramClient = require("./services/telegramClient");
const { sleep } = require("./utils/botUtils");

let offset = 0;

async function startBot() {
  process.on("SIGINT", () => {
    console.log("Stopping bot...");
    process.exit(0);
  });

  console.log("Telegram bot started.");
  await poll();
}

async function poll() {
  while (true) {
    try {
      const updates = await telegramClient.getUpdates(offset);

      for (const update of updates) {
        offset = update.update_id + 1;
        await handleUpdate(update);
      }
    } catch (error) {
      console.error("Polling failed:", error.message);
      await sleep(3000);
    }
  }
}

module.exports = {
  startBot,
};
