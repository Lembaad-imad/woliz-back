import { pollLogger } from "../shared/utils/logBuffer.js";

export default async function logsRoutes(fastify, opts) {
  fastify.get('/logs/recent', async (request) => {
    const limit = parseInt(request.query.limit) || 200;
    return pollLogger.getRecent(limit);
  });

  fastify.get('/logs/stream', (request, reply) => {
    reply.hijack();

    reply.raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': request.headers.origin || '*',
    });

    pollLogger.getRecent(50).forEach(entry => {
      reply.raw.write(`data: ${JSON.stringify(entry)}\n\n`);
    });

    const unsubscribe = pollLogger.onLog((entry) => {
      reply.raw.write(`data: ${JSON.stringify(entry)}\n\n`);
    });

    request.raw.on('close', () => {
      unsubscribe();
      reply.raw.end();
    });
  });
}