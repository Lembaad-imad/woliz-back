import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

export default fp(async function swaggerPlugin(fastify) {
  fastify.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: {
        title: 'Woliz Stock API',
        description: 'API de gestion de stock partenaires - catalogue produits temporel, partenaires/villes/zones, authentification JWT.',
        version: '2.0.0',
      },
      servers: [{ url: '/api' }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  fastify.register(swaggerUi, {
    routePrefix: '/docs',
  });
});
