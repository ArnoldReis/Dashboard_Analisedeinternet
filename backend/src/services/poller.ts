import ping from 'ping';
import { PingResult, OverallStatus } from '../types/index.js';
import { detectGateway, detectDNS, checkNetworkChange } from './network-utils.js';
import { insertMetric, insertEvent } from '../database/repository.js';
import { saveDatabase } from '../config/database.js';

// Alvos de monitoramento
const TARGETS = {
    gateway: { name: 'gateway', ip: '', critical: false },
    dns: { name: 'dns', ip: '', critical: true },
    google: { name: 'google', ip: '8.8.8.8', critical: true },
    cloudflare: { name: 'cloudflare', ip: '1.1.1.1', critical: true }
};

// Estado do sistema
let currentStatus: OverallStatus = 'healthy';
let lastResults: PingResult[] = [];
let wsClients: Set<any> = new Set();
let previousFailedTargets: string[] = [];
let pollCycleCount = 0;
let consecutiveGatewayFailures = 0;

/**
 * Registra clientes WebSocket para broadcast
 */
export function registerWSClient(client: any) {
    wsClients.add(client);
    client.on('close', () => wsClients.delete(client));
}

/**
 * Envia mensagem para todos os clientes WebSocket
 */
function broadcast(message: object) {
    const data = JSON.stringify(message);
    wsClients.forEach(client => {
        if (client.readyState === 1) {
            client.send(data);
        }
    });
}

/**
 * Executa ping em um host
 */
async function pingHost(host: string): Promise<{ alive: boolean; time: number | null }> {
    if (!host) {
        return { alive: false, time: null };
    }

    try {
        const res = await ping.promise.probe(host, {
            timeout: 3, // Reduzido para 3 segundos para detectar mais rápido
            min_reply: 1
        });
        return {
            alive: res.alive,
            time: res.alive ? parseFloat(res.time as string) : null
        };
    } catch (error) {
        console.error(`[Ping] Erro ao pingar ${host}:`, error);
        return { alive: false, time: null };
    }
}

/**
 * Inicializa os IPs dinâmicos (gateway e DNS)
 */
export async function initializeTargets() {
    console.log('[Poller] Detectando gateway e DNS...');
    TARGETS.gateway.ip = await detectGateway();
    TARGETS.dns.ip = await detectDNS();
    console.log(`[Poller] Gateway: ${TARGETS.gateway.ip}`);
    console.log(`[Poller] DNS: ${TARGETS.dns.ip}`);
}

/**
 * Re-detecta o gateway se necessário (quando há falhas ou mudança de rede)
 */
async function checkAndUpdateGateway() {
    const { changed, newGateway } = await checkNetworkChange(TARGETS.gateway.ip);
    if (changed) {
        console.log(`[Poller] ⚡ Gateway mudou: ${TARGETS.gateway.ip} → ${newGateway}`);
        TARGETS.gateway.ip = newGateway;
        // Re-detectar DNS também
        TARGETS.dns.ip = await detectDNS();
        console.log(`[Poller] DNS atualizado: ${TARGETS.dns.ip}`);

        // Registrar evento de mudança de rede
        insertEvent({
            timestamp: new Date().toISOString(),
            event_type: 'status_change',
            severity: 'low',
            description: `Rede alterada - novo gateway: ${newGateway}`,
            resolved: true
        });
    }
}

/**
 * Executa uma rodada completa de testes
 */
