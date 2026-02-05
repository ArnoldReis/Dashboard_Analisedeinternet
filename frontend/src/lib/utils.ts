import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
// import { format } from "date-fns"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function getLatencyColor(ms: number | null): string {
    if (ms === null) return "text-slate-500";
    if (ms < 30) return "text-emerald-400";
    if (ms < 100) return "text-amber-400";
    return "text-rose-400";
}

export function getStatusColor(status: string): string {
    switch (status) {
        case 'healthy': return "text-emerald-400";
        case 'degraded': return "text-amber-400";
        case 'offline': return "text-rose-400";
        default: return "text-slate-500";
    }
}

export function getStatusBgColor(status: string): string {
    switch (status) {
        case 'healthy': return "bg-emerald-400";
        case 'degraded': return "bg-amber-400";
        case 'offline': return "bg-rose-400";
        default: return "bg-slate-400";
    }
}

export function formatTimestamp(timestamp: string): string {
    try {
        return new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).format(new Date(timestamp));
    } catch (e) {
        return timestamp;
    }
}
