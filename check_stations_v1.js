const db = require('./backend/db');
db.all("SELECT * FROM stations", (err, rows) => {
  if (err) console.error(err);
  console.log(JSON.stringify(rows, null, 2));
  process.exit();
});
