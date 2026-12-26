/**
 * @fileoverview Serves the React client: Vite middleware in development, the built bundle otherwise.
 */

import path from 'node:path';
import express, { type Express } from 'express';
import { config } from './config.js';

/** Mounts the client after the API so `/api` routes always win. */
export async function mountClient(app: Express): Promise<void> {
  if (config.isDev) {
    const { createServer } = await import('vite');
    const vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
    return;
  }

  const root = path.resolve(import.meta.dirname, '../client');
  app.use(express.static(root));
  app.get('/{*path}', (_req, res) => {
    res.sendFile(path.join(root, 'index.html'));
  });
}
