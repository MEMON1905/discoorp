require('dotenv').config();
const { startWebServer } = require('./web/server');
const { startBot } = require('./bot/bot');

console.log('🚀 Starting Discoorp Platform (Web + Bump Bot)...');
startWebServer();
startBot();
