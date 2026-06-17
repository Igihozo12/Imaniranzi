require('dotenv').config();

// Try MySQL first, fall back to SQLite if MySQL is unavailable.
async function tryMysql() {
  try {
    const mysql = require('mysql2/promise');
    const pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'edutrack',
      waitForConnections: true,
      connectionLimit: 10
    });
    // test connection
    await pool.query('SELECT 1');
    console.log('Using MySQL for database');
    return {
      type: 'mysql',
      query: (...args) => pool.query(...args)
    };
  } catch (e) {
    return null;
  }
}

function sqliteWrapper(dbPath = './data.sqlite') {
  const fs = require('fs');
  const sqlite3 = require('sqlite3').verbose();
  if (!fs.existsSync(dbPath)) {
    // create empty file
    fs.writeFileSync(dbPath, '');
  }
  const db = new sqlite3.Database(dbPath);
  console.log('Using SQLite for database at', dbPath);
  return {
    type: 'sqlite',
    query: (sql, params=[]) => new Promise((resolve, reject) => {
      const lower = sql.trim().toLowerCase();
      if (lower.startsWith('select')) {
        db.all(sql, params, (err, rows) => { if (err) return reject(err); resolve([rows, undefined]); });
      } else {
        db.run(sql, params, function(err) { if (err) return reject(err); resolve([{ insertId: this.lastID, affectedRows: this.changes }, undefined]); });
      }
    })
  };
}

// Initialize SQLite fallback immediately to ensure DB client is always available.
let client = sqliteWrapper('./data.sqlite');

// Then try to connect to MySQL and prefer it if available.
tryMysql().then(c => {
  if (c) client = c;
}).catch(e => {
  console.warn('MySQL not available, using SQLite fallback');
});

module.exports = {
  query: (...args) => client.query(...args)
};
