import { AlertCircle, CheckCircle2, AlertTriangle, Clock, HelpCircle } from 'lucide-react';
import { Event } from '../types';
import { cn, formatTimestamp } from '../lib/utils';
import { useState } from 'react';

interface TimelineProps {
    events: Event[];
}

// Tooltip helper
function InfoTooltip({ content }: { content: string }) {
    const [show, setShow] = useState(false);

    return (
        <div className="relative inline-block">
            <HelpCircle
                onMouseEnter={() => setShow(true)}
                onMouseLeave={() => setShow(false)}
                className="w-4 h-4 text-slate-500 hover:text-slate-300 transition-colors cursor-help"
            />
            {show && (
                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-300 animate-fadeIn">
                    {content}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-700"></div>
                </div>
            )}
        </div>
    );
}

const severityConfig = {
    low: {
        icon: CheckCircle2,
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        label: 'Informativo'
    },
    medium: {
        icon: AlertTriangle,
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
        label: 'Atenção'
    },
    high: {
        icon: AlertCircle,
        color: 'text-orange-400',
        bg: 'bg-orange-500/10',
        border: 'border-orange-500/20',
        label: 'Alto'
    },
    critical: {
        icon: AlertCircle,
        color: 'text-rose-400',
        bg: 'bg-rose-500/10',
        border: 'border-rose-500/20',
        label: 'Crítico'
    }
};

export function Timeline({ events }: TimelineProps) {
    if (events.length === 0) {
        return (
            <div className="glass-card p-6 animate-fadeIn h-full">
                <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-slate-400" />
                    <h3 className="text-lg font-semibold text-white">Eventos Recentes</h3>
                    <InfoTooltip content="Aqui aparecem quedas de conexão, recuperações e alertas importantes. Sem eventos = conexão estável!" />
                </div>
                <div className="text-center py-8 text-slate-500">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-emerald-400/50" />
                    <p className="font-medium">Nenhum evento registrado</p>
                    <p className="text-sm mt-1">A conexão está estável ✓</p>
                </div>

                {/* Legenda de severidades */}
                <div className="mt-4 pt-4 border-t border-slate-700/50">
                    <p className="text-xs text-slate-500 mb-2">Tipos de eventos:</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(severityConfig).map(([key, config]) => {
                            const Icon = config.icon;
                            return (
                                <div key={key} className="flex items-center gap-1.5">
                                    <Icon className={cn("w-3 h-3", config.color)} />
                                    <span className="text-slate-400">{config.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6 animate-fadeIn h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-slate-400" />
                <h3 className="text-lg font-semibold text-white">Eventos Recentes</h3>
                <InfoTooltip content="Histórico de problemas detectados. Eventos críticos indicam quedas totais, eventos de atenção indicam degradação de qualidade." />
            </div>

            <div className="space-y-3 flex-1 max-h-[350px] overflow-y-auto pr-2">
                {events.map((event) => {
                    const config = severityConfig[event.severity];
                    const Icon = config.icon;

                    return (
                        <div
                            key={event.id}
                            className={cn(
                                "flex items-start gap-3 p-3 rounded-lg border transition-colors",
                                config.bg,
                                config.border,
                                "hover:bg-opacity-20"
                            )}
                        >
                            <Icon className={cn("w-5 h-5 mt-0.5 flex-shrink-0", config.color)} />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-white font-medium">{event.description}</p>
                                <div className="flex items-center gap-3 mt-1 flex-wrap">
                                    <span className="text-xs text-slate-500 font-mono">
                                        {formatTimestamp(event.timestamp)}
                                    </span>
                                    {event.duration_seconds && event.duration_seconds > 0 && (
                                        <span className="text-xs text-slate-400">
                                            ⏱ {event.duration_seconds < 60
                                                ? `${event.duration_seconds}s`
                                                : `${Math.round(event.duration_seconds / 60)}min`}
                                        </span>
                                    )}
                                    <span className={cn(
                                        "text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded",
                                        config.bg,
                                        config.color
                                    )}>
                                        {config.label}
                                    </span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Legenda */}
            <div className="mt-4 pt-4 border-t border-slate-700/50">
                <p className="text-xs text-slate-500">
                    💡 Dica: Eventos frequentes podem indicar problemas na sua rede ou operadora.
                </p>
            </div>
        </div>
    );
}
