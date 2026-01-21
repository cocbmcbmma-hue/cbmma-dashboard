# Guia de Deploy Permanente - Dashboard OPERAÇÃO KIDS

Este documento descreve como transformar o dashboard em um site permanente com deploy em produção.

## 📋 Pré-requisitos

- Node.js 22.x
- pnpm
- Nginx (para reverse proxy)
- Docker (opcional, para containerização)
- Acesso a um servidor ou VPS

## 🚀 Opção 1: Deploy em Servidor Linux (Recomendado para Produção)

### 1. Preparar o Servidor

```bash
# Atualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Instalar pnpm
npm install -g pnpm

# Instalar Nginx
sudo apt install -y nginx

# Instalar PM2 (gerenciador de processos)
npm install -g pm2
```

### 2. Clonar e Configurar o Projeto

```bash
# Clonar o repositório
cd /opt
sudo git clone <seu-repositorio> operacao-kids-dashboard
cd operacao-kids-dashboard

# Instalar dependências
pnpm install

# Sincronizar dados inicialmente
node sync-google-sheets.mjs

# Fazer build de produção
pnpm build
```

### 3. Configurar PM2 para Gerenciar o Processo

```bash
# Criar arquivo de configuração PM2
cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'operacao-kids-dashboard',
      script: './dist/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000
      },
      error_file: '/var/log/dashboard/error.log',
      out_file: '/var/log/dashboard/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true
    },
    {
      name: 'operacao-kids-sync',
      script: 'sync-google-sheets.mjs',
      instances: 1,
      exec_mode: 'fork',
      cron_restart: '0 * * * *', // Executar a cada hora
      env: {
        NODE_ENV: 'production'
      },
      error_file: '/var/log/dashboard/sync-error.log',
      out_file: '/var/log/dashboard/sync-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
EOF

# Iniciar com PM2
pm2 start ecosystem.config.js

# Salvar configuração para iniciar automaticamente
pm2 save
pm2 startup

# Verificar status
pm2 status
pm2 logs
```

### 4. Configurar Nginx como Reverse Proxy

```bash
# Criar arquivo de configuração Nginx
sudo cp nginx.conf /etc/nginx/sites-available/operacao-kids

# Editar configuração com seu domínio
sudo nano /etc/nginx/sites-available/operacao-kids

# Ativar o site
sudo ln -s /etc/nginx/sites-available/operacao-kids /etc/nginx/sites-enabled/

# Testar configuração
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
```

### 5. Configurar SSL com Let's Encrypt

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Gerar certificado
sudo certbot certonly --nginx -d seu-dominio.com

# Atualizar arquivo Nginx com certificados
sudo nano /etc/nginx/sites-available/operacao-kids
# Adicionar paths dos certificados

# Testar renovação automática
sudo certbot renew --dry-run
```

### 6. Configurar Sincronização Automática

```bash
# Editar crontab
crontab -e

# Adicionar linha para sincronização a cada hora
0 * * * * /opt/operacao-kids-dashboard/sync-cron.sh

# Verificar logs
tail -f /var/log/dashboard-sync.log
```

## 🐳 Opção 2: Deploy com Docker

### 1. Build da Imagem Docker

```bash
# Build da imagem
docker build -t operacao-kids-dashboard:latest .

# Verificar imagem
docker images
```

### 2. Executar com Docker Compose

```bash
# Iniciar serviços
docker-compose up -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f dashboard
docker-compose logs -f sync-scheduler
```

### 3. Configurar Nginx com Docker

```bash
# Criar rede Docker
docker network create dashboard-network

# Conectar containers à rede
docker-compose down
# Editar docker-compose.yml para usar a rede
docker-compose up -d
```

## ☁️ Opção 3: Deploy em Plataformas Cloud

### Railway.app

```bash
# Instalar CLI
npm i -g @railway/cli

# Login
railway login

# Inicializar projeto
railway init

# Deploy
railway up
```

### Render.com

1. Conectar repositório GitHub
2. Criar novo Web Service
3. Configurar:
   - Build Command: `pnpm install && pnpm build`
   - Start Command: `NODE_ENV=production node dist/index.js`
   - Environment: Production

### Vercel

```bash
# Instalar CLI
npm i -g vercel

