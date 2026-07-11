const { Pool } = require('pg');
require('dotenv').config();

// Local Postgres (including the Docker Compose setup) has no SSL configured
// out of the box, while most managed cloud Postgres providers require it.
// Set DB_SSL=true in .env when connecting to one of those.
const useSSL = process.env.DB_SSL === 'true';

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};