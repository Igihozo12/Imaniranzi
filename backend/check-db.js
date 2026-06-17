const db = require('./src/models/db');
(async () => {
  try {
    const [rows] = await db.query('SELECT 1 AS ok');
    console.log('DB OK', rows);
  } catch (err) {
    console.error('DB ERR', err);
    if (err && err.stack) console.error(err.stack);
    process.exit(1);
  }
})();