# Deploy
vercel

# Configurar variáveis de ambiente
vercel env add
```

## 🔄 Sincronização Automática

### Via Cron Job

```bash
# Editar crontab
crontab -e

# Adicionar:
0 * * * * cd /opt/operacao-kids-dashboard && node sync-google-sheets.mjs >> /var/log/dashboard-sync.log 2>&1
```

### Via PM2 (Recomendado)

Já configurado no arquivo `ecosystem.config.js` com `cron_restart: '0 * * * *'`

### Via GitHub Actions

```yaml
# .github/workflows/sync.yml
name: Sincronizar Google Sheets

on:
  schedule:
    - cron: '0 * * * *'  # A cada hora

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '22'
      - run: npm install -g pnpm
      - run: pnpm install
      - run: node sync-google-sheets.mjs
      - uses: actions/upload-artifact@v2
        with:
          name: data
          path: client/public/data.json
```

## 📊 Monitoramento

### PM2 Monitoring

```bash
# Instalar PM2 Plus
pm2 plus

# Monitorar em tempo real
pm2 monit

# Ver logs
pm2 logs
```

### Nginx Monitoring

```bash
# Verificar status
sudo systemctl status nginx

# Ver logs
sudo tail -f /var/log/nginx/operacao-kids-access.log
sudo tail -f /var/log/nginx/operacao-kids-error.log
```

### Docker Monitoring

```bash
# Ver status
docker-compose ps

# Ver logs
docker-compose logs -f

# Estatísticas
docker stats
```

## 🔐 Segurança

### Firewall

```bash
# UFW (Ubuntu)
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Backup Automático

```bash
# Script de backup
cat > backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/backups/dashboard"
mkdir -p $BACKUP_DIR
cp /opt/operacao-kids-dashboard/client/public/data.json $BACKUP_DIR/data-$(date +%Y%m%d-%H%M%S).json
# Manter apenas últimos 30 dias
find $BACKUP_DIR -mtime +30 -delete
EOF

# Adicionar ao crontab
0 0 * * * /opt/operacao-kids-dashboard/backup.sh
```

## 📝 Variáveis de Ambiente

```bash
# .env.production
NODE_ENV=production
PORT=3000
SPREADSHEET_ID=1el0rys-17tz3_iBpNG-GeBmv8pFlaiKfLCoBvVqCnhg
LOG_LEVEL=info
```

## 🆘 Troubleshooting

### Aplicação não inicia

```bash
# Verificar logs
pm2 logs operacao-kids-dashboard

# Verificar porta
sudo lsof -i :3000

# Verificar processo
ps aux | grep node
```

### Sincronização não funciona

```bash
# Testar manualmente
cd /opt/operacao-kids-dashboard
node sync-google-sheets.mjs

# Verificar logs
tail -f /var/log/dashboard-sync.log

# Verificar arquivo data.json
ls -la client/public/data.json
```

### Nginx retorna 502

```bash
# Verificar se aplicação está rodando
pm2 status

# Reiniciar aplicação
pm2 restart operacao-kids-dashboard

# Verificar logs Nginx
sudo tail -f /var/log/nginx/operacao-kids-error.log
```

## 📞 Suporte

Para dúvidas sobre deploy:
1. Consulte a documentação oficial das plataformas
2. Verifique os logs da aplicação
3. Teste a sincronização manualmente

## ✅ Checklist de Deploy

- [ ] Servidor/VPS preparado
- [ ] Node.js e pnpm instalados
- [ ] Projeto clonado e dependências instaladas
- [ ] Build de produção realizado
- [ ] PM2 configurado e rodando
- [ ] Nginx configurado
- [ ] SSL/HTTPS ativo
- [ ] Sincronização automática configurada
- [ ] Backups configurados
- [ ] Monitoramento ativo
- [ ] Firewall configurado
- [ ] Testes de acesso realizados

---

**Última atualização**: 21 de Janeiro de 2026
