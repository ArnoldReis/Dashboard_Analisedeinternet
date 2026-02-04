import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatLatency(ms: number | null): string {
    if (ms === null) return '--';
    if (ms < 1) return '<1ms';
    return `${Math.round(ms)}ms`;
}

export function getLatencyColor(ms: number | null): string {
    if (ms === null) return 'text-slate-500';
    if (ms < 30) return 'text-emerald-400';
    if (ms < 100) return 'text-amber-400';
    return 'text-rose-400';
}

export function getStatusColor(status: 'healthy' | 'degraded' | 'offline'): string {
    switch (status) {
        case 'healthy': return 'text-emerald-400';
        case 'degraded': return 'text-amber-400';
        case 'offline': return 'text-rose-400';
    }
}

export function getStatusBgColor(status: 'healthy' | 'degraded' | 'offline'): string {
    switch (status) {
        case 'healthy': return 'bg-emerald-500';
        case 'degraded': return 'bg-amber-500';
        case 'offline': return 'bg-rose-500';
    }
}

export function formatTimestamp(isoString: string): string {
    const date = new Date(isoString);
    return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}
