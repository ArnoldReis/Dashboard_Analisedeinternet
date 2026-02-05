import { Activity, Clock, Zap, ZapOff } from 'lucide-react';
import { cn, formatTimestamp } from '../lib/utils';

interface HeaderProps {
    status: string;
    lastUpdate: string;
    isConnected: boolean;
}

export function Header({ status, lastUpdate, isConnected }: HeaderProps) {
    return (
        <header className="flex flex-col md:flex-row items-center justify-between gap-4 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-white/10 p-4 shadow-lg shadow-black/20">
            <div className="flex items-center gap-3">
                <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-primary text-white shadow-lg shadow-blue-500/20 transition-transform hover:scale-105 duration-300">
                    <Activity className="size-7" />
                </div>
                <div>
                    <h1 className="text-white text-xl font-bold tracking-tight">Internet Monitor</h1>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest opacity-70">Dashboard v2.5 Premium</p>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-4 px-4 py-2 rounded-lg bg-slate-800/50 border border-white/5 text-slate-300 text-sm font-medium">
                    <div className="flex items-center gap-2 border-r border-white/10 pr-4">
                        <Clock className="size-4 text-primary" />
                        <span className="font-mono text-xs">{formatTimestamp(lastUpdate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {isConnected ? <Zap className="size-4 text-emerald-400 fill-emerald-400/20" /> : <ZapOff className="size-4 text-rose-400" />}
                        <span className={cn("text-[10px] font-bold uppercase tracking-tighter", isConnected ? "text-emerald-400" : "text-rose-400")}>
                            {isConnected ? 'Live Sync' : 'Reconnecting'}
                        </span>
                    </div>
                </div>

                <div className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-bold shadow-lg transition-all duration-500",
                    status === 'healthy' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-emerald-500/5" :
                        status === 'degraded' ? "bg-amber-500/10 border-amber-500/20 text-amber-400 shadow-amber-500/5" :
                            "bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-rose-500/5"
                )}>
                    <span className="relative flex h-2.5 w-2.5">
                        <span className={cn(
                            "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                            status === 'healthy' ? "bg-emerald-400" : status === 'degraded' ? "bg-amber-400" : "bg-rose-400"
                        )}></span>
                        <span className={cn(
                            "relative inline-flex rounded-full h-2.5 w-2.5",
                            status === 'healthy' ? "bg-emerald-500" : status === 'degraded' ? "bg-amber-500" : "bg-rose-500"
                        )}></span>
                    </span>
                    {status === 'healthy' ? 'System Healthy' : status === 'degraded' ? 'System Degraded' : 'System Offline'}
                </div>
            </div>
        </header>
    );
}
