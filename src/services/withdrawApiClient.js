const env = require("../config/env");
const apiClient = require("./apiClient");

function createWithdraw({ amount, partnerTxId, bankCode, accountNumber, accountName }) {
  return apiClient.post("/api/withdrawal", {
    partnerCode: env.cygate.partnerCode,
    apiKey: env.cygate.apiKey,
    amount,
    partnerTxId,
    bankCode: bankCode.toUpperCase(),
    accountNumber,
    accountName: accountName.toUpperCase(),
    notifyUrl: env.cygate.withdrawalNotifyUrl,
  });
}

module.exports = {
  createWithdraw,
};
