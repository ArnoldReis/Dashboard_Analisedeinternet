import { Header } from './Header';
import { StatusCards } from './StatusCards';
import { LatencyChart } from './LatencyChart';
import { Timeline } from './Timeline';
import { ConnectionStatus } from './ConnectionStatus';
import { useMetrics } from '../hooks/useMetrics';
import { useWebSocket } from '../hooks/useWebSocket';
import { useState, useCallback, useMemo } from 'react';

// WebSocket URL - hardcoded for development
const WS_URL = 'ws://localhost:3001/ws';

export function Dashboard() {
    const { latest, history, stats, events, loading } = useMetrics();
    const [wsStatus, setWsStatus] = useState<'healthy' | 'degraded' | 'offline'>('healthy');

    const handleStatusChange = useCallback((status: 'healthy' | 'degraded' | 'offline') => {
        setWsStatus(status);
    }, []);

    // Memoize options to prevent hook recreation
    const wsOptions = useMemo(() => ({
        onStatusChange: handleStatusChange
    }), [handleStatusChange]);

    const { isConnected } = useWebSocket(WS_URL, wsOptions);

    const currentStatus = latest?.overall_status || wsStatus;
    const measurements = latest?.measurements || [];
    const lastUpdate = latest?.timestamp || new Date().toISOString();

    if (loading && !latest) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400">Carregando dados...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
            <Header
                status={currentStatus}
                lastUpdate={lastUpdate}
                isConnected={isConnected}
            />

            <StatusCards
                measurements={measurements}
                stats={stats}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <LatencyChart data={history} />
                </div>
                <div className="lg:col-span-1">
                    <Timeline events={events} />
                </div>
            </div>

            <ConnectionStatus isConnected={isConnected} />
        </div>
    );
}
