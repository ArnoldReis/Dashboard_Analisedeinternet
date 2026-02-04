import { Wifi, Activity } from 'lucide-react';
import { cn, getStatusColor, getStatusBgColor, formatTimestamp } from '../lib/utils';

interface HeaderProps {
    status: 'healthy' | 'degraded' | 'offline';
    lastUpdate: string;
    isConnected: boolean;
}

export function Header({ status, lastUpdate, isConnected }: HeaderProps) {
    const statusLabels = {
        healthy: 'Online',
        degraded: 'Degradado',
        offline: 'Offline'
    };

    return (
        <header className="glass-card p-4 flex items-center justify-between animate-fadeIn">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                    <Wifi className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white tracking-tight">Monitor de Internet</h1>
                    <p className="text-sm text-slate-400">Diagnóstico em tempo real</p>
                </div>
            </div>

            <div className="flex items-center gap-6">
                {/* WebSocket Status */}
                <div className="flex items-center gap-2">
                    <Activity className={cn("w-4 h-4", isConnected ? "text-emerald-400" : "text-slate-500")} />
                    <span className="text-xs text-slate-500">
                        {isConnected ? 'Tempo real' : 'Reconectando...'}
                    </span>
                </div>

                {/* Overall Status */}
                <div className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full border",
                    status === 'healthy' ? "bg-emerald-500/10 border-emerald-500/30" :
                        status === 'degraded' ? "bg-amber-500/10 border-amber-500/30" :
                            "bg-rose-500/10 border-rose-500/30"
                )}>
                    <div className="relative">
                        <span className={cn("w-3 h-3 rounded-full block", getStatusBgColor(status))} />
                        {status === 'healthy' && (
                            <span className="absolute inset-0 w-3 h-3 rounded-full bg-emerald-400 animate-ping opacity-75" />
                        )}
                    </div>
                    <span className={cn("text-sm font-semibold", getStatusColor(status))}>
                        {statusLabels[status]}
                    </span>
                </div>

                {/* Last Update */}
                <div className="text-right hidden md:block">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Atualização</p>
                    <p className="text-sm font-mono text-slate-300">{formatTimestamp(lastUpdate)}</p>
                </div>
            </div>
        </header>
    );
}
