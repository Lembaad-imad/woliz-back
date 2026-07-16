import fp from 'fastify-plugin';
import { buildDb } from '../models/index.js';


export default fp(async function dbPlugin(fastify) {
  const db = buildDb();

  try {
    await db.sequelize.authenticate();
    fastify.log.info('Connexion base de données établie.');
  } catch (err) {
    fastify.log.error({ err }, 'Impossible de se connecter à la base de données.');
    throw err;
  }

  fastify.decorate('db', db);

  fastify.addHook('onClose', async (instance) => {
    await instance.db.sequelize.close();
  });
});
