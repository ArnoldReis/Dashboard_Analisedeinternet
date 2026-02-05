import { Router, Globe, Server, HelpCircle, Activity, ShieldAlert, BarChart3, Gauge, Zap } from 'lucide-react';
import { Measurement, StatsResponse } from '../types';
import { cn, getLatencyColor } from '../lib/utils';
import { useState } from 'react';

interface StatusCardsProps {
    measurements: Measurement[];
    stats: StatsResponse | null;
}

const targetInfo: Record<string, { icon: React.ReactNode; label: string; description: string }> = {
    gateway: {
        icon: <Router className="size-5" />,
        label: 'Gateway Local',
        description: 'Conectividade direta com seu roteador local.'
    },
    dns: {
        icon: <Server className="size-5" />,
        label: 'Provedor DNS',
        description: 'Servidor DNS da sua operadora de internet.'
    },
    google: {
        icon: <Globe className="size-5" />,
        label: 'Google Cloud',
        description: 'Ponto de presença global do Google (8.8.8.8).'
    },
    cloudflare: {
        icon: <Zap className="size-5 text-amber-400" />,
        label: 'Cloudflare',
        description: 'Rede de entrega de conteúdo (1.1.1.1).'
    }
};

function Tooltip({ children, content }: { children: React.ReactNode; content: string }) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative inline-block">
            <div onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} className="cursor-help">
                {children}
            </div>
            {show && (
                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56 p-2 bg-slate-900/95 backdrop-blur-md border border-white/10 rounded-lg shadow-2xl text-[10px] text-slate-300 animate-in fade-in zoom-in duration-200">
                    {content}
                </div>
            )}
        </div>
    );
}

export function StatusCards({ measurements, stats }: StatusCardsProps) {
    return (
        <section className="flex flex-col gap-6">
            {/* Primary Targets Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {measurements.map((m) => {
                    const info = targetInfo[m.target] || {
                        icon: <Activity className="size-5" />,
                        label: m.target.toUpperCase(),
                        description: 'Alvo de monitoramento.'
                    };

                    return (
                        <div key={m.target} className="group relative rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 p-5 transition-all hover:bg-slate-800/50 hover:border-white/20 hover:shadow-xl hover:shadow-black/20">
                            <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                    {info.icon}
                                </div>
                            </div>

                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <div className={cn(
                                        "p-2 rounded-lg transition-colors",
                                        m.is_alive ? "bg-blue-500/10 text-primary" : "bg-rose-500/10 text-rose-400"
                                    )}>
                                        {info.icon}
                                    </div>
                                    <h3 className="text-white text-sm font-bold tracking-tight">{info.label}</h3>
                                </div>
                                <Tooltip content={info.description}>
                                    <HelpCircle className="size-3.5 text-slate-500 hover:text-slate-300 transition-colors" />
                                </Tooltip>
                            </div>

                            <div className="flex items-end gap-2">
                                <span className={cn(
                                    "text-3xl font-bold tracking-tight",
                                    m.is_alive ? getLatencyColor(m.latency_ms) : "text-slate-600"
                                )}>
                                    {m.latency_ms !== null ? Math.round(m.latency_ms) : '--'}
                                    <span className="text-sm text-slate-500 ml-1 font-medium">ms</span>
                                </span>
                                {m.is_alive ? (
                                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2 ml-4 self-center">
                                        <div
                                            className={cn("h-full transition-all duration-1000", getLatencyColor(m.latency_ms).replace('text-', 'bg-'))}
                                            style={{ width: `${Math.min(100, (m.latency_ms || 0) / 2)}%` }}
                                        />
                                    </div>
                                ) : (
                                    <span className="text-rose-400 text-xs font-bold mb-2 ml-auto">FALHA</span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Summary Row */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-4 rounded-xl bg-slate-900/20 backdrop-blur-sm border border-white/5 p-4 transition-colors hover:bg-slate-900/40">
                        <div className="p-2 rounded-lg bg-blue-500/10 text-primary">
                            <Gauge className="size-5" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Avg Latency (24h)</p>
                            <p className="text-white text-lg font-bold">{stats.summary.avg_latency_ms.toFixed(1)}ms</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-xl bg-slate-900/20 backdrop-blur-sm border border-white/5 p-4 transition-colors hover:bg-slate-900/40">
                        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                            <BarChart3 className="size-5" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Network Uptime</p>
                            <p className="text-white text-lg font-bold">{stats.summary.uptime_percent.toFixed(1)}%</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-xl bg-slate-900/20 backdrop-blur-sm border border-white/5 p-4 transition-colors hover:bg-slate-900/40">
                        <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400">
                            <ShieldAlert className="size-5" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Packet Loss</p>
                            <p className="text-white text-lg font-bold">{stats.summary.packet_loss_percent.toFixed(2)}%</p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
