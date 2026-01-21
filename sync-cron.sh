#!/bin/bash

# Script para sincronizar dados do Google Sheets com o dashboard
# Executado automaticamente a cada hora via cron

PROJECT_DIR="/home/ubuntu/dashboard-cocb"
LOG_FILE="/var/log/dashboard-sync.log"

# Criar diretório de logs se não existir
mkdir -p $(dirname "$LOG_FILE")

# Executar sincronização
cd "$PROJECT_DIR"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Iniciando sincronização..." >> "$LOG_FILE"

# Executar o script de sincronização
node sync-google-sheets.mjs >> "$LOG_FILE" 2>&1

# Verificar se foi bem-sucedido
if [ $? -eq 0 ]; then
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Sincronização concluída com sucesso" >> "$LOG_FILE"
else
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Erro na sincronização" >> "$LOG_FILE"
fi

echo "" >> "$LOG_FILE"
