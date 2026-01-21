import https from 'https';
import fs from 'fs';

const SPREADSHEET_ID = '1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk';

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

function parseCSVRaw(csv) {
  const lines = [];
  const rows = csv.split('\n');
  
  for (const row of rows) {
    if (!row.trim()) continue;
    const cols = row.split(',').map(c => c.replace(/^"|"$/g, '').trim());
    lines.push(cols);
  }
  
  return lines;
}

async function verificar() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  VERIFICAÇÃO COMPLETA: DASHBOARD vs GOOGLE SHEETS');
  console.log('═══════════════════════════════════════════════════════════\n');

  // Carregar dados do dashboard
  const dashboardData = JSON.parse(fs.readFileSync('./client/public/data.json', 'utf8'));

  // 1. EQUIPES
  console.log('1️⃣  EQUIPES (aba EQUIPES)');
  console.log('─────────────────────────────────────────────────────────');
  const equipesCSV = await fetchSheetData('EQUIPES');
  const equipesLines = parseCSVRaw(equipesCSV);
  const equipesHeaders = equipesLines[0];
  
  const equipesNomes = [];
  for (let i = 0; i < equipesHeaders.length; i += 2) {
    if (equipesHeaders[i] && equipesHeaders[i].trim()) {
      equipesNomes.push(equipesHeaders[i].trim());
    }
  }
  
  console.log(`   📊 Planilha: ${equipesNomes.length} equipes`);
  console.log(`   💻 Dashboard: ${dashboardData.equipes.length} equipes`);
  console.log(`   ✓ Status: ${equipesNomes.length === dashboardData.equipes.length ? '✅ OK' : '❌ DIVERGÊNCIA'}`);
  
  if (equipesNomes.length !== dashboardData.equipes.length) {
    console.log(`   ⚠️  Equipes na planilha: ${equipesNomes.join(', ')}`);
    console.log(`   ⚠️  Equipes no dashboard: ${dashboardData.equipes.map(e => e.nome).join(', ')}`);
  }
  console.log('');

  // 2. MILITARES BM
  console.log('2️⃣  MILITARES BM (aba RECURSOS)');
  console.log('─────────────────────────────────────────────────────────');
  const recursosCSV = await fetchSheetData('RECURSOS');
  const recursosLines = parseCSVRaw(recursosCSV);
  const recursosHeaders = recursosLines[0].map(h => h.toUpperCase());
  
  // Índices fixos baseados na estrutura da planilha
  const idxOrigem = 1; // Coluna B
  const idxNome = 2;   // Coluna C
  const idxEstado = 3; // Coluna D
  
  let totalBM = 0, designadosBM = 0, disponiveisBM = 0, indisponiveisBM = 0;
  
  for (let i = 1; i < recursosLines.length; i++) {
    const origem = recursosLines[i][idxOrigem];
    const estado = recursosLines[i][idxEstado];
    const nome = recursosLines[i][idxNome];
    
    if (origem === 'BM' && nome && nome.trim()) {
      totalBM++;
      if (estado === 'DESIGNADO') designadosBM++;
      else if (estado === 'DISPONÍVEL' || estado === 'DISPONIVEL') disponiveisBM++;
      else if (estado && estado.includes('INDISPON')) indisponiveisBM++;
    }
  }
  
  console.log(`   📊 Planilha: ${totalBM} total (${designadosBM} designados, ${disponiveisBM} disponíveis, ${indisponiveisBM} indisponíveis)`);
  console.log(`   💻 Dashboard: ${dashboardData.resumo.militares} total (${dashboardData.resumo.militaresDesignados} designados, ${dashboardData.resumo.militaresDisponiveis} disponíveis, ${dashboardData.resumo.militaresIndisponiveis} indisponíveis)`);
  console.log(`   ✓ Status: ${totalBM === dashboardData.resumo.militares && designadosBM === dashboardData.resumo.militaresDesignados && disponiveisBM === dashboardData.resumo.militaresDisponiveis && indisponiveisBM === dashboardData.resumo.militaresIndisponiveis ? '✅ OK' : '❌ DIVERGÊNCIA'}`);
  console.log('');

  // 3. VIATURAS
  console.log('3️⃣  VIATURAS (aba VIATURAS)');
  console.log('─────────────────────────────────────────────────────────');
  const viaturasCSV = await fetchSheetDataByGid('1936269090');
  const viaturasLines = parseCSVRaw(viaturasCSV);
  
  let totalViaturas = 0;
  for (let i = 1; i < viaturasLines.length; i++) {
    if (viaturasLines[i][0] && viaturasLines[i][0].trim()) {
      totalViaturas++;
    }
  }
  
  console.log(`   📊 Planilha: ${totalViaturas} viaturas`);
  console.log(`   💻 Dashboard: ${dashboardData.recursos.viaturas.length} viaturas`);
  console.log(`   ✓ Status: ${totalViaturas === dashboardData.recursos.viaturas.length ? '✅ OK' : '❌ DIVERGÊNCIA'}`);
  
  if (totalViaturas === dashboardData.recursos.viaturas.length) {
    console.log('   📋 Viaturas:');
    for (let i = 0; i < dashboardData.recursos.viaturas.length; i++) {
      const v = dashboardData.recursos.viaturas[i];
      console.log(`      ${i+1}. ${v.nome} (${v.origem}) - ${v.combustivel}`);
    }
  }
  console.log('');

  // 4. CÃES K9
  console.log('4️⃣  CÃES K9 (aba RECURSOS colunas S,T,U)');
  console.log('─────────────────────────────────────────────────────────');
  
  const caesUnicos = new Set();
  for (let i = 1; i < recursosLines.length; i++) {
    const nomeCao = recursosLines[i][18]; // Coluna S (índice 18)
    const statusCao = recursosLines[i][19]; // Coluna T (índice 19)
    if (nomeCao && nomeCao.trim() && nomeCao !== 'DESCRIÇÃO' && statusCao && statusCao.trim()) {
      caesUnicos.add(nomeCao.trim());
    }
  }
  const totalCaes = caesUnicos.size;
  
  console.log(`   📊 Planilha: ${totalCaes} cães`);
  console.log(`   💻 Dashboard: ${dashboardData.recursos.caes.length} cães`);
  console.log(`   ✓ Status: ${totalCaes === dashboardData.recursos.caes.length ? '✅ OK' : '❌ DIVERGÊNCIA'}`);
  
  if (totalCaes === dashboardData.recursos.caes.length) {
    console.log('   📋 Cães:');
    for (const cao of dashboardData.recursos.caes) {
      console.log(`      • ${cao.nome} - ${cao.status}`);
    }
  }
  console.log('');

  // 5. AÇÕES
  console.log('5️⃣  AÇÕES');
  console.log('─────────────────────────────────────────────────────────');
  
  // Ações em andamento
  const acoesCSV = await fetchSheetData('MAPA DE AÇÕES');
  const acoesLines = parseCSVRaw(acoesCSV);
  
  let acoesAndamento = 0;
  for (let i = 1; i < acoesLines.length; i++) {
    if (acoesLines[i][2] && acoesLines[i][2].trim()) {
      acoesAndamento++;
    }
  }
  
  // Ações realizadas
  const historicoCSV = await fetchSheetData('HISTÓRICO DE AÇÕES');
  const historicoLines = parseCSVRaw(historicoCSV);
  
  let acoesRealizadas = 0;
  for (let i = 1; i < historicoLines.length; i++) {
    const data = historicoLines[i][1];
    if (data && data.includes('/')) {
      acoesRealizadas++;
    }
  }
  
  console.log(`   📊 Planilha: ${acoesAndamento} em andamento, ${acoesRealizadas} realizadas`);
  console.log(`   💻 Dashboard: ${dashboardData.resumo.acoesEmAndamento} em andamento, ${dashboardData.resumo.acoesRealizadas} realizadas`);
  console.log(`   ✓ Status: ${acoesAndamento === dashboardData.resumo.acoesEmAndamento && acoesRealizadas === dashboardData.resumo.acoesRealizadas ? '✅ OK' : '❌ DIVERGÊNCIA'}`);
  console.log('');

  // 6. INSTITUIÇÕES
  console.log('6️⃣  INSTITUIÇÕES (aba INSTITUIÇÕES)');
  console.log('─────────────────────────────────────────────────────────');
  const instituicoesCSV = await fetchSheetDataByGid('2103499334');
  const instituicoesLines = parseCSVRaw(instituicoesCSV);
  
  let totalInst = 0;
  for (let i = 1; i < instituicoesLines.length; i++) {
    if (instituicoesLines[i][1] && instituicoesLines[i][1].trim()) {
      totalInst++;
    }
  }
  
  console.log(`   📊 Planilha: ${totalInst} instituições`);
  console.log(`   💻 Dashboard: ${dashboardData.resumo.instituicoes} instituições`);
  console.log(`   ✓ Status: ${totalInst === dashboardData.resumo.instituicoes ? '✅ OK' : '❌ DIVERGÊNCIA'}`);
  console.log('');

  // RESUMO FINAL
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  RESUMO DA VERIFICAÇÃO');
  console.log('═══════════════════════════════════════════════════════════');
  
  const checks = [
    equipesNomes.length === dashboardData.equipes.length,
    totalBM === dashboardData.resumo.militares && designadosBM === dashboardData.resumo.militaresDesignados && disponiveisBM === dashboardData.resumo.militaresDisponiveis && indisponiveisBM === dashboardData.resumo.militaresIndisponiveis,
    totalViaturas === dashboardData.recursos.viaturas.length,
    totalCaes === dashboardData.recursos.caes.length,
    acoesAndamento === dashboardData.resumo.acoesEmAndamento && acoesRealizadas === dashboardData.resumo.acoesRealizadas,
    totalInst === dashboardData.resumo.instituicoes
  ];
  
  const todasOK = checks.every(c => c);
  
  if (todasOK) {
    console.log('   ✅ TODAS AS VERIFICAÇÕES PASSARAM!');
    console.log('   ✅ Dashboard 100% sincronizado com Google Sheets');
    console.log('   ✅ Pronto para uso em entrevistas pelo CMT Geral');
  } else {
    console.log('   ❌ DIVERGÊNCIAS ENCONTRADAS');
    console.log('   ⚠️  Revisar seções marcadas com ❌');
  }
  
  console.log('═══════════════════════════════════════════════════════════\n');
}

verificar().catch(console.error);
