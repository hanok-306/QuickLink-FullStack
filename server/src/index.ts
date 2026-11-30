import express, { type ErrorRequestHandler } from 'express';
import cors from 'cors';
import { JsonLinkStore } from './store.js';
import { LinkService } from './service.js';
import { makeRoutes } from './routes.js';
import { AppError } from './errors.js';

const app = express();
const port = Number(process.env.PORT ?? 4000);
const service = new LinkService(new JsonLinkStore());
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'QuickLink API' }));
app.use('/api', makeRoutes(service));
app.get('/r/:code', async (req, res, next) => { try { const link = await service.trackAndGet(req.params.code); res.redirect(302, link.originalUrl); } catch (error) { next(error); } });
app.use((_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found.' } }));
const errors: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) { res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Request body contains invalid JSON.' } }); return; }
  if (error instanceof AppError) { res.status(error.status).json({ error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } }); return; }
  console.error(error);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' } });
};
app.use(errors);
const server = app.listen(port, () => {
  console.log(`QuickLink API listening on http://localhost:${port}`);
});

server.on('error', (error: NodeJS.ErrnoException) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use.`);
    console.error('Stop the existing process or change the PORT environment variable.');
    process.exit(1);
  }

  throw error;
});
