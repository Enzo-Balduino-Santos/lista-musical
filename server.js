const express = require('express');
const cors    = require('cors');
const mysql   = require('mysql2');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ─── Middlewares ───────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// ─── Conexão com o banco de dados ─────────────────────────
const db = mysql.createConnection({
  host:     'benserverplex.ddns.net',
  user:     'alunos',
  password: 'senhaAlunos',
  database: 'web_03tb',
});

db.connect((err) => {
  if (err) {
    console.error('❌ Erro ao conectar no banco de dados:', err.message);
    return;
  }
  console.log('✅ Conectado ao banco de dados web_03tb!');

  // Cria a tabela se ainda não existir
  const sql = `
    CREATE TABLE IF NOT EXISTS musicas_EnzoB (
      id        INT AUTO_INCREMENT PRIMARY KEY,
      titulo    VARCHAR(255) NOT NULL,
      artista   VARCHAR(255) NOT NULL,
      genero    VARCHAR(100),
      ano       YEAR,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.query(sql, (err) => {
    if (err) {
      console.error('❌ Erro ao criar tabela:', err.message);
    } else {
      console.log('✅ Tabela "musicas_EnzoB" pronta!');
    }
  });
});

// ─── Rotas da API ──────────────────────────────────────────

// GET /api/musicas_EnzoB → lista todas as músicas
app.get('/api/musicas_EnzoB', (req, res) => {
  db.query('SELECT * FROM musicas_EnzoB ORDER BY criado_em DESC', (err, results) => {
    if (err) return res.status(500).json({ erro: 'Erro ao buscar músicas.' });
    res.json(results);
  });
});

// POST /api/musicas_EnzoB → cadastra nova música
app.post('/api/musicas_EnzoB', (req, res) => {
  const { titulo, artista, genero, ano } = req.body;

  if (!titulo || !artista) {
    return res.status(400).json({ erro: 'Título e artista são obrigatórios.' });
  }

  const sql = 'INSERT INTO musicas_EnzoB (titulo, artista, genero, ano) VALUES (?, ?, ?, ?)';
  db.query(sql, [titulo, artista, genero || null, ano || null], (err, result) => {
    if (err) return res.status(500).json({ erro: 'Erro ao cadastrar música.' });
    res.status(201).json({ id: result.insertId, titulo, artista, genero, ano });
  });
});

// DELETE /api/musicas_EnzoB/:id → remove uma música
app.delete('/api/musicas_EnzoB/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM musicas_EnzoB WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ erro: 'Erro ao remover música.' });
    res.json({ mensagem: 'Música removida com sucesso.' });
  });
});

// ─── Inicia o servidor ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`🎵 Cadastrar: http://localhost:${PORT}/cadastro.html`);
  console.log(`📋 Lista:     http://localhost:${PORT}/lista.html`);
});