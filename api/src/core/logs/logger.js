const fs = require('fs');
const path = require('path');

const LOG_DIR = path.resolve(__dirname, '../../logs');
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR);

function logEvent(message) {
  const file = path.join(LOG_DIR, 'server.log');
  const entry = `[${new Date().toISOString()}] ${message}\n`;
  fs.appendFileSync(file, entry);
  console.log(`${message}`);
}

module.exports = { logEvent };
