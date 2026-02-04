import { FastifyInstance } from 'fastify';
import { getLatestMetrics, getMetricsHistory, getStats, getEvents } from '../database/repository.js';
import { getLatestResults } from '../services/poller.js';

export async function metricsRoutes(fastify: FastifyInstance) {
    // GET /api/metrics/latest - Métricas em tempo real
    fastify.get('/api/metrics/latest', async (request, reply) => {
        const { results, status } = getLatestResults();

        if (results.length === 0) {
            // Fallback para banco se não houver cache
            const dbMetrics = getLatestMetrics();
            return {
                timestamp: new Date().toISOString(),
                measurements: dbMetrics.map(m => ({
                    target: m.target,
                    target_ip: m.target_ip,
                    latency_ms: m.latency_ms,
                    packet_loss: m.packet_loss,
                    is_alive: m.is_alive
                })),
                overall_status: 'healthy'
            };
        }

        return {
            timestamp: new Date().toISOString(),
            measurements: results.map(r => ({
                target: r.target,
                target_ip: r.target_ip,
                latency_ms: r.latency_ms,
                packet_loss: r.packet_loss,
                is_alive: r.is_alive
            })),
            overall_status: status
        };
    });

    // GET /api/metrics/history - Histórico de métricas
    fastify.get('/api/metrics/history', async (request, reply) => {
        const { hours = '6', target = 'all' } = request.query as { hours?: string; target?: string };
        const hoursNum = Math.min(Math.max(parseInt(hours) || 6, 1), 168);

        const metrics = getMetricsHistory(hoursNum, target);

        // Agrupa por timestamp para o gráfico
        const groupedData: Record<string, any> = {};
        metrics.forEach(m => {
            const timeKey = m.timestamp.substring(0, 19); // Agrupa por segundo
            if (!groupedData[timeKey]) {
                groupedData[timeKey] = { timestamp: m.timestamp };
            }
            groupedData[timeKey][m.target] = m.latency_ms;
        });

        return {
            period: `${hoursNum}h`,
            data: Object.values(groupedData)
        };
    });

    // GET /api/stats - Estatísticas agregadas
    fastify.get('/api/stats', async (request, reply) => {
        const { period = '24h' } = request.query as { period?: string };
        const hours = parseInt(period) || 24;

        const stats = getStats(hours);

        return {
            period,
            summary: stats
        };
    });

    // GET /api/events - Eventos (quedas e alertas)
    fastify.get('/api/events', async (request, reply) => {
        const { limit = '50', severity = 'all' } = request.query as { limit?: string; severity?: string };
        const limitNum = Math.min(parseInt(limit) || 50, 100);

        const events = getEvents(limitNum, severity);

        return { events };
    });
}
