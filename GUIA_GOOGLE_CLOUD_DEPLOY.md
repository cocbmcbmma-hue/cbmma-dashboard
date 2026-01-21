# 🚀 Guia de Deploy no Google Cloud Run

## Visão Geral

O **Google Cloud Run** é um serviço gerenciado que executa contêineres Docker de forma serverless. É perfeito para o dashboard do CBMMA porque oferece:

- ✅ **Gratuito**: Até 2 milhões de requisições/mês
- ✅ **Automático**: Escala automaticamente conforme a demanda
- ✅ **HTTPS**: Certificado SSL automático
- ✅ **Rápido**: Deploy em minutos
- ✅ **Confiável**: 99.95% de uptime

## Pré-requisitos

Você já tem:
- ✅ Conta no Google Cloud (COCB-M CBMMA)
- ✅ Projeto ativo no GCP
- ✅ Código pronto para deploy

## Opção 1: Deploy via Google Cloud Console (Recomendado para Iniciantes)

### Passo 1: Preparar o Código

```bash
# Certifique-se de que está no diretório do projeto
cd /home/ubuntu/dashboard-cocb

# Verificar se o Dockerfile existe
ls -la Dockerfile
```

### Passo 2: Fazer Upload do Código

1. Acesse https://console.cloud.google.com
2. Clique em **"Cloud Run"** no menu lateral
3. Clique em **"Create Service"**
4. Selecione **"Continuously deploy from a Git repository"**
5. Clique em **"Set up with Cloud Build"**

### Passo 3: Conectar ao Repositório

1. Selecione **"GitHub"** (ou GitLab/Bitbucket)
2. Autorize o acesso ao seu repositório
3. Selecione o repositório `cbmma-dashboard`
4. Selecione a branch `main`

### Passo 4: Configurar o Build

1. **Build type**: Selecione **"Dockerfile"**
2. **Dockerfile location**: `/Dockerfile`
3. Clique em **"Save"**

### Passo 5: Configurar o Serviço

| Campo | Valor |
|-------|-------|
| **Service name** | `cbmma-dashboard` |
| **Region** | `us-central1` (ou `southamerica-east1` para Brasil) |
| **Authentication** | `Allow unauthenticated invocations` |
| **Memory** | `512 MB` |
| **CPU** | `1 CPU` |
| **Timeout** | `3600 seconds` |
| **Concurrency** | `80` |

### Passo 6: Variáveis de Ambiente

Clique em **"Runtime settings"** e adicione:

| Chave | Valor |
|-------|-------|
| `NODE_ENV` | `production` |
| `PORT` | `3000` |

### Passo 7: Deploy

Clique em **"Create"** e aguarde o deploy ser concluído (geralmente 5-10 minutos).

---

## Opção 2: Deploy via Google Cloud CLI (Avançado)

### Passo 1: Instalar Google Cloud CLI

```bash
# No seu computador local, instale o gcloud CLI
# https://cloud.google.com/sdk/docs/install

# Autenticar
gcloud auth login

# Definir o projeto
gcloud config set project SEU_PROJECT_ID
```

### Passo 2: Fazer Build e Deploy

```bash
# Clone o repositório
git clone https://github.com/seu-usuario/cbmma-dashboard.git
cd cbmma-dashboard

# Deploy direto
gcloud run deploy cbmma-dashboard \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --memory 512Mi \
  --cpu 1 \
  --timeout 3600 \
  --set-env-vars NODE_ENV=production
```

---

## Opção 3: Deploy via Cloud Build (CI/CD Automático)

### Passo 1: Conectar Repositório

```bash
gcloud builds connect --repository-name=cbmma-dashboard --repository-owner=seu-usuario --region=us-central1
```

### Passo 2: Criar Trigger

```bash
gcloud builds triggers create github \
  --repo-name=cbmma-dashboard \
  --repo-owner=seu-usuario \
  --branch-pattern=^main$ \
  --build-config=cloudbuild.yaml \
  --name=cbmma-dashboard-trigger
```

### Passo 3: Deploy Automático

Agora, toda vez que você fizer push para a branch `main`, o deploy será feito automaticamente!

---

## ✅ Após o Deploy

### URL Permanente

Você receberá uma URL como:
```
https://cbmma-dashboard-xxxxx-uc.a.run.app
```

### Adicionar Domínio Personalizado

1. Acesse **Cloud Run** → **Serviço cbmma-dashboard**
2. Clique em **"Manage Custom Domains"**
3. Clique em **"Add Mapping"**
4. Digite seu domínio (ex: `dashboard.cbmma.ma.gov.br`)
5. Siga as instruções para adicionar registros DNS

### Configurar Sincronização Automática

A sincronização com a planilha do Google Sheets ocorre automaticamente a cada hora. Para sincronizar manualmente:

1. Acesse o dashboard
2. Clique no botão **"Atualizar"**

---

## 🔄 Atualizar o Dashboard

### Opção A: Via Git Push (Automático)

```bash
# Fazer alterações no código
git add .
git commit -m "Atualização do dashboard"
git push origin main

# O deploy será feito automaticamente!
```

### Opção B: Via Cloud Console (Manual)

1. Acesse https://console.cloud.google.com
2. Vá para **Cloud Run** → **cbmma-dashboard**
3. Clique em **"Edit and Deploy New Revision"**
4. Faça as alterações e clique em **"Deploy"**

---

## 📊 Monitorar o Dashboard

### Logs em Tempo Real

```bash
gcloud run logs read cbmma-dashboard --limit 50
```

### Métricas

1. Acesse **Cloud Run** → **cbmma-dashboard**
2. Clique em **"Metrics"**
3. Visualize:
   - Requisições por segundo
   - Latência
   - Taxa de erro
   - Uso de memória

### Alertas

1. Acesse **Cloud Monitoring**
2. Clique em **"Create Policy"**
3. Configure alertas para:
   - Taxa de erro > 5%
   - Latência > 1000ms
   - Serviço indisponível

---

## 💰 Custos

### Plano Gratuito (Free Tier)

- 2.000.000 requisições/mês
- 360.000 GB-segundos/mês
- 180.000 vCPU-segundos/mês

### Após Ultrapassar o Limite

- Requisições: $0.40 por 1 milhão
- Computação: $0.00002400 por vCPU-segundo
- Rede: $0.12 por GB

**Estimativa para o CBMMA**: Provavelmente gratuito ou menos de $5/mês

---

## 🔐 Segurança

O Google Cloud Run fornece:

- ✅ HTTPS automático
- ✅ Isolamento de contêiner
- ✅ Firewall automático
- ✅ DDoS protection
- ✅ Criptografia em repouso e em trânsito

---

## 🛠️ Troubleshooting

### Erro: "Build failed"

**Solução**: Verifique os logs:
```bash
gcloud builds log <BUILD_ID>
```

### Erro: "Service unavailable"

**Solução**: Reinicie o serviço:
```bash
gcloud run deploy cbmma-dashboard --image gcr.io/$PROJECT_ID/cbmma-dashboard:latest
```

### Erro: "Out of memory"

**Solução**: Aumente a memória:
```bash
gcloud run deploy cbmma-dashboard \
  --memory 1Gi \
  --image gcr.io/$PROJECT_ID/cbmma-dashboard:latest
```

---

## 📞 Suporte

- **Google Cloud Docs**: https://cloud.google.com/run/docs
- **Suporte**: https://cloud.google.com/support
- **Comunidade**: https://stackoverflow.com/questions/tagged/google-cloud-run

---

**Versão**: 1.0
**Data**: 21 de Janeiro de 2026
**Status**: ✅ Pronto para Deploy no Google Cloud Run
