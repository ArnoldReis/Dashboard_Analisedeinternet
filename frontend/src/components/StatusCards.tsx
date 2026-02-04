import { Router, Globe, Server, Wifi, TrendingUp, TrendingDown, Clock, HelpCircle } from 'lucide-react';
import { Measurement, StatsResponse } from '../types';
import { cn, getLatencyColor } from '../lib/utils';
import { useState } from 'react';

interface StatusCardsProps {
    measurements: Measurement[];
    stats: StatsResponse | null;
}

// Tooltips explicativos para cada métrica
const targetInfo: Record<string, { icon: React.ReactNode; label: string; description: string }> = {
    gateway: {
        icon: <Router className="w-5 h-5" />,
        label: 'Gateway Local',
        description: 'Seu roteador/modem. Se falhar, o problema é na sua rede local (cabo, WiFi ou roteador).'
    },
    dns: {
        icon: <Server className="w-5 h-5" />,
        label: 'DNS Operadora',
        description: 'Servidor DNS da sua operadora. Se falhar, pode ser problema no link da operadora.'
    },
    google: {
        icon: <Globe className="w-5 h-5" />,
        label: 'Google DNS',
        description: 'Servidor do Google (8.8.8.8). Testa se você consegue alcançar a internet global.'
    },
    cloudflare: {
        icon: <Globe className="w-5 h-5" />,
        label: 'Cloudflare',
        description: 'Servidor da Cloudflare (1.1.1.1). Confirmação alternativa de conectividade global.'
    }
};

const statsInfo = {
    latency: {
        title: 'Latência Média',
        description: 'Tempo médio de resposta nas últimas 24h. Abaixo de 50ms é excelente, acima de 100ms pode indicar lentidão.'
    },
    uptime: {
        title: 'Uptime',
        description: 'Percentual de tempo que a internet ficou online. 100% significa zero quedas no período.'
    },
    packetLoss: {
        title: 'Packet Loss',
        description: 'Perda de pacotes de dados. 0% é ideal. Acima de 5% pode causar lentidão e travamentos.'
    }
};

// Componente de Tooltip
function Tooltip({ children, content }: { children: React.ReactNode; content: string }) {
    const [show, setShow] = useState(false);

    return (
        <div className="relative inline-block">
            <div
                onMouseEnter={() => setShow(true)}
                onMouseLeave={() => setShow(false)}
                className="cursor-help"
            >
                {children}
            </div>
            {show && (
                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-300 animate-fadeIn">
                    {content}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-700"></div>
                </div>
            )}
        </div>
    );
}

