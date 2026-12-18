import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import express from 'express';
// @ts-ignore - runtime ESM server module
import { createScannerRouter } from './server/scannerApp.mjs';

function accessibilityScannerPlugin() {
  const apiApp = express();
  apiApp.use('/api', createScannerRouter());

  return {
    name: 'public-accessibility-scanner-api',
    configureServer(server: { middlewares: { use: (fn: unknown) => void } }) {
      server.middlewares.use(apiApp);
    },
    configurePreviewServer(server: { middlewares: { use: (fn: unknown) => void } }) {
      server.middlewares.use(apiApp);
    },
  };
}

export default defineConfig({
  plugins: [react(), accessibilityScannerPlugin()],
});
