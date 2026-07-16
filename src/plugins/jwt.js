import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';


export default fp(async function jwtPlugin(fastify) {
  fastify.register(fastifyJwt, {
    secret: process.env.JWT_SECRET || 'change-me-access-secret',
    sign: {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    },
  });
});
