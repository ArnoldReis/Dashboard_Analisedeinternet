# 🌐 Sistema de Monitoramento de Internet

Sistema completo para monitoramento contínuo de conectividade de internet com dashboard em tempo real, diagnóstico inteligente em 3 camadas e notificações via Telegram.

![Dashboard Preview](./docs/dashboard-preview.png)

## ✨ Funcionalidades

- 📊 **Dashboard em Tempo Real** - Visualização de latência, packet loss e uptime
- 🔄 **Diagnóstico em 3 Camadas** - Gateway local → DNS da operadora → Internet global
- 🔔 **Notificações Telegram** - Alertas instantâneos de quedas e recuperações
- 📈 **Gráficos Interativos** - Histórico de latência com Recharts
- 💾 **Persistência Local** - SQLite com retenção de 30 dias
- 🎨 **Design Moderno** - Interface dark com glassmorphism
- 📱 **Responsivo** - Funciona em desktop, tablet e mobile

## 🚀 Instalação Rápida

### Pré-requisitos
- Node.js 18+ 
- NPM ou Yarn

### 1. Clone ou baixe o projeto
```bash
git clone <url-do-repositorio>
cd internet-monitor
```

### 2. Instale as dependências

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
cd ../frontend
npm install
```

### 3. Configure o ambiente

Copie o arquivo de exemplo:
```bash
cd ../backend
cp .env.example .env
```

Edite o arquivo `.env`:
```env
# Servidor
PORT=3001
NODE_ENV=development

# Banco de Dados
DB_PATH=./data/monitor.db

# Telegram Bot (opcional)
TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_CHAT_ID=seu_chat_id_aqui

# Configurações
POLL_INTERVAL_MS=5000
ALERT_THRESHOLD_MINUTES=2
RETENTION_DAYS=30
```

### 4. Inicie o sistema

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Acesse o dashboard

Abra no navegador: **http://localhost:5173**

---

## 📱 Configurando o Telegram (Opcional)

Para receber notificações no Telegram:

1. **Crie um bot:**
   - Abra o [@BotFather](https://t.me/botfather) no Telegram
   - Envie `/newbot` e siga as instruções
   - Copie o token recebido

2. **Obtenha seu Chat ID:**
   - Inicie uma conversa com o bot criado
   - Envie uma mensagem qualquer
   - Acesse: `https://api.telegram.org/bot<SEU_TOKEN>/getUpdates`
   - Procure pelo campo `"chat":{"id":123456789`

3. **Configure no .env:**
   ```env
   TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
   TELEGRAM_CHAT_ID=123456789
   ```

4. **Teste:**
   - Envie `/start` para o bot
   - Simule uma queda de internet (desligue o WiFi)
   - Você deve receber uma notificação!

---

## 🏗️ Arquitetura

```
internet-monitor/
├── backend/           # API + Poller + WebSocket
│   ├── src/
│   │   ├── services/  # Poller e utilidades de rede
│   │   ├── database/  # Repositório e schema
│   │   ├── routes/    # Endpoints REST
│   │   ├── websocket/ # Servidor WebSocket
│   │   └── config/    # Configurações
│   └── data/          # Banco SQLite
├── frontend/          # React + TypeScript + Tailwind
│   └── src/
│       ├── components/# Componentes React
│       └── hooks/     # Hooks customizados
└── PLANEJAMENTO.md    # Documentação completa
```

### Fluxo de Dados

```
[Poller] → [SQLite] → [WebSocket] → [Frontend]
    ↓
[Telegram Bot] (opcional)
```

---

## 🔌 API Endpoints

| Endpoint | Descrição |
|----------|-----------|
| `GET /api/metrics/latest` | Últimas medições |
| `GET /api/metrics/history?hours=6` | Histórico de latência |
| `GET /api/stats?period=24h` | Estatísticas agregadas |
| `GET /api/events` | Eventos (quedas, alertas) |
| `WS /ws` | WebSocket para dados em tempo real |

---

## 🎨 Design System

### Paleta de Cores (Dark Mode)

```
Background:    #0f172a (Slate 900)
Cards:         rgba(30, 41, 59, 0.7) + blur
Text Primary:  #f8fafc (Slate 50)
Text Secondary:#94a3b8 (Slate 400)

Success:       #10b981 (Emerald 500)
Warning:       #f59e0b (Amber 500)
Danger:        #ef4444 (Red 500)
Info:          #3b82f6 (Blue 500)
```

### Componentes Visuais

- **Glass Cards:** Efeito vidro fosco com borda sutil
- **Status Indicators:** Indicadores com animação pulse
- **Charts:** Gráficos Recharts com gradientes
- **Typography:** Inter (texto) + JetBrains Mono (números)

---

## ⚙️ Configurações Avançadas

### Alterar Intervalo de Polling

Editar `backend/.env`:
```env
POLL_INTERVAL_MS=10000  # Padrão: 5000ms (5 segundos)
```

### Alterar Retenção de Dados

```env
RETENTION_DAYS=7  # Padrão: 30 dias
```

### Configurar Alertas

```env
ALERT_THRESHOLD_MINUTES=5  # Tempo mínimo para alerta de queda
```

---

## 🐛 Troubleshooting

### Problema: Backend não inicia
**Solução:**
```bash
# Verifique se a porta 3001 está livre
lsof -i :3001  # Mac/Linux
netstat -ano | findstr :3001  # Windows

# Ou altere a porta no .env
PORT=3002
```

### Problema: Frontend não conecta ao backend
**Solução:**
- Verifique se o backend está rodando
- Confira se as URLs no frontend estão corretas
- Verifique CORS no backend

### Problema: Banco de dados não persiste
**Solução:**
```bash
# Verifique permissões da pasta data/
ls -la backend/data/

# Crie a pasta manualmente se necessário
mkdir -p backend/data
```

### Problema: Telegram não envia mensagens
**Solução:**
- Verifique se o token está correto
- Confira se você enviou `/start` para o bot
- Verifique o chat_id no arquivo .env

---

## 📝 Comandos Úteis

```bash
# Desenvolvimento
npm run dev          # Inicia em modo desenvolvimento

# Build
npm run build        # Compila TypeScript
npm start            # Inicia em produção

# Banco de Dados
# O banco SQLite fica em: backend/data/monitor.db
# Você pode abrir com: https://sqlitebrowser.org/
```

---

## 🗺️ Roadmap

### Versão 1.1 (Em breve)
- [x] Dashboard responsivo
- [ ] Notificações Telegram
- [ ] Teste de velocidade (speedtest)
- [ ] Exportação CSV/PDF

### Versão 2.0 (Futuro)
- [ ] Deploy cloud (Docker)
- [ ] App mobile (PWA)
- [ ] Autenticação JWT
- [ ] Múltiplos usuários
- [ ] Integração n8n/IFTTT

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

---

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE) para mais detalhes.

---

## 👨‍💻 Autor

Criado com ❤️ por [Seu Nome](https://github.com/seu-usuario)

---

## 🙏 Agradecimentos

- [React](https://react.dev/)
- [Fastify](https://www.fastify.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)
- [sql.js](https://sql.js.org/)

---

## 📞 Suporte

Em caso de dúvidas ou problemas:
- Abra uma [issue](https://github.com/seu-usuario/internet-monitor/issues)
- Entre em contato via Telegram: @seu_bot

---

**⭐ Se este projeto te ajudou, deixe uma estrela no GitHub!**
