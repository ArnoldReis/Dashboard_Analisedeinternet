import { getDb } from '../config/database.js';
import { Metric, Event } from '../types/index.js';

/**
 * Busca as métricas mais recentes (uma por target)
 */
export function getLatestMetrics(): Metric[] {
  const db = getDb();
  const stmt = db.prepare(`
    SELECT m.*
    FROM metrics m
    INNER JOIN (
      SELECT target, MAX(id) as max_id
      FROM metrics
      GROUP BY target
    ) latest ON m.id = latest.max_id
    ORDER BY m.target
  `);

  const results: Metric[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as any;
    results.push({
      id: row.id,
      timestamp: row.timestamp,
      target: row.target,
      target_ip: row.target_ip,
      latency_ms: row.latency_ms,
      packet_loss: row.packet_loss,
      is_alive: Boolean(row.is_alive),
      error_message: row.error_message
    });
  }
  stmt.free();
  return results;
}

/**
 * Busca histórico de métricas
 */
export function getMetricsHistory(hours: number, target?: string): Metric[] {
  const db = getDb();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

  let query = `SELECT * FROM metrics WHERE timestamp > ?`;
  const params: any[] = [since];

  if (target && target !== 'all') {
    query += ` AND target = ?`;
    params.push(target);
  }
  query += ` ORDER BY timestamp ASC`;

  const stmt = db.prepare(query);
  stmt.bind(params);

  const results: Metric[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as any;
    results.push({
      id: row.id,
      timestamp: row.timestamp,
      target: row.target,
      target_ip: row.target_ip,
      latency_ms: row.latency_ms,
      packet_loss: row.packet_loss,
      is_alive: Boolean(row.is_alive),
      error_message: row.error_message
    });
  }
  stmt.free();
  return results;
}

/**
 * Calcula estatísticas do período
 */
export function getStats(hours: number) {
  const db = getDb();
  const since = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();

  const stmt = db.prepare(`
    SELECT 
      AVG(latency_ms) as avg_latency,
      MAX(latency_ms) as max_latency,
      AVG(packet_loss) as avg_packet_loss,
      SUM(CASE WHEN is_alive = 1 THEN 1 ELSE 0 END) * 100.0 / COUNT(*) as uptime
    FROM metrics
    WHERE timestamp > ? AND latency_ms IS NOT NULL
  `);
  stmt.bind([since]);

  let result = { avg_latency: 0, max_latency: 0, avg_packet_loss: 0, uptime: 100 };
  if (stmt.step()) {
    const row = stmt.getAsObject() as any;
    result = {
      avg_latency: row.avg_latency || 0,
      max_latency: row.max_latency || 0,
      avg_packet_loss: row.avg_packet_loss || 0,
      uptime: row.uptime || 100
    };
  }
  stmt.free();

  return {
    avg_latency_ms: Math.round(result.avg_latency * 10) / 10,
    max_latency_ms: result.max_latency || 0,
    packet_loss_percent: Math.round(result.avg_packet_loss * 100) / 100,
    uptime_percent: Math.round(result.uptime * 100) / 100,
    outage_count: 0,
    total_outage_minutes: 0
  };
}

/**
 * Busca eventos recentes
 */
export function getEvents(limit: number = 50, severity?: string): Event[] {
  const db = getDb();

  let query = `SELECT * FROM events`;
  const params: any[] = [];

  if (severity && severity !== 'all') {
    query += ` WHERE severity = ?`;
    params.push(severity);
  }
  query += ` ORDER BY timestamp DESC LIMIT ?`;
  params.push(limit);

  const stmt = db.prepare(query);
  stmt.bind(params);

  const results: Event[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as any;
    results.push({
      id: row.id,
      timestamp: row.timestamp,
      event_type: row.event_type,
      severity: row.severity,
      description: row.description,
      duration_seconds: row.duration_seconds,
      resolved: Boolean(row.resolved)
    });
  }
  stmt.free();
  return results;
}

/**
 * Insere uma métrica
 */
export function insertMetric(metric: Omit<Metric, 'id'>) {
  const db = getDb();
  db.run(`
    INSERT INTO metrics (timestamp, target, target_ip, latency_ms, packet_loss, is_alive, error_message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    metric.timestamp,
    metric.target,
    metric.target_ip,
    metric.latency_ms,
    metric.packet_loss,
    metric.is_alive ? 1 : 0,
    metric.error_message || null
  ]);
}

/**
 * Insere um evento
 */
export function insertEvent(event: Omit<Event, 'id'>) {
  const db = getDb();
  db.run(`
    INSERT INTO events (timestamp, event_type, severity, description, duration_seconds, resolved)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    event.timestamp,
    event.event_type,
    event.severity,
    event.description,
    event.duration_seconds || null,
    event.resolved ? 1 : 0
  ]);
}
