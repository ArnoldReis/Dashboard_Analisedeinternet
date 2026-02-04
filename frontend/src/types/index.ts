// Tipos para o Frontend do Monitor de Internet

export interface Measurement {
    target: string;
    target_ip: string;
    latency_ms: number | null;
    packet_loss: number;
    is_alive: boolean;
}

export interface LatestMetricsResponse {
    timestamp: string;
    measurements: Measurement[];
    overall_status: 'healthy' | 'degraded' | 'offline';
}

export interface HistoryDataPoint {
    timestamp: string;
    gateway?: number;
    dns?: number;
    google?: number;
    cloudflare?: number;
}

export interface StatsResponse {
    period: string;
    summary: {
        avg_latency_ms: number;
        max_latency_ms: number;
        packet_loss_percent: number;
        uptime_percent: number;
        outage_count: number;
        total_outage_minutes: number;
    };
}

export interface Event {
    id: number;
    timestamp: string;
    event_type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    duration_seconds?: number;
    resolved: boolean;
}

export interface WebSocketMessage {
    type: 'measurement' | 'status_change' | 'critical_event' | 'connected';
    data: unknown;
}
