const env = require("../config/env");
const apiClient = require("./apiClient");

function createRecharge({ amount, partnerTxId }) {
  return apiClient.post("/api/deposit", {
    partnerCode: env.cygate.partnerCode,
    apiKey: env.cygate.apiKey,
    amount,
    partnerTxId,
    paymentMethodCode: "BQR",
    returnUrl: env.cygate.returnUrl,
    notifyUrl: env.cygate.depositNotifyUrl,
    currencyCode: "VND",
  });
}

module.exports = {
  createRecharge,
};
