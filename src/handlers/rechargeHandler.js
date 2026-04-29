const rechargeApiClient = require("../services/rechargeApiClient");
const telegramClient = require("../services/telegramClient");
const { buildPartnerTxId, parseAmount } = require("../utils/botUtils");
const { formatVnd } = require("../utils/formatters");

async function handleRecharge(chatId, message, args) {
  const amount = parseAmount(args[0]);

  if (!amount || amount < 100000) {
    await telegramClient.sendMessage(
      chatId,
      "Cu phap: /naptien amount\nVi du: /naptien 100000\nSo tien nap toi thieu la 100,000 VND.",
    );
    return;
  }

  const partnerTxId = buildPartnerTxId("DEP", message);
  const response = await rechargeApiClient.createRecharge({
    amount,
    partnerTxId,
  });

  const paymentUrl = response.paymentUrl || response.data?.paymentUrl;
  if (!paymentUrl) {
    throw new Error(`API khong tra ve paymentUrl. Phan hoi: ${JSON.stringify(response)}`);
  }

  await telegramClient.sendMessage(
    chatId,
    [
      "Tao lenh nap tien thanh cong.",
      `So tien: ${formatVnd(amount)}`,
      `Ma giao dich: ${partnerTxId}`,
      `Thanh toan tai: ${paymentUrl}`,
    ].join("\n"),
    { disable_web_page_preview: true },
  );
}

module.exports = {
  handleRecharge,
};
