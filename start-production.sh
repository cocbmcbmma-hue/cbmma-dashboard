#!/bin/bash

# Script para iniciar o dashboard em modo produção
# Com sincronização automática e gerenciamento de processos

PROJECT_DIR="/home/ubuntu/dashboard-cocb"
LOG_DIR="/var/log/dashboard"
PID_FILE="/var/run/dashboard.pid"
SYNC_LOG="$LOG_DIR/sync.log"
SERVER_LOG="$LOG_DIR/server.log"

# Criar diretórios necessários
mkdir -p "$LOG_DIR"
mkdir -p $(dirname "$PID_FILE")

echo "=========================================="
echo "Dashboard OPERAÇÃO KIDS - Inicialização"
echo "=========================================="
echo ""

# Função para limpar ao sair
cleanup() {
    echo "Encerrando dashboard..."
    if [ -f "$PID_FILE" ]; then
        kill $(cat "$PID_FILE") 2>/dev/null || true
        rm "$PID_FILE"
    fi
    exit 0
}

trap cleanup SIGTERM SIGINT

# Sincronizar dados inicialmente
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Sincronizando dados inicialmente..."
cd "$PROJECT_DIR"
node sync-google-sheets.mjs >> "$SYNC_LOG" 2>&1

# Iniciar servidor de produção
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Iniciando servidor de produção..."
NODE_ENV=production node dist/index.js >> "$SERVER_LOG" 2>&1 &
echo $! > "$PID_FILE"

echo "✅ Dashboard iniciado com sucesso"
echo ""
echo "Logs:"
echo "  - Servidor: $SERVER_LOG"
echo "  - Sincronização: $SYNC_LOG"
echo ""
echo "Configurar sincronização automática com cron:"
echo "  0 * * * * $PROJECT_DIR/sync-cron.sh"
echo ""

# Manter o script rodando
wait $(cat "$PID_FILE")
