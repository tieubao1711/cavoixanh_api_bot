const fs = require("fs");
const path = require("path");

loadEnvFile(path.join(__dirname, "..", "..", ".env"));

const env = {
  telegramToken: process.env.TELEGRAM_BOT_TOKEN,
  cygate: {
    apiBaseUrl: trimTrailingSlash(process.env.CYGATE_API_BASE_URL || "https://1828866.com"),
    partnerCode: process.env.CYGATE_PARTNER_CODE,
    apiKey: process.env.CYGATE_API_KEY,
    returnUrl: process.env.CYGATE_RETURN_URL,
    depositNotifyUrl: process.env.CYGATE_DEPOSIT_NOTIFY_URL || process.env.CYGATE_NOTIFY_URL,
    withdrawalNotifyUrl: process.env.CYGATE_WITHDRAWAL_NOTIFY_URL || process.env.CYGATE_NOTIFY_URL,
  },
  bankAccount: {
    bankCode: process.env.BANK_CODE,
    accountNumber: process.env.ACCOUNT_NUMBER,
    accountName: process.env.ACCOUNT_NAME,
  },
};

validateEnv(env);

function validateEnv(currentEnv) {
  const missing = [];

  if (!currentEnv.telegramToken) missing.push("TELEGRAM_BOT_TOKEN");
  if (!currentEnv.cygate.partnerCode) missing.push("CYGATE_PARTNER_CODE");
  if (!currentEnv.cygate.apiKey) missing.push("CYGATE_API_KEY");

  if (missing.length > 0) {
    throw new Error(`Thieu bien moi truong: ${missing.join(", ")}`);
  }
}

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;

  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    const rawValue = trimmed.slice(separatorIndex + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function trimTrailingSlash(value) {
  return value.replace(/\/+$/, "");
}

module.exports = env;
