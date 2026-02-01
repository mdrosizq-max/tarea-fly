const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));

// Base de datos en un archivo local
const db = new sqlite3.Database('./datos.db');

db.serialize(() => {
  db.run('CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT, email TEXT)');
});

app.get('/', (req, res) => {
  db.all('SELECT * FROM usuarios', [], (err, rows) => {
    let filas = '';
    if (rows) {
      rows.forEach(u => {
        filas += `<tr><td>${u.id}</td><td>${u.nombre}</td><td>${u.email}</td></tr>`;
      });
    }
    res.send(`
      <html>
      <body style='font-family:sans-serif; background:#f0f2f5; padding:2rem;'>
        <div style='max-width:500px; margin:auto; background:white; padding:2rem; border-radius:10px; box-shadow:0 2px 10px rgba(0,0,0,0.1);'>
          <h1>🚀 Fly.io CRUD (SQLite)</h1>
          <form action='/add' method='POST' style='margin-bottom:20px;'>
            <input name='nombre' placeholder='Nombre' required style='padding:8px;'>
            <input name='email' placeholder='Email' required style='padding:8px;'>
            <button type='submit' style='background:#3f33b5; color:white; border:none; padding:8px 15px; border-radius:5px; cursor:pointer;'>Añadir</button>
          </form>
          <table border='1' style='width:100%; border-collapse:collapse;'>
            <thead><tr><th>ID</th><th>Nombre</th><th>Email</th></tr></thead>
            <tbody>${filas || '<tr><td colspan="3">No hay datos</td></tr>'}</tbody>
          </table>
        </div>
      </body>
      </html>`);
  });
});

app.post('/add', (req, res) => {
  const { nombre, email } = req.body;
  db.run('INSERT INTO usuarios (nombre, email) VALUES (?, ?)', [nombre, email], () => res.redirect('/'));
});

app.listen(port, () => console.log('Servidor listo en puerto ' + port));
