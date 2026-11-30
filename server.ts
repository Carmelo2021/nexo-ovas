import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createMongoAtlasRouter, getMongoDatabase, getMaskedClusterHost } from './src/server/mongoAtlasService';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Mount MongoDB Atlas NoSQL API
app.use('/api/nosql', createMongoAtlasRouter());

// Serve static production build if dist/ exists
const distPath = path.resolve(import.meta.dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (_req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`[NexoOVA Server] Escuchando en http://0.0.0.0:${PORT}`);
  try {
    await getMongoDatabase();
    console.log(
      `[MongoDB Atlas] Conectado de forma segura al cluster ${getMaskedClusterHost()}`
    );
  } catch (err) {
    console.error(
      '[MongoDB Atlas] Advertencia de conexión inicial:',
      err instanceof Error ? err.message : err
    );
  }
});
