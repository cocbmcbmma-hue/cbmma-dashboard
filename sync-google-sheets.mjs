import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SPREADSHEET_ID = '1el0rys-17tz3_iBpNG-GeBmv8pFlaiKfLCoBvVqCnhg';
const OUTPUT_FILE = path.join(__dirname, 'client', 'public', 'data.json');

/**
 * Busca dados de uma aba do Google Sheets
 */
function fetchSheetData(sheetName) {
  return new Promise((resolve, reject) => {
    const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

/**
 * Busca dados de uma aba do Google Sheets por GID
 */
function fetchSheetDataByGid(gid) {
  return new Promise((resolve, reject) => {
    const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=${gid}`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

/**
 * Parser CSV simples
 */
function parseCSVRaw(csv) {
  const lines = [];
  const rows = csv.split('\n');
  
  for (const row of rows) {
    if (!row.trim()) continue;
    
    const cells = [];
    let cell = '';
    let inQuotes = false;
    
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      
      if (char === '"') {
        if (inQuotes && row[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        cells.push(cell);
        cell = '';
      } else {
        cell += char;
      }
    }
    
    cells.push(cell);
    lines.push(cells);
  }
  
  return lines;
}

/**
 * Processa dados de equipes
 */
function processEquipes(csv) {
  const lines = parseCSVRaw(csv);
  if (lines.length < 2) return [];

  const headers = lines[0];
  const equipes = [];

  // Processar colunas: algumas equipes têm coluna de origem, outras não
  for (let col = 0; col < headers.length; col++) {
    const nomeEquipe = headers[col].trim();
    if (!nomeEquipe) continue;

    const membros = [];
    
    // Verificar se próxima coluna é coluna de origem ou nome de outra equipe
    const proximaColuna = headers[col + 1] ? headers[col + 1].trim() : '';
    const temColunaOrigem = proximaColuna === '' || proximaColuna === 'ORIGEM';
    
    for (let row = 1; row < lines.length; row++) {
      const todasVazias = headers.every((_, idx) => {
        const val = lines[row][idx];
        return !val || !val.trim();
      });
      
      if (todasVazias) break;

      const nomeMembro = lines[row][col];
      const origemMembro = temColunaOrigem ? lines[row][col + 1] : '';
      
      if (nomeMembro && nomeMembro.trim()) {
        membros.push({
          nome: nomeMembro.trim(),
          origem: (origemMembro || 'BM').trim(),
        });
      }
    }

    if (membros.length > 0) {
      let tipo = 'EBR';
      if (nomeEquipe.startsWith('EB') && !nomeEquipe.startsWith('EBR')) tipo = 'EB';
      else if (nomeEquipe.startsWith('PM') || nomeEquipe.includes('CANIL')) tipo = 'PM';

      equipes.push({
        id: nomeEquipe.replace(/\s+/g, '_').toUpperCase(),
        nome: nomeEquipe,
        tipo,
        membros,
        total: membros.length,
      });
    }
    
    // Pular coluna de origem se existir
    if (temColunaOrigem) col++;
  }

  return equipes;
}

/**
 * Processa dados de recursos (apenas militares e equipamentos)
 */
function processRecursos(csv) {
  const lines = parseCSVRaw(csv);
  if (lines.length < 2) return { militares: [], equipamentos: [] };

  const militares = [];
  const equipamentos = [];

  const idxOrigem = 1;
  const idxMilitar = 2;
  const idxEstado = 3;
  const idxCategoria = 9;
  const idxVtr = 10;
  const idxQtdeDisp = 12;
  const idxQtdeEmp = 13;
  const idxQtdeIndis = 14;
  const idxCaoNome = 18; // Coluna S
  const idxCaoStatus = 19; // Coluna T
  const idxCaoObs = 20; // Coluna U

  const caes = [];

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    const categoria = (row[idxCategoria] || '').toUpperCase().trim();

    if (row[idxMilitar] && row[idxMilitar].trim() && row[idxEstado] && row[idxEstado].trim()) {
      militares.push({
        nome: row[idxMilitar].trim(),
        origem: (row[idxOrigem] || 'BM').trim(),
        estado: row[idxEstado].trim(),
      });
    }

    const nomeItem = row[idxVtr] ? row[idxVtr].trim() : '';
    
    if (nomeItem && categoria === 'EQUIPAMENTOS') {
      const disponivel = parseInt(row[idxQtdeDisp] || '0') || 0;
      const empregado = parseInt(row[idxQtdeEmp] || '0') || 0;
      const indisponivel = parseInt(row[idxQtdeIndis] || '0') || 0;
      
      equipamentos.push({
        nome: nomeItem,
        disponivel,
        empregado,
        indisponivel,
        total: disponivel + empregado + indisponivel,
      });
    }

    // Processar cães (colunas S, T, U)
    const nomeCao = row[idxCaoNome] ? row[idxCaoNome].trim() : '';
    const statusCao = row[idxCaoStatus] ? row[idxCaoStatus].trim() : '';
    const obsCao = row[idxCaoObs] ? row[idxCaoObs].trim() : '';

    // Pular header e linhas vazias
    if (nomeCao && statusCao && nomeCao.toUpperCase() !== 'DESCRIÇÃO' && statusCao.toUpperCase() !== 'STATUS') {
      caes.push({
        nome: nomeCao,
        status: statusCao,
        observacao: obsCao,
      });
    }
  }

  return { militares, equipamentos, caes };
}

/**
 * Processa dados de viaturas da aba VIATURAS
 */
function processViaturas(csv) {
  const lines = parseCSVRaw(csv);
  if (lines.length < 2) return [];

  const headers = lines[0].map(h => h.toUpperCase());
  const viaturas = [];

  const idxDescricao = headers.findIndex(h => h.includes('DESCRI'));
  const idxStatus = headers.findIndex(h => h === 'STATUS');
  const idxOrigem = headers.findIndex(h => h === 'ORIGEM');
  const idxCombustivel = headers.findIndex(h => h.includes('COMB'));

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    const nome = row[idxDescricao] ? row[idxDescricao].trim() : '';
    
    if (nome) {
      viaturas.push({
        nome,
        status: (row[idxStatus] || 'DESIGNADO').trim(),
        origem: (row[idxOrigem] || 'N/A').trim(),
        combustivel: (row[idxCombustivel] || 'N/A').trim(),
      });
    }
  }

  return viaturas;
}

/**
 * Processa ações do mapa (ações em andamento)
 */
function processAcoes(csv) {
  const lines = parseCSVRaw(csv);
  if (lines.length < 2) return [];

  const headers = lines[0].map(h => h.toUpperCase());
  const acoes = [];

  const idxData = headers.findIndex(h => h.includes('DATA'));
  const idxEquipe = headers.findIndex(h => h.includes('EQUIPE'));
  const idxQtde = headers.findIndex(h => h === 'RECURSO ADICIONAL QTDE');
  const idxDescricao = headers.findIndex(h => h === 'DESCRIÇÃO');
  const idxPS = headers.findIndex(h => h === 'MISSÃO PS');
  const idxPO = headers.findIndex(h => h === 'PO');
  const idxSaida = headers.findIndex(h => h.includes('SAÍDA'));
  const idxChegada = headers.findIndex(h => h.includes('CHEGADA'));
  const idxDeslocamento = headers.findIndex(h => h.includes('DESLOCAMENTO'));

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    const equipe = row[idxEquipe];
    
    if (equipe && equipe.trim()) {
      // Coletar recursos adicionais (pode haver múltiplas linhas)
      const recursosAdicionais = [];
      if (row[idxQtde] && row[idxDescricao]) {
        recursosAdicionais.push({
          qtde: row[idxQtde].trim(),
          descricao: row[idxDescricao].trim()
        });
      }
      
      // Verificar linhas seguintes para recursos adicionais da mesma ação
      let j = i + 1;
      while (j < lines.length && !lines[j][idxEquipe]) {
        const nextRow = lines[j];
        if (nextRow[idxQtde] && nextRow[idxDescricao]) {
          recursosAdicionais.push({
            qtde: nextRow[idxQtde].trim(),
            descricao: nextRow[idxDescricao].trim()
          });
        }
        j++;
      }
      
      const acao = {
        data: (row[idxData] || '').trim(),
        equipe: equipe.trim(),
        recursosAdicionais,
        pontoSaida: (row[idxPS] || '').trim(),
        pontoObjetivo: (row[idxPO] || '').trim(),
        horarioSaida: (row[idxSaida] || '').trim(),
        horarioChegada: (row[idxChegada] || '').trim(),
        deslocamento: (row[idxDeslocamento] || '').trim(),
        status: (row[idxChegada] && row[idxChegada].trim()) ? 'CONCLUÍDA' : 'EM ANDAMENTO',
      };
      
      acoes.push(acao);
    }
  }

  return acoes;
}

/**
 * Processa histórico de ações (apenas o primeiro bloco)
 */
function processHistorico(csv) {
  const lines = parseCSVRaw(csv);
  if (lines.length < 2) return [];

  const headers = lines[0].map(h => h.toUpperCase());
  const historico = [];

  const idxQuantidade = headers.findIndex(h => h.includes('QUANTIDADE'));
  const idxData = headers.findIndex(h => h.includes('DATA'));
  const idxEquipe = headers.findIndex(h => h.includes('EQUIPE'));
  const idxQtde = headers.findIndex(h => h === 'RECURSO ADICIONAL QTDE');
  const idxDescricao = headers.findIndex(h => h === 'DESCRIÇÃO');
  const idxPS = headers.findIndex(h => h.includes('MISSÃO PS') || h.includes('PS'));
  const idxPO = headers.findIndex(h => h === 'PO' || h.includes('MISSÃO'));
  const idxSaida = headers.findIndex(h => h.includes('SAÍDA'));
  const idxChegada = headers.findIndex(h => h.includes('CHEGADA'));

  for (let i = 1; i < lines.length; i++) {
    const row = lines[i];
    const data = row[idxData];
    
    // Parar quando encontrar linha vazia ou início de novo bloco
    if (!data || !data.trim()) {
      // Verificar se é início de novo bloco (linha com nomes de equipes)
      const primeiraColuna = row[0] || '';
      if (primeiraColuna.trim() && (primeiraColuna.includes('EBR') || primeiraColuna.includes('EB'))) {
        break;
      }
      continue;
    }
    
    // Validar formato de data
    const dataMatch = data.trim().match(/\d{2}\/\d{2}\/\d{4}/);
    if (dataMatch) {
      historico.push({
        quantidade: (row[idxQuantidade] || '').trim(),
        data: data.trim(),
        equipe: (row[idxEquipe] || '').trim(),
        qtde: (row[idxQtde] || '').trim(),
        descricao: (row[idxDescricao] || '').trim(),
        pontoSaida: (row[idxPS] || '').trim(),
        pontoObjetivo: (row[idxPO] || '').trim(),
        horarioSaida: (row[idxSaida] || '').trim(),
        horarioChegada: (row[idxChegada] || '').trim(),
      });
    }
  }

  return historico;
}

/**
 * Processa instituições envolvidas
 */
function processInstituicoes(csv) {
  const lines = parseCSVRaw(csv);
  if (lines.length < 2) return [];

  const instituicoes = [];

  for (let i = 1; i < lines.length; i++) {
    const nome = lines[i][1]; // Coluna 1 contém o nome da instituição
    if (nome && nome.trim()) {
      instituicoes.push({
        nome: nome.trim(),
      });
    }
  }

  return instituicoes;
}

/**
 * Função principal
 */
async function sync() {
  try {
    console.log('🔄 Iniciando sincronização com Google Sheets...');
    console.log(`📊 Spreadsheet ID: ${SPREADSHEET_ID}`);

    const [equipesCSV, recursosCSV, viaturasCSV, acoesCSV, historicoCSV, instituicoesCSV] = await Promise.all([
      fetchSheetData('EQUIPES'),
      fetchSheetData('RECURSOS'),
      fetchSheetData('VIATURAS'),
      fetchSheetData('MAPA DE AÇÕES'),
      fetchSheetData('HISTÓRICO DE AÇÕES'),
      fetchSheetDataByGid('2103499334'), // INSTITUIÇÕES
    ]);

    console.log('⚙️ Processando dados...');

    const equipes = processEquipes(equipesCSV);
    const recursos = processRecursos(recursosCSV);
    const viaturas = processViaturas(viaturasCSV);
    const acoes = processAcoes(acoesCSV);
    const historico = processHistorico(historicoCSV);
    const instituicoes = processInstituicoes(instituicoesCSV);

    // Calcular resumo de militares (apenas BM)
    const militaresBM = recursos.militares.filter(m => m.origem === 'BM');
    const totalMilitares = militaresBM.length;
    const militaresDesignados = militaresBM.filter(m => m.estado.toUpperCase() === 'DESIGNADO').length;
    const militaresIndisponiveis = militaresBM.filter(m => m.estado.toUpperCase().includes('INDISPON')).length;
    const militaresDisponiveis = militaresBM.filter(m => m.estado.toUpperCase() === 'DISPONÍVEL' || m.estado.toUpperCase() === 'DISPONIVEL').length;

    // Calcular ações em andamento e realizadas
    const acoesEmAndamento = acoes.filter(a => a.status === 'EM ANDAMENTO').length;
    const acoesRealizadas = historico.length;

    const data = {
      operacao: {
        nome: 'OPERAÇÃO KIDS',
        dataInicio: '04/01/2026',
        status: 'EM ANDAMENTO',
      },
      resumo: {
        equipes: equipes.length,
        militares: totalMilitares,
        militaresDesignados,
        militaresDisponiveis,
        militaresIndisponiveis,
        viaturas: viaturas.length,
        acoesEmAndamento,
        acoesRealizadas,
        instituicoes: instituicoes.length,
      },
      equipes,
      recursos: {
        militares: {
          total: totalMilitares,
          designados: militaresDesignados,
          disponiveis: militaresDisponiveis,
          indisponiveis: militaresIndisponiveis,
          lista: recursos.militares,
        },
        viaturas,
        equipamentos: recursos.equipamentos,
        caes: recursos.caes || [],
      },
      acoes,
      historico,
      instituicoes: instituicoes.map(i => i.nome),
    };

    console.log(`💾 Salvando dados em ${OUTPUT_FILE}...`);
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(data, null, 2));

    console.log('✅ Sincronização concluída com sucesso!');
    console.log('📈 Resumo:');
    console.log(`   - Equipes: ${equipes.length}`);
    console.log(`   - Militares: ${totalMilitares} (${militaresDesignados} designados, ${militaresDisponiveis} disponíveis, ${militaresIndisponiveis} indisponíveis)`);
    console.log(`   - Viaturas: ${viaturas.length}`);
    console.log(`   - Ações em andamento: ${acoesEmAndamento}`);
    console.log(`   - Ações realizadas: ${acoesRealizadas}`);
    console.log(`   - Instituições: ${instituicoes.length}`);

    const nextSync = new Date(Date.now() + 5 * 60 * 1000);
    console.log(`⏰ Próxima sincronização: ${nextSync.toLocaleTimeString('pt-BR')}`);
  } catch (error) {
    console.error('❌ Erro na sincronização:', error);
    process.exit(1);
  }
}

sync();
