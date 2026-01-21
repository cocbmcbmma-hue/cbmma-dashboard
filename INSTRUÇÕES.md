# Dashboard OPERAÇÃO KIDS - Instruções de Uso

## Visão Geral

Este dashboard foi criado para monitorar em tempo real as equipes, recursos e ações da OPERAÇÃO KIDS. Os dados são sincronizados automaticamente com a planilha do Google Sheets.

## Acesso ao Dashboard

**URL de Acesso**: https://3000-ie099s5c18krd2p6lvofb-2340d472.us1.manus.computer

> **Nota**: Esta URL é temporária e válida apenas enquanto o servidor estiver em execução no ambiente de desenvolvimento.

## Planilha Integrada

O dashboard está configurado para buscar dados da seguinte planilha:
- **URL**: https://docs.google.com/spreadsheets/d/1el0rys-17tz3_iBpNG-GeBmv8pFlaiKfLCoBvVqCnhg/edit?usp=sharing
- **ID**: 1el0rys-17tz3_iBpNG-GeBmv8pFlaiKfLCoBvVqCnhg

## Funcionalidades Principais

### 1. Visão Geral
Exibe um resumo completo da operação com cards informativos mostrando:
- Militares designados, disponíveis e indisponíveis
- Total de viaturas
- Ações em andamento e realizadas
- Instituições envolvidas
- Histórico de ações por dia
- Lista de militares por antiguidade

### 2. Equipes
Visualização das equipes de busca e resgate com:
- Nome e tipo da equipe
- Lista completa de membros
- Origem de cada membro

### 3. Recursos
Gerenciamento de recursos materiais e humanos:
- **Viaturas**: Lista com indicador de combustível e origem
- **Militares**: Lista completa por antiguidade com status visual (disponível, designado, indisponível)
- Campo de busca para filtrar por nome, origem ou status

### 4. Ações
Acompanhamento de missões e operações:
- **Mapa de Ações do Dia**: Ações em andamento e concluídas
- **Histórico de Ações**: Registro completo de todas as ações realizadas
- Calendário com quantidade de ações por dia

### 5. Mapa de Trilhas
Visualização geográfica das operações (se configurado).

## Sincronização de Dados

### Automática
O dashboard sincroniza automaticamente com a planilha a cada **1 hora**.

### Manual
Para forçar uma atualização imediata:
1. Clique no botão **"Atualizar"** no canto superior direito
2. Aguarde alguns segundos para a sincronização

### Status de Sincronização
O dashboard exibe no topo:
- ✅ **Dados sincronizados**: Última atualização com timestamp
- ⏰ **Próxima atualização**: Contador regressivo

## Como Atualizar os Dados

Para atualizar as informações exibidas no dashboard:

1. **Edite a planilha do Google Sheets**
   - Acesse: https://docs.google.com/spreadsheets/d/1el0rys-17tz3_iBpNG-GeBmv8pFlaiKfLCoBvVqCnhg/edit

2. **Execute a sincronização manual**
   - No servidor, execute: `node sync-google-sheets.mjs`
   - Ou clique no botão "Atualizar" no dashboard

3. **Aguarde a sincronização automática**
   - O sistema sincroniza automaticamente a cada 1 hora

## Estrutura das Abas da Planilha

O dashboard espera as seguintes abas na planilha:

### EQUIPES
Colunas: Nome da Equipe | Membros | Origem

### RECURSOS
Colunas: Origem | Militares | Estado | Apresentação | Retorno | Categoria | Descrição | Quantidades

### VIATURAS
Colunas: Descrição | Status | Origem | KM Inicial | Combustível Atual | KM Atual | Data-Hora | Motorista | Local

### MAPA DE AÇÕES
Colunas: # | Data | Equipe | Recurso Adicional (Qtde/Descrição) | Missão (PS/PO) | Saída | Chegada | Deslocamento

### HISTÓRICO DE AÇÕES
Mesma estrutura de "Mapa de Ações"

## Executando o Dashboard Localmente

### Pré-requisitos
- Node.js 22.x
- pnpm

### Instalação
```bash
cd /home/ubuntu/dashboard-cocb
pnpm install
```

### Sincronizar Dados
```bash
node sync-google-sheets.mjs
```

### Iniciar Servidor de Desenvolvimento
```bash
pnpm dev
```

O dashboard estará disponível em: http://localhost:3000

### Build para Produção
```bash
pnpm build
pnpm start
```

## Estrutura do Projeto

```
dashboard-cocb/
├── client/                 # Frontend React
│   ├── public/
│   │   └── data.json      # Dados sincronizados da planilha
│   └── src/
├── server/                # Backend Node.js
├── sync-google-sheets.mjs # Script de sincronização
└── package.json
```

## Solução de Problemas

### Dados não aparecem
1. Verifique se a planilha está acessível publicamente
2. Execute manualmente: `node sync-google-sheets.mjs`
3. Verifique se o arquivo `client/public/data.json` foi gerado
4. Clique em "Atualizar" no dashboard

### Erro de sincronização
1. Verifique a conexão com a internet
2. Confirme que o ID da planilha está correto no arquivo `sync-google-sheets.mjs`
3. Verifique se a planilha tem as abas corretas

### Dashboard não carrega
1. Verifique se o servidor está rodando: `pnpm dev`
2. Verifique se a porta 3000 está disponível
3. Limpe o cache do navegador

## Configurações Avançadas

### Alterar ID da Planilha
Edite o arquivo `sync-google-sheets.mjs`:
```javascript
const SPREADSHEET_ID = 'SEU_NOVO_ID_AQUI';
```

### Alterar Intervalo de Sincronização
Edite o arquivo `client/src/pages/Home.tsx`:
```typescript
const { data, loading, error, lastUpdate, refetch } = useGoogleSheetsData(
  60 * 60 * 1000 // 1 hora em milissegundos
);
```

## Suporte

Para dúvidas ou problemas:
1. Verifique a documentação em `GOOGLE_SHEETS_INTEGRATION.md`
2. Consulte os arquivos de verificação: `VERIFICACAO_FINAL.md` e `TESTES_REALIZADOS.md`

## Observações Importantes

⚠️ **O código modelo não foi modificado** conforme solicitado. Apenas o ID da planilha foi atualizado no script de sincronização.

✅ **Todos os dados da sua planilha foram importados com sucesso** e estão sendo exibidos corretamente no dashboard.

🔄 **A sincronização está funcionando** e pode ser executada manualmente ou automaticamente.
