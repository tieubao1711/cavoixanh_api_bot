const env = require("../config/env");
const telegramClient = require("../services/telegramClient");
const withdrawApiClient = require("../services/withdrawApiClient");
const { buildPartnerTxId, parseAmount } = require("../utils/botUtils");
const { formatVnd } = require("../utils/formatters");

async function handleWithdraw(chatId, message, args) {
  const amount = parseAmount(args[0]);

  if (!amount || amount <= 0) {
    await telegramClient.sendMessage(chatId, "Cu phap: /ruttien amount\nVi du: /ruttien 100000");
    return;
  }

  const bankAccount = getBankAccount(args);
  if (!bankAccount.bankCode || !bankAccount.accountNumber || !bankAccount.accountName) {
    await telegramClient.sendMessage(
      chatId,
      [
        "Thieu thong tin ngan hang rut tien.",
        "Cau hinh BANK_CODE, ACCOUNT_NUMBER, ACCOUNT_NAME trong .env, hoac dung:",
        "/ruttien amount bankCode accountNumber accountName",
      ].join("\n"),
    );
    return;
  }

  const partnerTxId = buildPartnerTxId("WDR", message);
  const response = await withdrawApiClient.createWithdraw({
    amount,
    partnerTxId,
    ...bankAccount,
  });

  await telegramClient.sendMessage(
    chatId,
    [
      "Da gui yeu cau rut tien.",
      `So tien: ${formatVnd(amount)}`,
      `Ma giao dich: ${partnerTxId}`,
      `Ngan hang: ${bankAccount.bankCode.toUpperCase()}`,
      `So tai khoan: ${bankAccount.accountNumber}`,
      `Phan hoi API: ${JSON.stringify(response)}`,
    ].join("\n"),
  );
}

function getBankAccount(args) {
  return {
    bankCode: args[1] || env.bankAccount.bankCode,
    accountNumber: args[2] || env.bankAccount.accountNumber,
    accountName: args.length > 3 ? args.slice(3).join(" ") : env.bankAccount.accountName,
  };
}

module.exports = {
  handleWithdraw,
};
