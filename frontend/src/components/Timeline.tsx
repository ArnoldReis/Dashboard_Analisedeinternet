import { AlertCircle, CheckCircle2, AlertTriangle, Clock, HelpCircle, ArrowRightCircle } from 'lucide-react';
import { Event } from '../types';
import { formatTimestamp, cn } from '../lib/utils';
import { useState } from 'react';

interface TimelineProps {
    events: Event[];
}

function Tooltip({ children, content }: { children: React.ReactNode; content: string }) {
    const [show, setShow] = useState(false);
    return (
        <div className="relative inline-block">
            <div onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)} className="cursor-help">
                {children}
            </div>
            {show && (
                <div className="absolute z-50 bottom-full right-0 mb-2 w-56 p-2 bg-slate-900/95 backdrop-blur-md border border-white/10 rounded-lg shadow-2xl text-[10px] text-slate-300 animate-in fade-in zoom-in duration-200">
                    {content}
                </div>
            )}
        </div>
    );
}

const severityConfig = {
    low: {
        icon: CheckCircle2,
        color: "text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        label: 'Informativo'
    },
    medium: {
        icon: AlertTriangle,
        color: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        label: 'Atenção'
    },
    high: {
        icon: AlertCircle,
        color: "text-rose-400",
        bg: "bg-rose-500/10",
        border: "border-rose-500/20",
        label: 'Alto'
    },
    critical: {
        icon: AlertCircle,
        color: "text-rose-500",
        bg: "bg-rose-600/20",
        border: "border-rose-600/30",
        label: 'Crítico'
    }
};

export function Timeline({ events }: TimelineProps) {
    return (
        <div className="h-full flex flex-col rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 shadow-xl">
            <div className="p-4 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <Clock className="size-4 text-primary" />
                    <h2 className="text-white text-sm font-bold tracking-tight">Registro de Eventos</h2>
                </div>
                <Tooltip content="Histórico de estabilidade e mudanças na qualidade da sua conexão.">
                    <HelpCircle className="size-3.5 text-slate-500 hover:text-slate-300 transition-colors" />
                </Tooltip>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar relative min-h-0">
                {events.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-12 text-center">
                        <div className="size-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4">
                            <CheckCircle2 className="size-6" />
                        </div>
                        <p className="text-white text-sm font-bold">Tudo Sob Controle</p>
                        <p className="text-slate-500 text-xs mt-1">Nenhum incidente registrado recentemente.</p>
                    </div>
                ) : (
                    <>
                        {events.map((event) => {
                            const config = severityConfig[event.severity] || severityConfig.low;
                            const Icon = config.icon;

                            return (
                                <div key={event.id} className="group relative flex gap-3 p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300">
                                    <div className={cn("size-8 shrink-0 rounded-lg flex items-center justify-center", config.bg, config.color)}>
                                        <Icon className="size-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2 mb-1">
                                            <p className="text-white text-xs font-bold truncate leading-tight">{event.description}</p>
                                            <span className="text-[10px] text-slate-500 font-mono shrink-0">{formatTimestamp(event.timestamp)}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className={cn("text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md border", config.bg, config.color, config.border)}>
                                                {config.label}
                                            </span>
                                            {event.duration_seconds && (
                                                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                                                    <div className="size-1 rounded-full bg-slate-600" />
                                                    {event.duration_seconds < 60 ? `${event.duration_seconds}s` : `${Math.round(event.duration_seconds / 60)}m`}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <ArrowRightCircle className="size-3 text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity absolute top-4 right-4" />
                                </div>
                            );
                        })}
                        <div className="sticky bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-slate-900/40 to-transparent pointer-events-none" />
                    </>
                )}
            </div>

            <div className="p-3 bg-white/5 border-t border-white/5">
                <p className="text-[10px] text-slate-500 text-center font-medium">
                    Monitoramento contínuo ativo
                </p>
            </div>
        </div>
    );
}
