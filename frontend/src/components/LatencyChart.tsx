import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';
import { HistoryDataPoint } from '../types';
import { BarChart3, HelpCircle } from 'lucide-react';
import { useState } from 'react';

interface LatencyChartProps {
    data: HistoryDataPoint[];
}

function InfoTooltip({ children, content }: { children: React.ReactNode; content: string }) {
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

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-xl p-3 shadow-2xl animate-in fade-in duration-300">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 border-b border-white/5 pb-1">{label}</p>
                <div className="space-y-1.5">
                    {payload.map((entry: any, index: number) => (
                        <div key={index} className="flex items-center gap-3">
                            <span className="size-2 rounded-full shadow-sm" style={{ backgroundColor: entry.color }} />
                            <span className="text-[11px] text-slate-300 font-medium">{entry.name}:</span>
                            <span className="text-[11px] text-white font-bold ml-auto">
                                {entry.value !== null ? `${Math.round(entry.value)}ms` : '--'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

export function LatencyChart({ data }: LatencyChartProps) {
    const formattedData = data.map(d => ({
        ...d,
        time: new Date(d.timestamp).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        })
    }));

    return (
        <div className="flex flex-col rounded-2xl bg-slate-900/40 backdrop-blur-md border border-white/10 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <BarChart3 className="size-24" />
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10 text-primary">
                        <BarChart3 className="size-5" />
                    </div>
                    <div>
                        <h2 className="text-white text-lg font-bold tracking-tight">Análise de Performance</h2>
                        <div className="flex items-center gap-2">
                            <span className="text-slate-500 text-xs font-medium">Histórico (últimas 6 horas)</span>
                            <InfoTooltip content="Desempenho da rede em tempo real. Linha azul representa latência externa, verde representa rede interna.">
                                <HelpCircle className="size-3 text-slate-600" />
                            </InfoTooltip>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                        <span className="size-2 rounded-full bg-emerald-400" />
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Gateway</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                        <span className="size-2 rounded-full bg-blue-400" />
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Google</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/5">
                        <span className="size-2 rounded-full bg-amber-400" />
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Cloudflare</span>
                    </div>
                </div>
            </div>

            <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={formattedData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorGateway" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorGoogle" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                        <XAxis
                            dataKey="time"
                            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 600 }}
                            axisLine={false}
                            tickLine={false}
                            dy={10}
                        />
                        <YAxis
                            tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 600 }}
                            axisLine={false}
                            tickLine={false}
                            dx={-10}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }} />
                        <Area
                            type="monotone"
                            dataKey="gateway"
                            stroke="#10b981"
                            strokeWidth={3}
                            fill="url(#colorGateway)"
                            animationDuration={1500}
                        />
                        <Area
                            type="monotone"
                            dataKey="google"
                            stroke="#3b82f6"
                            strokeWidth={3}
                            fill="url(#colorGoogle)"
                            animationDuration={2000}
                        />
                        <Line
                            type="monotone"
                            dataKey="cloudflare"
                            stroke="#f59e0b"
                            strokeWidth={2}
                            strokeDasharray="5 5"
                            dot={false}
                            animationDuration={2500}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>

            <div className="mt-6 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                <p>Estabilidade baseada em análise de pacotes ICMP</p>
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5">
                        <div className="size-1.5 rounded-full bg-emerald-500/50" />
                        Excelente (&lt;30ms)
                    </span>
                    <span className="flex items-center gap-1.5">
                        <div className="size-1.5 rounded-full bg-rose-500/50" />
                        Crítico (&gt;150ms)
                    </span>
                </div>
            </div>
        </div>
    );
}
