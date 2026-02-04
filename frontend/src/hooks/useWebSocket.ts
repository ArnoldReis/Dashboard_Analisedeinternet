import { useEffect, useRef, useState, useCallback } from 'react';
import { WebSocketMessage, LatestMetricsResponse } from '../types';

interface UseWebSocketOptions {
    onMessage?: (data: WebSocketMessage) => void;
    onStatusChange?: (status: 'healthy' | 'degraded' | 'offline') => void;
}

export function useWebSocket(url: string, options: UseWebSocketOptions = {}) {
    const [isConnected, setIsConnected] = useState(false);
    const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const reconnectTimeoutRef = useRef<number>();
    const reconnectAttempts = useRef(0);
    const optionsRef = useRef(options);

    // Keep options ref updated
    optionsRef.current = options;

    useEffect(() => {
        let isMounted = true;

        const connect = () => {
            if (!isMounted) return;

            try {
                // Close existing connection if any
                if (wsRef.current) {
                    wsRef.current.close();
                }

                const ws = new WebSocket(url);

                ws.onopen = () => {
                    if (!isMounted) return;
                    console.log('[WS] Conectado');
                    setIsConnected(true);
                    reconnectAttempts.current = 0;
                };

                ws.onmessage = (event) => {
                    if (!isMounted) return;
                    try {
                        const data = JSON.parse(event.data) as WebSocketMessage;
                        setLastMessage(data);
                        optionsRef.current.onMessage?.(data);

                        if (data.type === 'measurement') {
                            const payload = data.data as LatestMetricsResponse;
                            optionsRef.current.onStatusChange?.(payload.overall_status);
                        }
                    } catch (e) {
                        console.error('[WS] Erro ao parsear mensagem:', e);
                    }
                };

                ws.onclose = () => {
                    if (!isMounted) return;
                    setIsConnected(false);

                    // Exponential backoff: 3s, 6s, 12s, up to 30s max
                    const delay = Math.min(3000 * Math.pow(2, reconnectAttempts.current), 30000);
                    reconnectAttempts.current++;

                    console.log(`[WS] Desconectado, reconectando em ${delay / 1000}s...`);
                    reconnectTimeoutRef.current = window.setTimeout(connect, delay);
                };

                ws.onerror = (error) => {
                    console.error('[WS] Erro:', error);
                };

                wsRef.current = ws;
            } catch (error) {
                console.error('[WS] Erro ao conectar:', error);
                if (isMounted) {
                    const delay = Math.min(3000 * Math.pow(2, reconnectAttempts.current), 30000);
                    reconnectAttempts.current++;
                    reconnectTimeoutRef.current = window.setTimeout(connect, delay);
                }
            }
        };

        connect();

        return () => {
            isMounted = false;
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
            }
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, [url]); // Only reconnect when URL changes

    return { isConnected, lastMessage };
}
