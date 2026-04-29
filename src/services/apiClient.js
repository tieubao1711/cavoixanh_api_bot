const env = require("../config/env");
const { safeJsonParse } = require("../utils/botUtils");

class ApiError extends Error {
  constructor(message, { status, response } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.response = response;
  }
}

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
    throw buildApiError(response.status, data, text);
  }

  if (data && data.success === false) {
    throw buildApiError(response.status, data, text);
  }

  return data || { raw: text };
}

function buildApiError(status, data, rawText) {
  const apiMessage = data?.message || data?.error || rawText;

  if (status === 403 && /not whitelisted/i.test(apiMessage)) {
    return new ApiError(
      `${apiMessage}. Hay whitelist IP public cua VPS dang chay bot trong cong Cygate/API provider.`,
      { status, response: data || rawText },
    );
  }

  return new ApiError(`API tra HTTP ${status}: ${apiMessage}`, {
    status,
    response: data || rawText,
  });
}

module.exports = {
  ApiError,
  post,
};
