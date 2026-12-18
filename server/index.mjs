import express from 'express';
import path from 'node:path';
import { createScannerRouter } from './scannerApp.mjs';

const app = express();
const PORT = Number(process.env.PORT) || 8787;

app.use('/api', createScannerRouter());

// Also serve built frontend dist & sample public sites when running standalone preview server
const distDir = path.resolve(process.cwd(), 'dist');
app.use(express.static(distDir));

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Public Accessibility Scanner Backend running on http://127.0.0.1:${PORT}`);
});