export async function runPollCycle(): Promise<PingResult[]> {
    pollCycleCount++;

    // A cada 12 ciclos (~1 minuto) ou após 3 falhas consecutivas do gateway, re-verificar a rede
    if (pollCycleCount % 12 === 0 || consecutiveGatewayFailures >= 3) {
        await checkAndUpdateGateway();
        if (consecutiveGatewayFailures >= 3) {
            consecutiveGatewayFailures = 0;
        }
    }

    const timestamp = new Date().toISOString();
    const results: PingResult[] = [];
    const failedTargets: string[] = [];

    console.log(`\n[Poll] ─── Ciclo ${new Date().toLocaleTimeString('pt-BR')} ───`);

    for (const [key, target] of Object.entries(TARGETS)) {
        const { alive, time } = await pingHost(target.ip);

        // Log de cada ping
        const status = alive ? `✓ ${time}ms` : '✗ FALHOU';
        console.log(`[Poll] ${target.name.padEnd(12)} (${target.ip.padEnd(15)}) → ${status}`);

        const result: PingResult = {
            target: target.name,
            target_ip: target.ip,
            latency_ms: time,
            packet_loss: alive ? 0 : 100,
            is_alive: alive,
            error_message: alive ? undefined : 'Timeout ou host inacessível'
        };

        results.push(result);

        if (!alive) {
            failedTargets.push(target.name);
        }

        // Salva no banco
        insertMetric({
            timestamp,
            target: result.target as any,
            target_ip: result.target_ip,
            latency_ms: result.latency_ms,
            packet_loss: result.packet_loss,
            is_alive: result.is_alive,
            error_message: result.error_message
        });
    }

    // Salva o banco
    saveDatabase();

    // Determina status geral baseado nos alvos críticos (internet)
    const criticalTargets = Object.entries(TARGETS)
        .filter(([_, t]) => t.critical)
        .map(([k, _]) => k);

    const criticalResults = results.filter(r =>
        criticalTargets.includes(r.target)
    );

    const allCriticalAlive = criticalResults.every(r => r.is_alive);
    const someCriticalAlive = criticalResults.some(r => r.is_alive);
    const gatewayAlive = results.find(r => r.target === 'gateway')?.is_alive ?? false;

    // Rastrear falhas consecutivas do gateway para re-detectar rede
    if (!gatewayAlive) {
        consecutiveGatewayFailures++;
        console.log(`[Poll] ⚠️ Gateway falhou (${consecutiveGatewayFailures}x consecutivas)`);
    } else {
        consecutiveGatewayFailures = 0;
    }

    const avgLatency = results
        .filter(r => r.latency_ms !== null)
        .reduce((sum, r) => sum + (r.latency_ms || 0), 0) /
        results.filter(r => r.latency_ms !== null).length || 0;

    let newStatus: OverallStatus;
    let statusDescription = '';

    if (!gatewayAlive) {
        // Nem o gateway responde - problema local
        newStatus = 'offline';
        statusDescription = 'Conexão local perdida (gateway não responde)';
    } else if (!someCriticalAlive) {
        // Gateway OK mas nenhum alvo de internet responde
        newStatus = 'offline';
        statusDescription = 'Sem acesso à internet (gateway OK, mas DNS/Google/Cloudflare não respondem)';
    } else if (!allCriticalAlive) {
        // Alguns alvos de internet não respondem
        newStatus = 'degraded';
        statusDescription = `Conexão instável (${failedTargets.join(', ')} não responde)`;
    } else if (avgLatency > 100) {
        // Alta latência
        newStatus = 'degraded';
        statusDescription = `Latência alta (média: ${avgLatency.toFixed(0)}ms)`;
    } else {
        newStatus = 'healthy';
        statusDescription = 'Conexão estável';
    }

    console.log(`[Poll] Status: ${newStatus.toUpperCase()} - ${statusDescription}`);

    // Notifica mudança de status
    if (newStatus !== currentStatus) {
        console.log(`[Poll] ⚠️ MUDANÇA DE STATUS: ${currentStatus} → ${newStatus}`);

        const statusEvent = {
            type: 'status_change',
            data: {
                previous: currentStatus,
                current: newStatus,
                description: statusDescription,
                timestamp
            }
        };
        broadcast(statusEvent);

        const severity = newStatus === 'offline' ? 'critical' :
            newStatus === 'degraded' ? 'high' : 'low';

        insertEvent({
            timestamp,
            event_type: 'status_change',
            severity: severity as any,
            description: statusDescription,
            resolved: newStatus === 'healthy'
        });

        currentStatus = newStatus;
    }

    // Detecta novos alvos que falharam (para eventos individuais)
    const newlyFailed = failedTargets.filter(t => !previousFailedTargets.includes(t));
    const newlyRecovered = previousFailedTargets.filter(t => !failedTargets.includes(t));

    for (const target of newlyFailed) {
        console.log(`[Poll] ❌ ${target} ficou offline`);
        insertEvent({
            timestamp,
            event_type: 'target_down',
            severity: 'high',
            description: `${target} não está respondendo`,
            resolved: false
        });
    }

    for (const target of newlyRecovered) {
        console.log(`[Poll] ✅ ${target} voltou online`);
        insertEvent({
            timestamp,
            event_type: 'target_up',
            severity: 'low',
            description: `${target} voltou a responder`,
            resolved: true
        });
    }

    previousFailedTargets = [...failedTargets];

    // Broadcast das medições
    broadcast({
        type: 'measurement',
        data: {
            timestamp,
            measurements: results,
            overall_status: newStatus
        }
    });

    lastResults = results;
    return results;
}

/**
 * Retorna os últimos resultados
 */
export function getLatestResults(): { results: PingResult[]; status: OverallStatus } {
    return { results: lastResults, status: currentStatus };
}

/**
 * Inicia o loop de polling
 */
export function startPolling(intervalMs: number = 5000) {
    console.log(`[Poller] Iniciando monitoramento a cada ${intervalMs}ms`);
    runPollCycle();
    setInterval(runPollCycle, intervalMs);
}
