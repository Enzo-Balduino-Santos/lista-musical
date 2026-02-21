const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Arquivo que funciona como banco de dados
const DB_FILE = path.join(__dirname, 'musicas.json');

// Garante que o arquivo existe
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

// ─── Middlewares ───────────────────────────────────────────
app.use(cors());                          // Libera acesso de outras origens
app.use(express.json());                  // Permite ler JSON no body das requisições
app.use(express.static('public'));        // Serve os arquivos HTML/CSS/JS da pasta public

// ─── Funções auxiliares ────────────────────────────────────
function lerMusicas() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function salvarMusicas(musicas) {
  fs.writeFileSync(DB_FILE, JSON.stringify(musicas, null, 2));
}

// ─── Rotas da API ──────────────────────────────────────────

// GET /api/musicas → retorna todas as músicas
app.get('/api/musicas', (req, res) => {
  const musicas = lerMusicas();
  res.json(musicas);
});

// POST /api/musicas → cadastra uma nova música
app.post('/api/musicas', (req, res) => {
  const { titulo, artista, genero, ano } = req.body;

  if (!titulo || !artista) {
    return res.status(400).json({ erro: 'Título e artista são obrigatórios.' });
  }

  const novaMusica = {
    id: Date.now(),
    titulo,
    artista,
    genero: genero || '',
    ano: ano || '',
  };

  const musicas = lerMusicas();
  musicas.push(novaMusica);
  salvarMusicas(musicas);

  res.status(201).json(novaMusica);
});

// DELETE /api/musicas/:id → remove uma música pelo ID
app.delete('/api/musicas/:id', (req, res) => {
  const id = parseInt(req.params.id);
  let musicas = lerMusicas();
  musicas = musicas.filter(m => m.id !== id);
  salvarMusicas(musicas);
  res.json({ mensagem: 'Música removida com sucesso.' });
});

// ─── Inicia o servidor ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Servidor rodando em http://localhost:${PORT}`);
  console.log(`🎵 Cadastrar músicas: http://localhost:${PORT}/cadastro.html`);
  console.log(`📋 Ver músicas:       http://localhost:${PORT}/lista.html`);
});