require('dotenv').config();
const http = require('http');
const app = require('./app');
const { connectDB } = require('./config/db');
const { attachSocket } = require('./socket');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);
attachSocket(server);

connectDB().then(() => {
  server.listen(PORT, () => console.log(`EventHub API running on ${PORT}`));
}).catch(err => {
  console.error('Database connection failed:', err.message);
  process.exit(1);
});
