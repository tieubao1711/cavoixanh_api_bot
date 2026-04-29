function parseAmount(value) {
  if (!value) return null;
  const normalized = value.replace(/[,.]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  return Number(normalized);
}

function buildPartnerTxId(prefix, message) {
  const timestamp = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  return `${prefix}_${message.chat.id}_${message.message_id}_${timestamp}`;
}

function safeJsonParse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = {
  buildPartnerTxId,
  parseAmount,
  safeJsonParse,
  sleep,
};
