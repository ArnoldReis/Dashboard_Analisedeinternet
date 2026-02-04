import { Wifi } from 'lucide-react';

interface ConnectionStatusProps {
    isConnected: boolean;
}

export function ConnectionStatus({ isConnected }: ConnectionStatusProps) {
    if (isConnected) return null;

    return (
        <div className="fixed bottom-4 right-4 bg-amber-500/20 border border-amber-500/40 rounded-lg px-4 py-2 flex items-center gap-2 animate-pulse">
            <Wifi className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-amber-300">Reconectando ao servidor...</span>
        </div>
    );
}
