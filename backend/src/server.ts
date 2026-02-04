import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import { metricsRoutes } from './routes/metrics.js';
import { websocketSetup } from './websocket/server.js';

export async function buildServer() {
    const fastify = Fastify({
        logger: true
    });

    // Plugins
    await fastify.register(cors, {
        origin: true, // Permite qualquer origem em desenvolvimento
        methods: ['GET', 'POST', 'PUT', 'DELETE']
    });

    await fastify.register(websocket);

    // Rotas
    await fastify.register(metricsRoutes);
    await fastify.register(websocketSetup);

    // Health check
    fastify.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

    return fastify;
}
