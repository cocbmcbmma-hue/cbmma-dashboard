#!/bin/bash

echo "=== VERIFICAÇÃO DASHBOARD VS PLANILHA ==="
echo ""

# 1. Verificar equipes
echo "1. EQUIPES (aba EQUIPES):"
curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=1479616805" | head -12 | awk -F',' 'NR==1 {for(i=1;i<=NF;i+=2) if($i!="") print "   Planilha:", $i}'

node -e "const data = require('./client/public/data.json'); console.log('   Dashboard:', data.equipes.length, 'equipes'); data.equipes.forEach(e => console.log('   -', e.nome, ':', e.membros.length, 'membros'));"

echo ""

# 2. Verificar militares BM
echo "2. MILITARES BM (aba RECURSOS):"
curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=96459661" | awk -F',' 'NR>1 && $3=="BM" || $3=="BOMBEIRO MILITAR" {total++; if($4=="DESIGNADO") des++; if($4=="DISPONÍVEL" || $4=="DISPONIVEL") disp++; if($4~/INDISPON/) ind++} END {print "   Planilha: Total=" total ", Designados=" des ", Disponíveis=" disp ", Indisponíveis=" ind}'

node -e "const data = require('./client/public/data.json'); console.log('   Dashboard: Total=' + data.resumo.militares + ', Designados=' + data.resumo.militaresDesignados + ', Disponíveis=' + data.resumo.militaresDisponiveis + ', Indisponíveis=' + data.resumo.militaresIndisponiveis);"

echo ""

# 3. Verificar viaturas
echo "3. VIATURAS (aba VIATURAS):"
curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=1936269090" | awk -F',' 'NR>1 && $1!="" {print "   Planilha:", $1, "(" $3 ")", $4}'

node -e "const data = require('./client/public/data.json'); data.recursos.viaturas.forEach(v => console.log('   Dashboard:', v.nome, '(' + v.origem + ')', v.combustivel));"

echo ""

# 4. Verificar cães
echo "4. CÃES K9 (aba RECURSOS colunas S,T,U):"
curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=96459661" | awk -F',' 'NR>1 && $19!="" && $19!="NOME" {print "   Planilha:", $19, "-", $20}'

node -e "const data = require('./client/public/data.json'); data.recursos.caes.forEach(c => console.log('   Dashboard:', c.nome, '-', c.status));"

echo ""

# 5. Verificar ações
echo "5. AÇÕES:"
curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=252032049" | awk -F',' 'NR>2 && $3!="" {andamento++} END {print "   Planilha (MAPA DE AÇÕES): Em andamento=" andamento}'

curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=1893103918" | awk -F',' 'NR>1 && $2!="" && $2~/\//{realizadas++} END {print "   Planilha (HISTÓRICO): Realizadas=" realizadas}'

node -e "const data = require('./client/public/data.json'); console.log('   Dashboard: Em andamento=' + data.resumo.acoesEmAndamento + ', Realizadas=' + data.resumo.acoesRealizadas);"

echo ""

# 6. Verificar instituições
echo "6. INSTITUIÇÕES (aba INSTITUIÇÕES):"
curl -sL "https://docs.google.com/spreadsheets/d/1D4-sC5Lo8OQQyVpr0WP0U8_JKzn9UPVFtzrLg3Zbpnk/export?format=csv&gid=2103499334" | awk -F',' 'NR>0 && $2!="" {inst++} END {print "   Planilha: Total=" inst}'

node -e "const data = require('./client/public/data.json'); console.log('   Dashboard: Total=' + data.resumo.instituicoes);"

