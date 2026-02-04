# 📡 Sistema de Monitoramento de Internet
## Documentação Completa - MVP

**Versão:** 1.0.0  
**Data:** 04/02/2026  
**Stack:** Node.js + React + SQLite + Telegram

---

## 🎯 Visão Geral

Sistema completo para monitoramento contínuo de conectividade de internet com:
- Diagnóstico em 3 camadas (Local → DNS → Global)
- Dashboard em tempo real com design moderno
- Notificações via Telegram
- Histórico de 30 dias

---

## 🏗️ Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (Browser)                        │
│                  Dashboard React + WebSocket               │
└─────────────────────────┬───────────────────────────────────┘
                          │
┌─────────────────────────┼───────────────────────────────────┐
│                    SERVIDOR                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Poller     │  │     API      │  │  WebSocket   │      │
│  │  Service     │◄─┤   REST       │◄─┤   Server     │      │
│  │  (Pings 5s)  │  │              │  │              │      │
│  └──────┬───────┘  └──────────────┘  └──────────────┘      │
│         │                                                  │
│         ▼                                                  │
│  ┌─────────────────────────────────────┐                   │
│  │         SQLite Local                │                   │
│  │   (metrics, events, stats)          │                   │
│  └─────────────────────────────────────┘                   │
│         │                                                  │
│         ▼                                                  │
│  ┌─────────────────────────────────────┐                   │
│  │      Telegram Bot Service          │                   │
│  │   (alerts + daily reports)          │                   │
│  └─────────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Estrutura de Arquivos

```
internet-monitor/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.ts           # Config SQLite
│   │   │   └── telegram.ts           # Config bot Telegram
│   │   ├── services/
│   │   │   ├── poller.ts             # Serviço de ping
│   │   │   ├── network-utils.ts      # Detecção de gateway
│   │   │   └── notifier.ts           # Notificações Telegram
│   │   ├── database/
│   │   │   ├── schema.sql            # Schema do banco
│   │   │   └── repository.ts         # Acesso a dados
│   │   ├── routes/
│   │   │   └── metrics.ts            # Endpoints REST
│   │   ├── websocket/
│   │   │   └── server.ts             # Servidor WebSocket
│   │   ├── types/
│   │   │   └── index.ts              # Tipos TypeScript
│   │   ├── index.ts                  # Entry point
│   │   └── server.ts                 # Config servidor
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.tsx         # Layout principal
│   │   │   ├── Header.tsx            # Cabeçalho com status
│   │   │   ├── StatusCards.tsx       # Cards de métricas
│   │   │   ├── LatencyChart.tsx      # Gráfico de latência
│   │   │   ├── Timeline.tsx          # Timeline de eventos
│   │   │   └── ConnectionStatus.tsx  # Indicador de conexão
│   │   ├── hooks/
│   │   │   ├── useWebSocket.ts       # Hook WebSocket
│   │   │   └── useMetrics.ts         # Hook dados da API
│   │   ├── types/
│   │   │   └── index.ts              # Tipos TypeScript
│   │   ├── lib/
│   │   │   └── utils.ts              # Funções utilitárias
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.js
│   └── index.html
├── docker-compose.yml                # (opcional)
├── README.md
└── SETUP.md                          # Guia de instalação
```

---

## 🗄️ Schema do Banco de Dados (SQLite)

```sql
-- Tabela principal de métricas
CREATE TABLE metrics (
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
CREATE TABLE events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    event_type TEXT NOT NULL,          -- 'outage_start', 'outage_end', 'high_latency'
    severity TEXT NOT NULL,            -- 'low', 'medium', 'high', 'critical'
    description TEXT NOT NULL,
    duration_seconds INTEGER,          -- para eventos de queda
    resolved BOOLEAN DEFAULT FALSE
);

-- Tabela de estatísticas diárias (agregação)
CREATE TABLE daily_stats (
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
CREATE INDEX idx_metrics_timestamp ON metrics(timestamp);
CREATE INDEX idx_metrics_target ON metrics(target);
CREATE INDEX idx_metrics_date ON metrics(DATE(timestamp));
CREATE INDEX idx_events_timestamp ON events(timestamp);
```

---

## 🔌 API Endpoints

### Base URL: `http://localhost:3001/api`

#### 1. Métricas em Tempo Real
```http
GET /metrics/latest
```
**Response:**
```json
{
  "timestamp": "2026-02-04T14:30:00Z",
  "measurements": [
    {
      "target": "gateway",
      "target_ip": "192.168.1.1",
      "latency_ms": 2,
      "packet_loss": 0,
      "is_alive": true
    },
    {
      "target": "google",
      "target_ip": "8.8.8.8",
      "latency_ms": 15,
      "packet_loss": 0,
      "is_alive": true
    }
  ],
  "overall_status": "healthy"
}
```

