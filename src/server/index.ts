/**
 * @fileoverview Production entry point for the application server.
 *
 * Loads environment variables via `@dotenvx/dotenvx`, establishes the MongoDB
 * connection, mounts the client, and starts the HTTP listener. Exits with
 * code 1 on startup failure so container orchestrators can detect
 * and restart the process. Invoked via `npm start` or `npm run dev`.
 */

import '@dotenvx/dotenvx/config';
import mongoose from 'mongoose';
import { app } from './api.js';
import { mountClient } from './client.js';
import { config } from './config.js';
import { startScheduler } from './jobs/scheduler.js';

mongoose
  .connect(config.mongoUri)
  .then(async () => {
    await mountClient(app);
    // Vite's dev server must not be reachable from the network.
    const server = config.isDev
      ? app.listen(config.port, 'localhost')
      : app.listen(config.port);

    server.on('listening', () => {
      console.log(`Tenure running at ${config.appUrl}`);
      startScheduler();
    });

    server.on('error', (err: NodeJS.ErrnoException) => {
      console.error('HTTP server error:', err);
      process.exit(1);
    });
  })
  .catch((err: unknown) => {
    console.error('Startup failed:', err);
    process.exit(1);
  });
