const fs = require("fs");
const path = require("path");

loadEnvFile(path.join(__dirname, ".env"));

const apiBaseUrl = trimTrailingSlash(process.env.CYGATE_API_BASE_URL || "https://1828866.com");
const partnerCode = process.env.CYGATE_PARTNER_CODE;
const apiKey = process.env.CYGATE_API_KEY;
const amount = parseAmount(process.argv[2]) || 100000;

main().catch((error) => {
  console.error("Deposit test failed:");
  console.error(error.message);

  if (error.response) {
    console.error("Response:");
    console.error(JSON.stringify(error.response, null, 2));
  }

  process.exitCode = 1;
});

async function main() {
  validateConfig();

  console.log("Deposit API test");
  console.log(`Endpoint: ${apiBaseUrl}/api/deposit`);
  console.log(`Amount: ${amount}`);
  console.log(`Outbound public IP: ${await getPublicIp()}`);

  const partnerTxId = `TEST_DEP_${Date.now()}`;
  const body = {
    partnerCode,
    apiKey,
    amount,
    partnerTxId,
    paymentMethodCode: "BQR",
    returnUrl: process.env.CYGATE_RETURN_URL,
    notifyUrl: process.env.CYGATE_DEPOSIT_NOTIFY_URL || process.env.CYGATE_NOTIFY_URL,
    currencyCode: "VND",
  };

  const cleanBody = Object.fromEntries(
    Object.entries(body).filter(([, value]) => value !== undefined && value !== ""),
  );

  console.log(`PartnerTxId: ${partnerTxId}`);
  console.log("Request body without apiKey:");
  console.log(JSON.stringify(maskSecret(cleanBody), null, 2));

  const response = await fetch(`${apiBaseUrl}/api/deposit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cleanBody),
  });

  const text = await response.text();
  const data = safeJsonParse(text);

  console.log(`HTTP status: ${response.status}`);
  console.log("Raw response:");
  console.log(text);

  if (!response.ok || data?.success === false) {
    const message = data?.message || data?.error || text;
    const error = new Error(`API rejected request: ${message}`);
    error.response = data || text;
    throw error;
  }

  console.log("Deposit test success.");
}

async function getPublicIp() {
  const urls = [
    "https://api.ipify.org?format=json",
    "https://ifconfig.me/all.json",
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, { headers: { Accept: "application/json" } });
      const text = await response.text();
      const data = safeJsonParse(text);
      return data?.ip || data?.ip_addr || text.trim();
    } catch {
      // Try the next public IP service.
    }
  }

  return "unknown";
}

function validateConfig() {
  const missing = [];

  if (!partnerCode) missing.push("CYGATE_PARTNER_CODE");
  if (!apiKey) missing.push("CYGATE_API_KEY");

  if (missing.length > 0) {
    throw new Error(`Thieu bien moi truong: ${missing.join(", ")}`);
  }
}

function parseAmount(value) {
  if (!value) return null;
  const normalized = value.replace(/[,.]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  return Number(normalized);
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function maskSecret(body) {
  return {
    ...body,
    apiKey: body.apiKey ? `${body.apiKey.slice(0, 4)}***${body.apiKey.slice(-4)}` : undefined,
  };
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
