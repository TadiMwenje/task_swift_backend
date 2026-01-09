// backend/src/config/database.config.ts
import { Pool } from 'pg';

export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'taskswift',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Verify DB connection at startup so auth issues fail fast with a clear message
(async function verifyDbConnection() {
  try {
    const client = await pool.connect();
    client.release();
    console.log('✅ Connected to Postgres database');
  } catch (err: any) {
    if (err && err.code === '28P01') {
      console.error('❌ Database authentication failed.');
      console.error('Check your DB_USER / DB_PASSWORD in .env and ensure the Postgres server allows password authentication (pg_hba.conf).');
    } else {
      console.error('❌ Database connection error:', err && err.message ? err.message : err);
    }
    // Exit so the problem is obvious during dev; in production you may prefer a retry/backoff.
    process.exit(1);
  }
})();

export const query = async (text: string, params?: any[]) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (err: any) {
    // Map common Postgres auth error code to a friendlier message
    if (err && err.code === '28P01') {
      console.error('Database authentication failed during query. Check DB credentials and pg_hba.conf.');
    } else {
      console.error('Query error:', err && err.message ? err.message : err);
    }
    throw err;
  }
};