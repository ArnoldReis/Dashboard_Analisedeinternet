import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';
import { HistoryDataPoint } from '../types';
import { HelpCircle } from 'lucide-react';
import { useState } from 'react';

interface LatencyChartProps {
    data: HistoryDataPoint[];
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
                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs text-slate-300 animate-fadeIn">
                    {content}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-slate-700"></div>
                </div>
            )}
        </div>
    );
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-800/95 backdrop-blur-sm border border-slate-700 rounded-lg p-3 shadow-xl">
                <p className="text-xs text-slate-400 mb-2">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                        <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: entry.color }}
                        />
                        <span className="text-slate-300">{entry.name}:</span>
                        <span className="font-mono font-semibold text-white">
                            {entry.value !== null ? `${Math.round(entry.value)}ms` : '--'}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

export function LatencyChart({ data }: LatencyChartProps) {
    // Format timestamp for display
    const formattedData = data.map(d => ({
        ...d,
        time: new Date(d.timestamp).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        })
    }));

    return (
        <div className="glass-card p-6 animate-fadeIn">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                    <div>
                        <h3 className="text-lg font-semibold text-white">Histórico de Latência</h3>
                        <p className="text-sm text-slate-400">Últimas 6 horas</p>
                    </div>
                    <InfoTooltip content="Este gráfico mostra a variação de latência ao longo do tempo. Picos indicam momentos de lentidão. Linhas mais baixas e estáveis significam uma conexão saudável." />
                </div>
                <div className="flex flex-wrap gap-4 text-xs">
                    <div className="flex items-center gap-2" title="Latência do seu roteador - deve ser sempre baixa (~1-5ms)">
                        <span className="w-3 h-1 rounded bg-emerald-400" />
                        <span className="text-slate-400">Gateway</span>
                    </div>
                    <div className="flex items-center gap-2" title="Latência até o Google - indica qualidade da internet">
                        <span className="w-3 h-1 rounded bg-blue-400" />
                        <span className="text-slate-400">Google</span>
                    </div>
                    <div className="flex items-center gap-2" title="Latência até a Cloudflare - confirmação de conectividade">
                        <span className="w-3 h-1 rounded bg-amber-400" />
                        <span className="text-slate-400">Cloudflare</span>
                    </div>
                </div>
            </div>

            {/* Legend explanation */}
            <div className="mb-4 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 text-xs text-slate-400">
                <strong className="text-slate-300">Como interpretar:</strong>
                <span className="ml-2">Linhas baixas e estáveis = conexão saudável.</span>
                <span className="ml-2">Picos = momentos de lentidão.</span>
                <span className="ml-2">Gaps = período sem dados.</span>
            </div>

            <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={formattedData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <defs>
                            <linearGradient id="gradientGateway" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="gradientGoogle" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="time"
                            tick={{ fill: '#64748b', fontSize: 11 }}
                            axisLine={{ stroke: '#334155' }}
                            tickLine={{ stroke: '#334155' }}
                        />
                        <YAxis
                            tick={{ fill: '#64748b', fontSize: 11 }}
                            axisLine={{ stroke: '#334155' }}
                            tickLine={{ stroke: '#334155' }}
                            label={{
                                value: 'ms',
                                angle: -90,
                                position: 'insideLeft',
                                fill: '#64748b',
                                fontSize: 11
                            }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Area
                            type="monotone"
                            dataKey="gateway"
                            stroke="#10b981"
                            fill="url(#gradientGateway)"
                            strokeWidth={2}
                            name="Gateway"
                            connectNulls
                        />
                        <Line
                            type="monotone"
                            dataKey="google"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={false}
                            name="Google"
                            connectNulls
                        />
                        <Line
                            type="monotone"
                            dataKey="cloudflare"
                            stroke="#f59e0b"
                            strokeWidth={2}
                            dot={false}
                            name="Cloudflare"
                            connectNulls
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
