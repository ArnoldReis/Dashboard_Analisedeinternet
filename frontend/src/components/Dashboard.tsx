import { Header } from './Header';
import { StatusCards } from './StatusCards';
import { LatencyChart } from './LatencyChart';
import { Timeline } from './Timeline';
import { ConnectionStatus } from './ConnectionStatus';
import { Background } from './Background';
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

    const wsOptions = useMemo(() => ({
        onStatusChange: handleStatusChange
    }), [handleStatusChange]);

    const { isConnected } = useWebSocket(WS_URL, wsOptions);

    const currentStatus = latest?.overall_status || wsStatus;
    const measurements = latest?.measurements || [];
    const lastUpdate = latest?.timestamp || new Date().toISOString();

    if (loading && !latest) {
        return (
            <div className="min-h-screen bg-[#0b1120] flex items-center justify-center relative overflow-hidden">
                <Background />
                <div className="text-center relative z-10">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-400 font-medium tracking-tight">Iniciando Monitoramento...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-[#0b1120] text-slate-200 font-sans relative overflow-hidden transition-colors duration-500">
            <Background />

            <div className="relative z-10 h-full flex flex-col p-4 md:p-6 lg:p-8 overflow-hidden gap-6 max-w-[1600px] mx-auto w-full">
                <Header
                    status={currentStatus}
                    lastUpdate={lastUpdate}
                    isConnected={isConnected}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 grow">
                    {/* Left Column (Metrics + Chart) */}
                    <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-6 min-h-0 overflow-y-auto lg:overflow-visible custom-scrollbar pr-1">
                        <StatusCards
                            measurements={measurements}
                            stats={stats}
                        />

                        <div className="grow min-h-[300px]">
                            <LatencyChart data={history} />
                        </div>
                    </div>

                    {/* Right Column (Timeline) */}
                    <div className="lg:col-span-4 xl:col-span-3 min-h-[400px] lg:min-h-0 flex flex-col">
                        <Timeline events={events} />
                    </div>
                </div>

                <div className="shrink-0">
                    <ConnectionStatus isConnected={isConnected} />
                </div>
            </div>
        </div>
    );
}
