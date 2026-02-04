import { useState, useEffect, useCallback } from 'react';
import { LatestMetricsResponse, HistoryDataPoint, StatsResponse, Event } from '../types';

const API_BASE = '/api';

export function useMetrics() {
    const [latest, setLatest] = useState<LatestMetricsResponse | null>(null);
    const [history, setHistory] = useState<HistoryDataPoint[]>([]);
    const [stats, setStats] = useState<StatsResponse | null>(null);
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchLatest = useCallback(async () => {
        try {
            const res = await fetch(`${API_BASE}/metrics/latest`);
            if (!res.ok) throw new Error('Erro ao buscar métricas');
            const data = await res.json();
            setLatest(data);
        } catch (e) {
            setError((e as Error).message);
        }
    }, []);

    const fetchHistory = useCallback(async (hours: number = 6) => {
        try {
            const res = await fetch(`${API_BASE}/metrics/history?hours=${hours}`);
            if (!res.ok) throw new Error('Erro ao buscar histórico');
            const data = await res.json();
            setHistory(data.data || []);
        } catch (e) {
            console.error('Erro ao buscar histórico:', e);
        }
    }, []);

    const fetchStats = useCallback(async (period: string = '24h') => {
        try {
            const res = await fetch(`${API_BASE}/stats?period=${period}`);
            if (!res.ok) throw new Error('Erro ao buscar estatísticas');
            const data = await res.json();
            setStats(data);
        } catch (e) {
            console.error('Erro ao buscar stats:', e);
        }
    }, []);

    const fetchEvents = useCallback(async (limit: number = 20) => {
        try {
            const res = await fetch(`${API_BASE}/events?limit=${limit}`);
            if (!res.ok) throw new Error('Erro ao buscar eventos');
            const data = await res.json();
            setEvents(data.events || []);
        } catch (e) {
            console.error('Erro ao buscar eventos:', e);
        }
    }, []);

    const refresh = useCallback(async () => {
        await Promise.all([
            fetchLatest(),
            fetchHistory(),
            fetchStats(),
            fetchEvents()
        ]);
        setLoading(false);
    }, [fetchLatest, fetchHistory, fetchStats, fetchEvents]);

    useEffect(() => {
        refresh();
        const interval = setInterval(refresh, 5000);
        return () => clearInterval(interval);
    }, [refresh]);

    return { latest, history, stats, events, loading, error, refresh };
}
