import { getMetadataArgsStorage, useExpressServer } from 'routing-controllers';

import { config } from '@/config';
import { Logger } from '@/lib/logger';
import { Container } from 'typedi';

import express, { type Application } from 'express';
import type { MicroframeworkLoader, MicroframeworkSettings } from 'microframework-w3tec';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import ms from 'ms';
import { RedirectService } from '@/api/redirect/redirect.service';

export const expressLoader: MicroframeworkLoader = (settings: MicroframeworkSettings | undefined) => {
  const log = new Logger(expressLoader.name);

  if (settings) {
    const app: Application = express();

    app.use(helmet());

    app.use(
      compression({
        filter: (req, res) => {
          if (req.path.includes('/files/')) {
            return false;
          }
          return compression.filter(req, res);
        },
      }),
    );

    app.use(
      rateLimit({
        windowMs: ms('1m'),
        limit: 100,
        standardHeaders: 'draft-7',
        legacyHeaders: false,
        message: {
          success: false,
          error: {
            status: 429,
            message: 'Too many requests, please try again later',
          },
        },
      }),
    );

    useExpressServer(app, {
      cors: {
        origin: config.security.corsOrigin,
        methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
      },
      classTransformer: true,
      routePrefix: config.app.apiPrefix,
      defaultErrorHandler: false,

      controllers: config.app.dirs.controllers,
      middlewares: config.app.dirs.middlewares,
      interceptors: config.app.dirs.interceptors,
    });

    const storage = getMetadataArgsStorage();
    storage.controllers.forEach((controller) => {
      log.info(`${controller.target.name} was registered on ${controller.route}`);
    });

    app.get('/status', (_req, res) => {
      res.status(200).end();
    });
    app.head('/status', (_req, res) => {
      res.status(200).end();
    });

    const redirectService = Container.get(RedirectService);
    app.get('/:slug', async (req, res, next) => {
      const { slug } = req.params;

      log.info(`${expressLoader.name} Resolving slug: ${slug}`);

      // fall-first to 404
      if (!/^[a-zA-Z0-9]{6,12}$/.test(slug)) {
        return next();
      }

      try {
        log.info(`${expressLoader.name} Resolving slug: ${slug}`);
        const { originalUrl } = await redirectService.resolveSlug(req.params.slug);
        res.redirect(301, originalUrl);
      } catch (err) {
        next(err);
      }
    });

    const server = app.listen(config.app.port, () => {});

    settings.setData('express_server', server);
    settings.setData('express_app', app);
  }
};