#### 2. Histórico de Métricas
```http
GET /metrics/history?hours=6&target=all
```
**Query Params:**
- `hours`: Número de horas (1-168)
- `target`: 'all', 'gateway', 'dns', 'google', 'cloudflare'

**Response:**
```json
{
  "period": "6h",
  "data": [
    {
      "timestamp": "2026-02-04T14:30:00Z",
      "gateway": 2,
      "dns": 8,
      "google": 15,
      "cloudflare": 12
    }
  ]
}
```

#### 3. Estatísticas Agregadas
```http
GET /stats?period=24h
```
**Response:**
```json
{
  "period": "24h",
  "summary": {
    "avg_latency_ms": 18.5,
    "max_latency_ms": 245,
    "packet_loss_percent": 0.02,
    "uptime_percent": 99.8,
    "outage_count": 2,
    "total_outage_minutes": 3
  }
}
```

#### 4. Eventos (Quedas e Alertas)
```http
GET /events?limit=50&severity=all
```
**Response:**
```json
{
  "events": [
    {
      "id": 1,
      "timestamp": "2026-02-04T12:15:00Z",
      "type": "outage_start",
      "severity": "high",
      "description": "Conexão com internet perdida",
      "duration_seconds": 120,
      "resolved": true
    }
  ]
}
```

---

## 📡 WebSocket Events

**URL:** `ws://localhost:3001`

### Eventos Enviados pelo Servidor:

#### 1. Nova Medição
```json
{
  "type": "measurement",
  "data": {
    "timestamp": "2026-02-04T14:30:00Z",
    "target": "google",
    "latency_ms": 15,
    "is_alive": true
  }
}
```

#### 2. Mudança de Status
```json
{
  "type": "status_change",
  "data": {
    "previous": "healthy",
    "current": "degraded",
    "reason": "high_latency",
    "affected_targets": ["google"]
  }
}
```

#### 3. Evento Crítico
```json
{
  "type": "critical_event",
  "data": {
    "event_type": "outage_start",
    "severity": "high",
    "description": "Internet offline detectado",
    "timestamp": "2026-02-04T14:30:00Z"
  }
}
```

---

## 🤖 Bot Telegram - Comandos e Mensagens

### Comandos Disponíveis:

```
/start - Inicia o bot e mostra menu
/status - Status atual da conexão
/stats - Estatísticas das últimas 24h
/history - Histórico de quedas
/help - Ajuda e informações
```

### Mensagens Automáticas:

#### 1. Alerta de Queda
```
🚨 ALERTA: Internet Offline

⏰ Horário: 14:30:05
📍 Diagnóstico: Conexão com 8.8.8.8 perdida
🔴 Gateway local: OK (2ms)
🔴 DNS operadora: OK (8ms)
🔴 Internet: OFFLINE

Possíveis causas:
• Problema na operadora
• Falha de rota internacional
```

#### 2. Recuperação
```
✅ Conexão Restaurada

⏰ Queda: 14:30:05
⏰ Retorno: 14:32:18
⏱️ Duração: 2m 13s

✅ Todos os serviços operacionais
```

#### 3. Relatório Diário (20:00)
```
📊 Relatório Diário - 04/02/2026

📈 Uptime: 99.8%
📉 Latência média: 18.5ms
📦 Packet loss: 0.02%
🔻 Quedas: 2 (total: 3min)

💡 Resumo: Conexão estável
```

