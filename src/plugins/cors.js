import fp from 'fastify-plugin';
import cors from '@fastify/cors';

export default fp(async function corsPlugin(fastify) {
  const origin = process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true;

  fastify.register(cors, {
    origin,
    credentials: true,
  });
});
