const winston = require('winston');
const fs = require('fs');

if (!fs.existsSync('logs')) { fs.mkdirSync('logs'); }

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.Console({ format: winston.format.simple() })
  ]
});

module.exports = logger;