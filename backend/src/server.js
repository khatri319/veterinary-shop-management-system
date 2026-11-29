require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await testConnection();
    console.log('MySQL database connection verified.');
  } catch (err) {
    console.warn('Warning: MySQL connection check failed at startup:', err.message);
    console.warn('Ensure MySQL is running and backend/.env matches .env.example.');
  }

  app.listen(PORT, () => {
    console.log(`Veterinary Shop API server running on http://localhost:${PORT}`);
  });
}

startServer();