export function StatusCards({ measurements, stats }: StatusCardsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric Cards */}
            {measurements.map((m) => {
                const info = targetInfo[m.target] || {
                    icon: <Wifi className="w-5 h-5" />,
                    label: m.target,
                    description: 'Alvo de monitoramento de rede.'
                };

                return (
                    <div
                        key={m.target}
                        className={cn(
                            "glass-card p-5 hover:scale-[1.02] transition-all duration-300 animate-fadeIn group",
                            !m.is_alive && "border-rose-500/30"
                        )}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center",
                                    m.is_alive ? "bg-slate-700/50 text-blue-400" : "bg-rose-900/30 text-rose-400"
                                )}>
                                    {info.icon}
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <h3 className="font-semibold text-white text-sm">{info.label}</h3>
                                        <Tooltip content={info.description}>
                                            <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300 transition-colors" />
                                        </Tooltip>
                                    </div>
                                    <p className="text-xs font-mono text-slate-500">{m.target_ip}</p>
                                </div>
                            </div>

                            <span className={cn(
                                "text-[10px] font-bold uppercase px-2 py-1 rounded-full",
                                m.is_alive
                                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                    : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                            )}>
                                {m.is_alive ? 'OK' : 'FALHA'}
                            </span>
                        </div>

                        <div className="flex items-baseline gap-1">
                            <span className={cn("text-3xl font-bold tracking-tight", getLatencyColor(m.latency_ms))}>
                                {m.latency_ms !== null ? Math.round(m.latency_ms) : '--'}
                            </span>
                            <span className="text-sm text-slate-500">ms</span>
                        </div>

                        {/* Mini status bar */}
                        <div className="mt-3 h-1 rounded-full bg-slate-700 overflow-hidden">
                            <div
                                className={cn(
                                    "h-full transition-all duration-500",
                                    m.latency_ms && m.latency_ms < 30 ? "bg-emerald-500" :
                                        m.latency_ms && m.latency_ms < 100 ? "bg-amber-500" :
                                            m.latency_ms ? "bg-rose-500" : "bg-slate-600"
                                )}
                                style={{ width: m.is_alive ? `${Math.min(100, (m.latency_ms || 0) / 2)}%` : '100%' }}
                            />
                        </div>

                        {/* Dica de interpretação */}
                        <p className="mt-2 text-[10px] text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                            {m.latency_ms !== null && m.latency_ms < 30 && '✓ Excelente'}
                            {m.latency_ms !== null && m.latency_ms >= 30 && m.latency_ms < 100 && '⚠ Aceitável'}
                            {m.latency_ms !== null && m.latency_ms >= 100 && '✗ Alto'}
                            {!m.is_alive && '✗ Sem resposta'}
                        </p>
                    </div>
                );
            })}

            {/* Stats Summary Cards */}
            {stats && (
                <>
                    <div className="glass-card p-5 animate-fadeIn group">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingUp className="w-4 h-4 text-slate-400" />
                            <span className="text-xs text-slate-400 uppercase tracking-wider">{statsInfo.latency.title}</span>
                            <Tooltip content={statsInfo.latency.description}>
                                <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300 transition-colors cursor-help" />
                            </Tooltip>
                        </div>
                        <div className="flex items-baseline gap-1">
                            <span className={cn("text-2xl font-bold", getLatencyColor(stats.summary.avg_latency_ms))}>
                                {stats.summary.avg_latency_ms.toFixed(1)}
                            </span>
                            <span className="text-sm text-slate-500">ms</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Máx: {stats.summary.max_latency_ms}ms
                        </p>
                    </div>

                    <div className="glass-card p-5 animate-fadeIn group">
                        <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span className="text-xs text-slate-400 uppercase tracking-wider">{statsInfo.uptime.title}</span>
                            <Tooltip content={statsInfo.uptime.description}>
                                <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300 transition-colors cursor-help" />
                            </Tooltip>
                        </div>
                        <div className="flex items-baseline gap-1">
                            <span className={cn(
                                "text-2xl font-bold",
                                stats.summary.uptime_percent >= 99 ? "text-emerald-400" :
                                    stats.summary.uptime_percent >= 95 ? "text-amber-400" : "text-rose-400"
                            )}>
                                {stats.summary.uptime_percent.toFixed(1)}
                            </span>
                            <span className="text-sm text-slate-500">%</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Últimas 24 horas
                        </p>
                    </div>

                    <div className="glass-card p-5 animate-fadeIn group">
                        <div className="flex items-center gap-2 mb-2">
                            <TrendingDown className="w-4 h-4 text-slate-400" />
                            <span className="text-xs text-slate-400 uppercase tracking-wider">{statsInfo.packetLoss.title}</span>
                            <Tooltip content={statsInfo.packetLoss.description}>
                                <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-slate-300 transition-colors cursor-help" />
                            </Tooltip>
                        </div>
                        <div className="flex items-baseline gap-1">
                            <span className={cn(
                                "text-2xl font-bold",
                                stats.summary.packet_loss_percent < 1 ? "text-emerald-400" :
                                    stats.summary.packet_loss_percent < 5 ? "text-amber-400" : "text-rose-400"
                            )}>
                                {stats.summary.packet_loss_percent.toFixed(2)}
                            </span>
                            <span className="text-sm text-slate-500">%</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Quedas: {stats.summary.outage_count}
                        </p>
                    </div>
                </>
            )}
        </div>
    );
}
