# Dashboard OPERAÇÃO KIDS - Site Permanente

## 🌐 Transformando em Site Permanente

O dashboard foi preparado para ser transformado em um site permanente. Existem várias opções de deploy conforme sua necessidade.

## 📊 Status Atual

✅ **Build de Produção**: Completo
✅ **Sincronização Automática**: Configurada
✅ **Testes**: Validados
✅ **Documentação**: Completa

## 🚀 Opções de Deploy

### Opção 1: Servidor Linux Próprio (Recomendado)

**Vantagens:**
- Controle total
- Custo previsível
- Sem dependências de terceiros

**Passos:**
1. Adquirir um VPS (DigitalOcean, Linode, AWS, etc.)
2. Seguir guia em `DEPLOY_PERMANENTE.md`
3. Usar PM2 para gerenciar processos
4. Configurar Nginx como reverse proxy

**Tempo de Setup**: ~1-2 horas

### Opção 2: Docker (Recomendado para Escalabilidade)

**Vantagens:**
- Fácil de escalar
- Portável entre ambientes
- Gerenciamento simplificado

**Passos:**
1. Instalar Docker e Docker Compose
2. Executar: `docker-compose up -d`
3. Configurar Nginx/Traefik como reverse proxy

**Tempo de Setup**: ~30 minutos

### Opção 3: Plataformas Cloud (Recomendado para Iniciantes)

**Opções disponíveis:**
- **Railway.app**: Mais simples, ótimo suporte
- **Render.com**: Bom custo-benefício
- **Vercel**: Para aplicações serverless
- **Heroku**: Tradicional, fácil deploy

**Vantagens:**
- Sem gerenciamento de servidor
- SSL automático
- Escalabilidade automática

**Tempo de Setup**: ~15 minutos

## 📋 Checklist para Deploy Permanente

### Antes de Fazer Deploy

- [ ] Testar sincronização manualmente
- [ ] Verificar se todos os dados estão corretos
- [ ] Fazer backup da planilha
- [ ] Definir domínio/URL
- [ ] Preparar certificado SSL (se necessário)
- [ ] Configurar backups automáticos

### Configuração de Produção

- [ ] Variáveis de ambiente configuradas
- [ ] Logs configurados
- [ ] Monitoramento ativo
- [ ] Alertas configurados
- [ ] Sincronização automática testada
- [ ] Firewall configurado

### Pós-Deploy

- [ ] Testar acesso público
- [ ] Verificar sincronização automática
- [ ] Monitorar performance
- [ ] Configurar backups
- [ ] Documentar processo

## 🔧 Configurações Necessárias

### Variáveis de Ambiente

```bash
NODE_ENV=production
PORT=3000
SPREADSHEET_ID=1el0rys-17tz3_iBpNG-GeBmv8pFlaiKfLCoBvVqCnhg
```

### Sincronização Automática

A sincronização está configurada para rodar **a cada 1 hora** automaticamente. Opções:

1. **Cron Job** (Linux)
   ```bash
   0 * * * * cd /opt/operacao-kids-dashboard && node sync-google-sheets.mjs
   ```

2. **PM2** (Recomendado)
   ```bash
   pm2 start ecosystem.config.js
   ```

3. **Docker** (Automático)
   ```bash
   docker-compose up -d
   ```

## 🌍 Domínio e DNS

### Registrar Domínio

1. Escolher registrador (GoDaddy, Namecheap, etc.)
2. Registrar domínio (ex: operacao-kids.com.br)
3. Apontar DNS para seu servidor

### Configurar DNS

**Exemplo com DigitalOcean:**
```
A Record: @ → IP_DO_SERVIDOR
A Record: www → IP_DO_SERVIDOR
```

**Exemplo com Cloudflare:**
```
A Record: operacao-kids.com.br → IP_DO_SERVIDOR
CNAME: www → operacao-kids.com.br
```

## 🔒 SSL/HTTPS

### Let's Encrypt (Gratuito)

```bash
# Com Certbot
sudo certbot certonly --nginx -d seu-dominio.com

# Renovação automática
sudo certbot renew --dry-run
```

### Certificado Pago

Alternativas: Sectigo, DigiCert, GlobalSign

## 📈 Performance

### Otimizações Implementadas

- ✅ Compressão Gzip
- ✅ Cache de assets estáticos
- ✅ Minificação de código
- ✅ Lazy loading de componentes
- ✅ CDN pronto para integração

### Monitoramento

```bash
# PM2 Monitoring
pm2 monit

# Nginx
sudo tail -f /var/log/nginx/operacao-kids-access.log

# Aplicação
pm2 logs operacao-kids-dashboard
```

## 🔄 Atualizações

### Atualizar Código

```bash
cd /opt/operacao-kids-dashboard
git pull origin main
pnpm install
pnpm build
pm2 restart operacao-kids-dashboard
```

### Atualizar Dependências

```bash
pnpm update
pnpm build
pm2 restart operacao-kids-dashboard
```

## 💾 Backups

### Backup Automático

```bash
# Script de backup diário
0 0 * * * /opt/operacao-kids-dashboard/backup.sh

# Manter últimos 30 dias
find /backups/dashboard -mtime +30 -delete
```

### Restaurar Backup

```bash
cp /backups/dashboard/data-YYYYMMDD-HHMMSS.json \
   /opt/operacao-kids-dashboard/client/public/data.json
```

## 📞 Suporte Técnico

### Recursos

- 📖 [DEPLOY_PERMANENTE.md](./DEPLOY_PERMANENTE.md) - Guia detalhado de deploy
- 📖 [GOOGLE_SHEETS_INTEGRATION.md](./GOOGLE_SHEETS_INTEGRATION.md) - Integração com planilha
- 📖 [INSTRUÇÕES.md](./INSTRUÇÕES.md) - Uso do dashboard

### Troubleshooting

**Problema**: Aplicação não inicia
```bash
pm2 logs operacao-kids-dashboard
# Verificar erro e corrigir
```

**Problema**: Sincronização não funciona
```bash
cd /opt/operacao-kids-dashboard
node sync-google-sheets.mjs
# Verificar se há erro
```

**Problema**: Nginx retorna 502
```bash
pm2 status
pm2 restart operacao-kids-dashboard
```

## 🎯 Próximos Passos

1. **Escolher opção de deploy** (Servidor, Docker, Cloud)
2. **Preparar ambiente** (Instalar dependências, configurar domínio)
3. **Fazer deploy** (Seguir guia específico)
4. **Configurar sincronização automática**
5. **Testar acesso público**
6. **Configurar monitoramento**
7. **Documentar processo**

## 📊 Estimativa de Custos

| Opção | Custo Mensal | Setup |
|-------|-------------|-------|
| VPS Linux | $5-20 | Médio |
| Docker (VPS) | $5-20 | Médio |
| Railway.app | $5-50 | Fácil |
| Render.com | $7-25 | Fácil |
| Vercel | $0-20 | Fácil |
| Heroku | $7-50 | Fácil |

## ✅ Validação Final

Após fazer deploy, validar:

- [ ] Dashboard acessível via URL pública
- [ ] Todos os dados exibindo corretamente
- [ ] Sincronização automática funcionando
- [ ] SSL/HTTPS ativo
- [ ] Performance aceitável
- [ ] Logs sendo registrados
- [ ] Backups funcionando
- [ ] Monitoramento ativo

---

**Versão**: 1.0
**Última atualização**: 21 de Janeiro de 2026
**Status**: ✅ Pronto para Deploy Permanente
