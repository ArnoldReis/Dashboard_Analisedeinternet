import { FastifyInstance } from 'fastify';
import { registerWSClient } from '../services/poller.js';

export async function websocketSetup(fastify: FastifyInstance) {
    fastify.get('/ws', { websocket: true }, (connection, request) => {
        console.log('[WS] Cliente conectado');

        // Registra o cliente para receber broadcasts
        registerWSClient(connection.socket);

        // Envia mensagem de boas-vindas
        connection.socket.send(JSON.stringify({
            type: 'connected',
            data: { message: 'Conectado ao servidor de monitoramento' }
        }));

        // Handler de mensagens do cliente (se necessário)
        connection.socket.on('message', (message: Buffer) => {
            try {
                const data = JSON.parse(message.toString());
                console.log('[WS] Mensagem recebida:', data);
            } catch (e) {
                // Ignora mensagens inválidas
            }
        });

        connection.socket.on('close', () => {
            console.log('[WS] Cliente desconectado');
        });
    });
}
