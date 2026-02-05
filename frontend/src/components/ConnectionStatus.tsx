import { Wifi } from 'lucide-react';

interface ConnectionStatusProps {
    isConnected: boolean;
}

export function ConnectionStatus({ isConnected }: ConnectionStatusProps) {
    if (isConnected) return null;

    return (
        <div className="fixed bottom-4 right-4 z-50">
            <div className="bg-amber-500/10 border border-amber-500/50 rounded-lg p-4 flex items-center gap-3 shadow-lg backdrop-blur-md animate-pulse">
                <Wifi className="h-5 w-5 text-amber-500" />
                <div className="flex flex-col">
                    <span className="font-semibold text-amber-500 text-sm">Desconectado</span>
                    <span className="text-amber-500/80 text-xs">Reconectando ao servidor...</span>
                </div>
            </div>
        </div>
    );
}