### Configuração:
1. Criar bot em [@BotFather](https://t.me/botfather)
2. Copiar token para `.env`
3. Enviar `/start` para o bot para registrar chat_id

---

## 🎨 Design System - Frontend

### Paleta de Cores (Dark Mode)

```css
:root {
  /* Backgrounds */
  --bg-primary: #0f172a;      /* Slate 900 */
  --bg-secondary: #1e293b;    /* Slate 800 */
  --bg-card: rgba(30, 41, 59, 0.7);
  
  /* Textos */
  --text-primary: #f8fafc;    /* Slate 50 */
  --text-secondary: #94a3b8;  /* Slate 400 */
  --text-muted: #64748b;      /* Slate 500 */
  
  /* Cores de Status */
  --color-success: #10b981;   /* Emerald 500 */
  --color-warning: #f59e0b;   /* Amber 500 */
  --color-danger: #ef4444;    /* Red 500 */
  --color-info: #3b82f6;      /* Blue 500 */
  
  /* Cores de Latência */
  --latency-good: #10b981;    /* < 30ms */
  --latency-medium: #f59e0b;  /* 30-100ms */
  --latency-bad: #ef4444;     /* > 100ms */
  
  /* Efeitos */
  --glass-border: rgba(255, 255, 255, 0.1);
  --glass-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
}
```

### Tipografia

```
Fonte Principal: Inter (Google Fonts)
- Headers: 600 weight
- Body: 400 weight
- Monospace: JetBrains Mono (para números/timestamps)

Tamanhos:
- H1: 24px
- H2: 20px
- H3: 16px
- Body: 14px
- Small: 12px
```

### Componentes Visuais

#### 1. Cards (Glassmorphism)
```
- Background: rgba(30, 41, 59, 0.7)
- Backdrop-filter: blur(10px)
- Border: 1px solid rgba(255, 255, 255, 0.1)
- Border-radius: 16px
- Padding: 20px
- Box-shadow: 0 8px 32px rgba(0, 0, 0, 0.37)
- Hover: translateY(-2px) + brightness increase
```

#### 2. Status Indicators
```
- Pulse animation para online
- 3 tamanhos: sm (8px), md (12px), lg (16px)
- Glow effect baseado na cor
```

#### 3. Gráficos (Recharts)
```
- Line chart com área preenchida
- Gradient fill baseado no valor
- Tooltip customizado com glass effect
- Grid lines sutis (rgba(255,255,255,0.05))
- Animação suave de entrada
```

---

## 📊 Layout do Dashboard

### Desktop (1440px+)

```
┌─────────────────────────────────────────────────────────────┐
│  🌐 Monitor          [🟢 Online]  Última atual: 14:30:05   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌────┐│
│  │   Latência   │ │ Packet Loss  │ │   Uptime     │ │... ││
│  │   18.5 ms    │ │    0.02%     │ │   99.8%      │ │    ││
│  │   ▼ 2ms ↓    │ │   ▼ 0% ↓     │ │   ───        │ │    ││
│  └──────────────┘ └──────────────┘ └──────────────┘ └────┘│
│                                                             │
│  ┌───────────────────────────────────────────────────────┐│
│  │  📈 Latência (últimas 6 horas)                        ││
│  │                                                       ││
│  │    ╭──────────────────────────────────────────╮      ││
│  │   ╱                                            ╲     ││
│  │  ╱                                              ╲    ││
│  │ ╱                                                ╲   ││
│  │╱                                                  ╲  ││
│  └───────────────────────────────────────────────────────┘│
│                                                             │
│  ┌────────────────────────┐ ┌───────────────────────────┐  │
│  │  📊 Distribuição       │ │  📋 Timeline de Eventos   │  │
│  │                        │ │                           │  │
│  │   [Pie Chart]          │ │   🟢 14:30 Normal         │  │
│  │                        │ │   🔴 12:15 Queda (2m)     │  │
│  │                        │ │   🟢 12:13 Recuperado     │  │
│  └────────────────────────┘ └───────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Mobile (< 768px)

```
┌─────────────────────────────┐
│  🌐 Monitor    [🟢] 14:30  │
├─────────────────────────────┤
│                             │
│  ┌─────────────────────┐   │
│  │ Latência: 18.5 ms   │   │
│  │ ▼ 2ms (vs última h) │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ Packet Loss: 0.02%  │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ Uptime: 99.8%       │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │   [Gráfico]         │   │
│  │   (scrollable)      │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │ Timeline            │   │
│  │ (lista scrollable)  │   │
│  └─────────────────────┘   │
│                             │
└─────────────────────────────┘
```

---

## 🔄 Fluxo de Diagnóstico Inteligente

```
A cada 5 segundos:

1. DETECTAR GATEWAY AUTOMATICAMENTE
   └─► Executar: route print (Windows) / ip route (Linux/Mac)
   └─► Extrair: Gateway padrão (ex: 192.168.1.1)

2. TESTAR NÍVEL 1: Gateway Local
   └─► Ping para 192.168.1.1
   └─► Se FALHAR → Problema: WiFi/Cabo local
       └─► Registrar evento: "Falha na rede local"
       └─► Não testar níveis superiores
   └─► Se OK → Prosseguir

3. TESTAR NÍVEL 2: DNS da Operadora
   └─► Resolver: nslookup google.com
   └─► Extrair: Primeiro IP do DNS (ex: 200.222.145.1)
   └─► Ping para DNS da operadora
   └─► Se FALHAR → Problema: Link da operadora
       └─► Registrar evento: "Falha no link da operadora"
   └─► Se OK → Prosseguir

4. TESTAR NÍVEL 3: Internet Global
   └─► Ping para 8.8.8.8 (Google)
   └─► Ping para 1.1.1.1 (Cloudflare)
   └─► Se AMBOS FALHAREM → Problema: Rota internacional
       └─► Registrar evento: "Falha de rota internacional"
   └─► Se um OK → Internet operacional (degradada)
   └─► Se ambos OK → Internet saudável

5. SALVAR MÉTRICAS
   └─► Inserir no SQLite (todas as medições)
   └─► Emitir via WebSocket (para frontend em tempo real)

6. VERIFICAR ALERTAS
   └─► Se falha por > 2 minutos → Enviar alerta Telegram
   └─► Se recuperação após falha → Enviar notificação
   └─► Se 20:00 → Enviar relatório diário
```

---

## 🛠️ Stack Tecnológica Detalhada

### Backend Dependencies

```json
{
  "dependencies": {
    "fastify": "^4.24.0",
    "@fastify/cors": "^8.4.0",
    "@fastify/websocket": "^8.2.0",
    "better-sqlite3": "^9.0.0",
    "node-ping": "^0.1.0",
    "node-telegram-bot-api": "^0.63.0",
    "node-cron": "^3.0.3",
    "dotenv": "^16.3.0",
    "date-fns": "^2.30.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.8.0",
    "@types/node-cron": "^3.0.11",
    "typescript": "^5.2.0",
    "tsx": "^4.0.0"
  }
}
```

### Frontend Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "socket.io-client": "^4.7.0",
    "recharts": "^2.10.0",
    "date-fns": "^2.30.0",
    "lucide-react": "^0.294.0",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.2.0",
    "vite": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0"
  }
}
```

---

## 📋 Checklist de Implementação

### Fase 1: Backend Core (30 min)
- [ ] Setup projeto Node + TypeScript
- [ ] Configurar SQLite e criar tabelas
- [ ] Implementar detecção automática de gateway
- [ ] Criar serviço de ping com 3 níveis
- [ ] Salvar métricas no banco

### Fase 2: API + WebSocket (20 min)
- [ ] Configurar servidor Fastify
- [ ] Implementar endpoints REST
- [ ] Configurar WebSocket Server
- [ ] Testar integração frontend-backend

### Fase 3: Telegram Bot (15 min)
- [ ] Criar bot no @BotFather
- [ ] Implementar comandos básicos
- [ ] Configurar alertas automáticos
- [ ] Testar envio de mensagens

### Fase 4: Frontend React (45 min)
- [ ] Setup Vite + React + Tailwind
- [ ] Criar layout principal (Dashboard)
- [ ] Implementar cards de status
- [ ] Integrar gráfico Recharts
- [ ] Conectar WebSocket para realtime
- [ ] Implementar tema dark

### Fase 5: Integração e Testes (20 min)
- [ ] Testar fluxo completo
- [ ] Verificar persistência de dados
- [ ] Testar notificações Telegram
- [ ] Ajustar UI/UX
- [ ] Criar documentação de execução

**Tempo Total Estimado:** ~2h 10min

---

## 🚀 Comandos de Execução

### Desenvolvimento

```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev
```

### Produção (Local)

```bash
# Build frontend
cd frontend
npm run build

# Iniciar backend (serve frontend estático)
cd ../backend
npm run build
npm start
```

### Docker (Opcional)

```bash
# Build e execução
docker-compose up -d

# Logs
docker-compose logs -f backend
```

---

## 📝 Variáveis de Ambiente (.env)

```env
# Servidor
PORT=3001
NODE_ENV=development

# Banco de Dados
DB_PATH=./data/monitor.db

# Telegram Bot
TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_CHAT_ID=seu_chat_id_aqui

# Configurações de Monitoramento
POLL_INTERVAL_MS=5000
ALERT_THRESHOLD_MINUTES=2
RETENTION_DAYS=30

# Frontend (desenvolvimento)
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001
```

---

## 🎯 Próximos Passos (Pós-MVP)

### Versão 1.1
- [ ] Autenticação JWT (opcional)
- [ ] Teste de velocidade (speedtest)
- [ ] Exportação CSV/PDF
- [ ] Múltiplos usuários Telegram

### Versão 1.2
- [ ] Dashboard responsivo aprimorado
- [ ] Análise preditiva (machine learning simples)
- [ ] Comparação com histórico
- [ ] Dark/Light mode toggle

### Versão 2.0
- [ ] Deploy cloud (Supabase/Neon)
- [ ] Acesso remoto via web
- [ ] App mobile (PWA ou React Native)
- [ ] Integração com IFTTT/n8n

---

## 📞 Suporte e Contribuição

Para dúvidas ou sugestões:
- Abrir issue no GitHub
- Contato via Telegram: @seu_bot

---

**Documentação criada em:** 04/02/2026  
**Última atualização:** 04/02/2026  
**Versão:** 1.0.0
