import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, 'dist');
const indexHtml = path.join(distDir, 'index.html');

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.static(distDir));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('*', (_req, res) => {
  if (fs.existsSync(indexHtml)) {
    res.sendFile(indexHtml);
    return;
  }
  res.status(503).send('Application build not found. Run "npm run build" first.');
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Quiz Master server listening on http://0.0.0.0:${port}`);
});
