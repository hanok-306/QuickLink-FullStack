import { Router } from 'express';
import { ZodError } from 'zod';
import { LinkService } from './service.js';
import { createLinkSchema } from './validation.js';
import { AppError } from './errors.js';

export function makeRoutes(service: LinkService) {
  const router = Router();
  router.get('/links', async (_req, res, next) => { try { res.json({ links: await service.list() }); } catch (e) { next(e); } });
  router.post('/links', async (req, res, next) => {
    try {
      const input = createLinkSchema.parse(req.body);
      const link = await service.create(input.url, input.customCode);
      res.status(201).json({ link });
    } catch (e) {
      if (e instanceof ZodError) return next(new AppError(400, 'VALIDATION_ERROR', 'Please check the submitted details.', e.issues.map(issue => issue.message)));
      next(e);
    }
  });
  router.get('/links/:code', async (req, res, next) => { try { res.json({ link: await service.getByCode(req.params.code) }); } catch (e) { next(e); } });
  router.delete('/links/:id', async (req, res, next) => { try { await service.remove(req.params.id); res.status(204).send(); } catch (e) { next(e); } });
  router.get('/r/:code', async (req, res, next) => { try { const link = await service.trackAndGet(req.params.code); res.redirect(302, link.originalUrl); } catch (e) { next(e); } });
  return router;
}
