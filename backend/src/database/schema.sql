-- Schema do Banco de Dados SQLite para o Monitor de Internet

-- Tabela principal de métricas
CREATE TABLE IF NOT EXISTS metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    target TEXT NOT NULL,              -- 'gateway', 'dns', 'google', 'cloudflare'
    target_ip TEXT NOT NULL,           -- IP real testado
    latency_ms INTEGER,                -- null se timeout
    packet_loss REAL DEFAULT 0,        -- 0-100%
    is_alive BOOLEAN NOT NULL,
    error_message TEXT                 -- detalhe do erro, se houver
);

-- Tabela de eventos (quedas, recuperações)
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    event_type TEXT NOT NULL,          -- 'outage_start', 'outage_end', 'high_latency'
    severity TEXT NOT NULL,            -- 'low', 'medium', 'high', 'critical'
    description TEXT NOT NULL,
    duration_seconds INTEGER,          -- para eventos de queda
    resolved BOOLEAN DEFAULT FALSE
);

-- Tabela de estatísticas diárias (agregação)
CREATE TABLE IF NOT EXISTS daily_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date DATE UNIQUE NOT NULL,
    avg_latency_ms REAL,
    max_latency_ms INTEGER,
    min_latency_ms INTEGER,
    packet_loss_percent REAL,
    uptime_percent REAL,
    outage_count INTEGER,
    total_outage_seconds INTEGER
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_metrics_timestamp ON metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_metrics_target ON metrics(target);
CREATE INDEX IF NOT EXISTS idx_metrics_date ON metrics(DATE(timestamp));
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events(timestamp);
