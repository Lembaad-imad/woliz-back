import 'dotenv/config';
import Fastify from 'fastify';
import sensible from '@fastify/sensible';

import corsPlugin from './src/plugins/cors.js';
import jwtPlugin from './src/plugins/jwt.js';
import swaggerPlugin from './src/plugins/swagger.js';
import dbPlugin from './src/plugins/db.js';
import openapiGlue from "fastify-openapi-glue";
import authController from './src/modules/auth/controllers/auth.controller.js';
import partenaireController from './src/modules/partenaire/controllers/partenaire.controller.js'
import productController from './src/modules/product/controllers/product.controller.js'
import { initQueueSystem } from "./src/bootstrap/queues.bootstrap.js";
import { AppError } from './src/shared/utils/response.js';
import logsRoutes from './src/routes/logs.routes.js';
const isDev = (process.env.NODE_ENV || 'development') !== 'production';

const fastify = Fastify({
  logger: isDev
    ? { transport: { target: 'pino-pretty', options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' } } }
    : true,
  trustProxy: true,
  ajv: {
    customOptions: {
      strict: false,
    },
  },
});

fastify.setErrorHandler((error, req, reply) => {
  if (error instanceof AppError) {
    return reply.code(error.statusCode).send({ error: error.message, code: error.code });
  }

  if (error.validation) {
    return reply.code(400).send({ error: 'Requête invalide.', details: error.validation });
  }

  if (error.name === 'SequelizeUniqueConstraintError') {
    return reply.code(409).send({ error: 'Cette entrée existe déjà.' });
  }

  if (error.name === 'SequelizeValidationError') {
    return reply.code(400).send({ error: error.errors?.[0]?.message || 'Erreur de validation.' });
  }

  req.log.error({ err: error }, 'Erreur non gérée');
  const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
  return reply.code(statusCode).send({ error: statusCode === 500 ? 'Erreur interne du serveur.' : error.message });
});

fastify.setNotFoundHandler((req, reply) => {
  return reply.code(404).send({ error: 'Route introuvable.' });
});

async function main() {
  await fastify.register(sensible);
  await fastify.register(corsPlugin);
  await fastify.register(jwtPlugin);
  await fastify.register(swaggerPlugin);
  await fastify.register(dbPlugin);
  await fastify.register(logsRoutes, { prefix: '/api' });
  await initQueueSystem(fastify.db); 

  const serviceHandlers = { ...authController, ...partenaireController, ...productController };
  await fastify.register(openapiGlue, {
    specification: "./openapi.yaml",
    serviceHandlers,
    prefix: "/api",
  });

  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '0.0.0.0';

  await fastify.listen({ port, host });
  fastify.log.info(`Documentation Swagger disponible sur http://${host}:${port}/docs`);
}

main().catch((err) => {
  fastify.log.error(err);
  process.exit(1);
});
