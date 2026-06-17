const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const dbPath = path.join(__dirname, 'data.sqlite');
const schemaPath = path.join(__dirname, 'src', 'models', 'schema.sql');

const sql = fs.readFileSync(schemaPath, 'utf8');
let statements = sql.split(/;\s*\n/).map(s=>s.trim()).filter(Boolean);

// Convert some MySQL-specific syntax to SQLite-friendly SQL
statements = statements.map(stmt => {
  let s = stmt;
  s = s.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*/i, '');
  s = s.replace(/^USE\s+\w+;?/i, '');
  s = s.replace(/INT\s+AUTO_INCREMENT\s+PRIMARY KEY/ig, 'INTEGER PRIMARY KEY AUTOINCREMENT');
  s = s.replace(/INT\s+AUTO_INCREMENT/ig, 'INTEGER');
  s = s.replace(/ENUM\([^\)]+\)\s+DEFAULT\s+'([^']+)'/ig, "TEXT DEFAULT '$1'");
  s = s.replace(/UNIQUE KEY\s+[^\(]+\s*\(([^\)]+)\)/ig, 'UNIQUE ($1)');
  s = s.replace(/INSERT IGNORE INTO/ig, 'INSERT OR IGNORE INTO');
  // remove MySQL-specific engine/charset lines if present
  s = s.replace(/ENGINE=\w+\s*DEFAULT CHARSET=\w+/ig, '');
  return s.trim();
}).filter(Boolean);

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  statements.forEach(stmt => {
    try {
      db.run(stmt, (err) => {
        if (err) console.error('Error running statement:', err.message, stmt.slice(0,80));
      });
    } catch (e) {
      console.error('Statement failed:', e.message);
    }
  });
  console.log('SQLite migration completed');
  db.close();
});
