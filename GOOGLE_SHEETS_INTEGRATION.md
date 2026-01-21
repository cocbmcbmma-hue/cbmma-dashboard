# Integração com Google Sheets - Dashboard Operação Kids

Este documento descreve como o dashboard está configurado para sincronizar dados automaticamente com o Google Sheets.

## 📋 Visão Geral

O dashboard da Operação Kids agora busca dados automaticamente do Google Sheets a cada **1 hora**. Isso permite que você mantenha os dados centralizados na planilha e o dashboard sempre atualizado.

**Planilha Google Sheets:**
- URL: https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/edit?usp=sharing
- ID: `1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk`
- Acesso: Público (qualquer pessoa com o link pode ler)

## 🔄 Como Funciona

### Frontend (Cliente)

1. **Hook `useGoogleSheetsData`** (`client/src/hooks/useGoogleSheetsData.ts`)
   - Busca dados do arquivo `data.json` local
   - Implementa cache com duração de 1 hora
   - Atualiza automaticamente a cada 1 hora
   - Permite atualização manual via botão "Atualizar"

2. **Componente `DataUpdateStatus`** (`client/src/components/dashboard/DataUpdateStatus.tsx`)
   - Mostra status da última atualização
   - Exibe contador para próxima atualização
   - Permite atualizar dados manualmente
   - Indica erros de sincronização

### Backend (Sincronização)

1. **Script `sync-google-sheets.mjs`**
   - Busca dados diretamente do Google Sheets via CSV export
   - Processa e formata os dados
   - Salva em `client/public/data.json`
   - Pode ser executado manualmente ou agendado

## 🚀 Como Usar

### Opção 1: Sincronização Manual

Para sincronizar dados manualmente do Google Sheets:

```bash
node sync-google-sheets.mjs
```

Isso atualizará o arquivo `data.json` com os dados mais recentes da planilha.

### Opção 2: Sincronização Automática (Recomendado)

#### No Servidor Manus

Se você estiver usando o Manus para hospedar, a sincronização pode ser configurada como um cron job:

```bash
# Executar sincronização a cada 1 hora
0 * * * * cd /home/ubuntu/operacao-kids-dashboard && node sync-google-sheets.mjs
```

#### Em Outro Servidor

Se você estiver usando outro servidor (Railway, Render, etc.), configure um cron job ou webhook:

```bash
# Crontab (Linux/Mac)
0 * * * * curl -X POST https://seu-servidor.com/api/sync-sheets
```

### Opção 3: Atualização Manual no Dashboard

No dashboard, há um botão "Atualizar" no topo que permite sincronizar dados manualmente sem esperar a próxima atualização automática.

## 📊 Estrutura das Abas do Google Sheets

O script espera as seguintes abas na planilha:

### 1. EQUIPES
| Coluna | Descrição |
|--------|-----------|
| EQUIPE | Nome da equipe (ex: EBR1, EB1) |
| TIPO | Tipo (EBR, EB, PM) |
| MEMBRO | Nome do membro |
| ORIGEM | Origem (BM, BPA, EB, PM) |

### 2. RECURSOS
| Coluna | Descrição |
|--------|-----------|
| CATEGORIA | MILITAR, VIATURA, EQUIPAMENTO |
| NOME | Nome do recurso |
| ESTADO/STATUS | Estado do recurso |
| COMBUSTÍVEL | Nível de combustível (opcional) |
| DISPONÍVEL | Quantidade disponível |
| EMPREGADO | Quantidade empregada |

### 3. MAPA DE AÇÕES
| Coluna | Descrição |
|--------|-----------|
| DATA | Data da ação (YYYY-MM-DD) |
| EQUIPE | Equipe responsável |
| QTDE | Quantidade de recursos |
| DESCRIÇÃO | Descrição da ação |
| PS | Ponto de saída |
| PO | Ponto de operação |
| SAÍDA | Hora de saída |
| CHEGADA | Hora de chegada |
| DESLOCAMENTO | Distância/deslocamento |
| MOTORISTA | Nome do motorista |

### 4. HISTÓRICO DE AÇÕES
Mesma estrutura de "MAPA DE AÇÕES"

### 5. INSTITUIÇÕES ENVOLVIDAS
Qualquer formato com nomes de instituições

## 🔐 Segurança

- A planilha está configurada com **acesso público** para leitura
- O dashboard **não modifica** dados no Google Sheets
- Dados são armazenados em cache local por 1 hora
- Sem necessidade de chave de API

## ⚙️ Configuração Avançada

### Alterar Intervalo de Atualização

Para mudar o intervalo de atualização (padrão: 1 hora):

**Em `client/src/pages/Home.tsx`:**
```typescript
// Alterar de 60 * 60 * 1000 (1 hora) para outro valor
const { data, loading, error, lastUpdate, refetch } = useGoogleSheetsData(
  30 * 60 * 1000 // 30 minutos
);
```

### Usar API do Google Sheets

Se preferir usar a API oficial do Google Sheets (requer chave de API):

```typescript
import { useGoogleSheetsAPI } from '@/hooks/useGoogleSheetsData';

// No componente
const { data, loading, error, lastUpdate, refetch } = useGoogleSheetsAPI(60 * 60 * 1000);
```

## 🐛 Troubleshooting

### Dados não atualizam

1. Verifique se a planilha está acessível: https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/edit?usp=sharing
2. Clique no botão "Atualizar" no dashboard
3. Verifique o console do navegador para erros
4. Execute manualmente: `node sync-google-sheets.mjs`

### Erro "Falha ao carregar dados"

- Verifique a conexão com a internet
- Verifique se a planilha está compartilhada publicamente
- Tente atualizar manualmente

### Dados em cache expirado

O dashboard usa cache local por 1 hora. Para forçar atualização:
1. Clique no botão "Atualizar" no dashboard
2. Ou limpe o localStorage do navegador (F12 → Application → Local Storage)

## 📝 Notas Importantes

- O dashboard busca dados do arquivo `data.json` local, não diretamente do Google Sheets
- Para atualizar dados, execute o script `sync-google-sheets.mjs` ou clique em "Atualizar"
- O cache local evita requisições excessivas ao Google Sheets
- A sincronização automática deve ser configurada no servidor de hospedagem

## 🔗 Links Úteis

- [Google Sheets API](https://developers.google.com/sheets/api)
- [Documentação do Dashboard](./README.md)
- [Planilha da Operação Kids](https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/edit?usp=sharing)
