const PORT = process.env.PORT || 4000;
const SELF_URL = process.env.SELF_URL || `http://127.0.0.1:${PORT}/webhook`;
const WEBHOOK_SERVICE_URL =
  process.env.WEBHOOK_SERVICE_URL || 'http://127.0.0.1:3000';

module.exports = { PORT, SELF_URL, WEBHOOK_SERVICE_URL };
