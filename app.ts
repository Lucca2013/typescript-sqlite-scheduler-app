import express from 'express';
import path from 'path';
import bodyParser from 'body-parser';
import Database from 'better-sqlite3';

const app = express();
const PORT = 3000;
const db = new Database('appointments.db');

db.prepare(`
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    horario TEXT NOT NULL
  )
`).run();

app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'templates', 'index.html'));
});

app.post('/agendar', (req, res) => {
  const { nome, horario } = req.body;
  db.prepare('INSERT INTO appointments (nome, horario) VALUES (?, ?)').run(nome, horario);
  res.sendStatus(200);
});

app.get('/agendamentos', (_req, res) => {
  const agendamentos = db.prepare('SELECT * FROM appointments').all();
  res.json(agendamentos);
});

app.delete('/delete/:id', (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).send('ID inválido');
  }
  const info = db.prepare('DELETE FROM appointments WHERE id = ?').run(id);
  if (info.changes === 0) {
    return res.status(404).send('Agendamento não encontrado');
  }
  res.sendStatus(200);
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
