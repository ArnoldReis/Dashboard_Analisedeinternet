// Tipos TypeScript para o Sistema de Monitoramento de Internet

export interface Metric {
    id?: number;
    timestamp: string;
    target: 'gateway' | 'dns' | 'google' | 'cloudflare';
    target_ip: string;
    latency_ms: number | null;
    packet_loss: number;
    is_alive: boolean;
    error_message?: string;
}

export interface Event {
    id?: number;
    timestamp: string;
    event_type: 'outage_start' | 'outage_end' | 'high_latency' | 'recovery' | 'status_change' | 'target_down' | 'target_up';
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    duration_seconds?: number;
    resolved: boolean;
}

export interface DailyStats {
    id?: number;
    date: string;
    avg_latency_ms: number;
    max_latency_ms: number;
    min_latency_ms: number;
    packet_loss_percent: number;
    uptime_percent: number;
    outage_count: number;
    total_outage_seconds: number;
}

export interface PingResult {
    target: string;
    target_ip: string;
    latency_ms: number | null;
    packet_loss: number;
    is_alive: boolean;
    error_message?: string;
}

export interface LatestMetricsResponse {
    timestamp: string;
    measurements: {
        target: string;
        target_ip: string;
        latency_ms: number | null;
        packet_loss: number;
        is_alive: boolean;
    }[];
    overall_status: 'healthy' | 'degraded' | 'offline';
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

export interface WebSocketMessage {
    type: 'measurement' | 'status_change' | 'critical_event';
    data: unknown;
}

export type OverallStatus = 'healthy' | 'degraded' | 'offline';
