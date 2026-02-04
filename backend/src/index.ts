import 'dotenv/config';
import { buildServer } from './server.js';
import { initDatabase } from './config/database.js';
import { initializeTargets, startPolling } from './services/poller.js';

const PORT = parseInt(process.env.PORT || '3001');
const POLL_INTERVAL = parseInt(process.env.POLL_INTERVAL_MS || '5000');

async function main() {
    console.log('========================================');
    console.log('  📡 Monitor de Internet - v1.0.0');
    console.log('========================================');

    try {
        // Inicializa o banco de dados
        await initDatabase();

        // Inicializa detecção de rede
        await initializeTargets();

        // Build e inicia o servidor
        const server = await buildServer();

        await server.listen({ port: PORT, host: '0.0.0.0' });
        console.log(`[Server] API rodando em http://localhost:${PORT}`);
        console.log(`[Server] WebSocket disponível em ws://localhost:${PORT}/ws`);

        // Inicia o polling de métricas
        startPolling(POLL_INTERVAL);

        console.log('========================================');
        console.log('  ✅ Sistema iniciado com sucesso!');
        console.log('========================================');

    } catch (error) {
        console.error('[Fatal] Erro ao iniciar:', error);
        process.exit(1);
    }
}

main();
