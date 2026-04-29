const env = require("../config/env");
const { safeJsonParse } = require("../utils/botUtils");

async function post(endpoint, body) {
  const cleanBody = Object.fromEntries(
    Object.entries(body).filter(([, value]) => value !== undefined && value !== ""),
  );

  const response = await fetch(`${env.cygate.apiBaseUrl}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cleanBody),
  });

  const text = await response.text();
  const data = safeJsonParse(text);

  if (!response.ok) {
    throw new Error(`API tra HTTP ${response.status}: ${text}`);
  }

  if (data && data.success === false) {
    throw new Error(data.message || data.error || JSON.stringify(data));
  }

  return data || { raw: text };
}

module.exports = {
  post,
};
