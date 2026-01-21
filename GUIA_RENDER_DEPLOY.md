# 🚀 Guia Rápido de Deploy no Render

## Opção 1: Deploy via GitHub (Recomendado)

### Passo 1: Enviar o código para o GitHub

```bash
# Se você não tiver git configurado:
git config --global user.email "seu@email.com"
git config --global user.name "Seu Nome"

# Clonar ou criar um repositório
git init
git add .
git commit -m "Dashboard CBMMA - Comando Operacional"
git branch -M main
git remote add origin https://github.com/seu-usuario/cbmma-dashboard.git
git push -u origin main
```

### Passo 2: Conectar ao Render

1. Acesse https://dashboard.render.com
2. Clique em **"New +"** → **"Web Service"**
3. Selecione **"Deploy an existing repository"**
4. Conecte sua conta GitHub
5. Selecione o repositório `cbmma-dashboard`
6. Clique em **"Connect"**

### Passo 3: Configurar o Deploy

1. **Name**: `cbmma-dashboard`
2. **Environment**: `Node`
3. **Build Command**: `pnpm install && pnpm build`
4. **Start Command**: `NODE_ENV=production node dist/index.js`
5. **Plan**: Selecione **"Free"** ou **"Starter"** (conforme sua necessidade)

### Passo 4: Adicionar Variáveis de Ambiente

Clique em **"Advanced"** e adicione:

| Chave | Valor |
|-------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `3000` |

### Passo 5: Deploy

Clique em **"Create Web Service"** e aguarde o deploy ser concluído.

---

## Opção 2: Deploy via Upload de Arquivo (Alternativa)

Se você não quiser usar GitHub:

1. Acesse https://dashboard.render.com
2. Clique em **"New +"** → **"Web Service"**
3. Selecione **"Deploy from a Git repository"** → **"Public Git repository"**
4. Cole a URL do repositório público (ou use um serviço como GitLab/Gitea)

---

## Opção 3: Deploy via Docker (Avançado)

Se preferir usar Docker:

1. Acesse https://dashboard.render.com
2. Clique em **"New +"** → **"Web Service"**
3. Selecione **"Deploy a Docker image"**
4. Configure conforme necessário

---

## ✅ Após o Deploy

Assim que o deploy for concluído:

1. **URL Permanente**: Você receberá uma URL como `https://cbmma-dashboard.onrender.com`
2. **Domínio Personalizado**: Você pode adicionar seu próprio domínio (ex: `dashboard.cbmma.ma.gov.br`)
3. **SSL/HTTPS**: Ativado automaticamente
4. **Sincronização**: Os dados serão atualizados automaticamente a cada hora

---

## 🔄 Sincronização Automática com Google Sheets

A sincronização está configurada para ocorrer automaticamente a cada hora. Se desejar sincronizar manualmente:

1. Acesse o dashboard em `https://seu-dominio.onrender.com`
2. Clique no botão **"Atualizar"** no topo da página

---

## 🛠️ Troubleshooting

### Erro: "Build failed"

**Solução**: Certifique-se de que:
- O arquivo `package.json` está no diretório raiz
- O arquivo `pnpm-lock.yaml` está presente
- Todas as dependências estão listadas em `package.json`

### Erro: "Port already in use"

**Solução**: O servidor está tentando usar uma porta já ocupada. Isso geralmente é resolvido automaticamente pelo Render.

### Erro: "Cannot find module"

**Solução**: Execute `pnpm install` localmente para verificar se há dependências faltando.

### Dashboard não atualiza dados

**Solução**: Verifique se a planilha do Google Sheets está acessível e se o ID da planilha está correto em `sync-google-sheets.mjs`.

---

## 📊 Monitoramento

No dashboard do Render, você pode:

- Ver logs em tempo real
- Monitorar uso de CPU e memória
- Configurar alertas
- Reiniciar o serviço
- Visualizar histórico de deploys

---

## 💰 Custos

- **Plano Free**: Gratuito, com limitações (ideal para começar)
- **Plano Starter**: $7/mês (recomendado para produção)
- **Plano Standard**: $12/mês (para aplicações maiores)

---

## 🔐 Segurança

O Render fornece:

- ✅ SSL/HTTPS automático
- ✅ Firewall DDoS
- ✅ Isolamento de rede
- ✅ Backups automáticos (em planos pagos)

---

## 📞 Suporte

Para dúvidas sobre o Render:
- Documentação: https://render.com/docs
- Suporte: https://render.com/support

Para dúvidas sobre o Dashboard CBMMA:
- Consulte o arquivo `DEPLOY_PERMANENTE.md`
- Consulte o arquivo `INSTRUÇÕES_PERMANENTE.md`

---

**Versão**: 1.0
**Data**: 21 de Janeiro de 2026
**Status**: ✅ Pronto para Deploy
