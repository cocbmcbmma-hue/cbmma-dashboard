#!/usr/bin/env python3
"""
Script para processar dados da planilha OPERAÇÃOKIDS.xlsx
e gerar arquivos JSON para o dashboard.
"""

import pandas as pd
import json
from datetime import datetime
import re

def is_valid_date(date_str):
    """Verifica se a string é uma data válida no formato YYYY-MM-DD"""
    if not date_str or not isinstance(date_str, str):
        return False
    pattern = r'^\d{4}-\d{2}-\d{2}$'
    if not re.match(pattern, date_str):
        return False
    try:
        datetime.strptime(date_str, '%Y-%m-%d')
        return True
    except ValueError:
        return False

# Carregar planilha
xlsx = pd.ExcelFile('/home/ubuntu/upload/OPERAÇÃOKIDS.xlsx')

# ========== PROCESSAR EQUIPES ==========
df_equipes = pd.read_excel(xlsx, sheet_name='EQUIPES', header=None)

# Estrutura para armazenar equipes
equipes = []

# EBR1 a EBR9 (colunas 0-2, 3-5, 6-8, 9-11, 12-14, 15-17, 18-20, 21-23, 24-25)
ebr_cols = [
    (0, 'EBR1'), (3, 'EBR2'), (6, 'EBR3'), (9, 'EBR4'),
    (12, 'EBR5'), (15, 'EBR6'), (18, 'EBR7'), (21, 'EBR8'), (24, 'EBR9')
]

for col_start, nome in ebr_cols:
    membros = []
    for i in range(1, 12):  # Linhas 1-11 contêm membros
        if i < len(df_equipes):
            nome_membro = df_equipes.iloc[i, col_start]
            origem = df_equipes.iloc[i, col_start + 1] if col_start + 1 < len(df_equipes.columns) else None
            if pd.notna(nome_membro) and str(nome_membro).strip():
                membros.append({
                    'nome': str(nome_membro).strip(),
                    'origem': str(origem).strip() if pd.notna(origem) else 'BM'
                })
    if membros:
        equipes.append({
            'id': nome.replace(' ', ''),
            'nome': nome,
            'tipo': 'EBR',
            'membros': membros,
            'total': len(membros)
        })

# EB1 a EB3 (linhas 13-19)
eb_data = {
    'EB1': [], 'EB2': [], 'EB3': []
}
for i in range(14, 20):
    if i < len(df_equipes):
        for col, eb_nome in [(0, 'EB1'), (3, 'EB2'), (6, 'EB3')]:
            nome_membro = df_equipes.iloc[i, col]
            if pd.notna(nome_membro) and str(nome_membro).strip():
                eb_data[eb_nome].append({
                    'nome': str(nome_membro).strip(),
                    'origem': 'EB'
                })

for eb_nome, membros in eb_data.items():
    if membros:
        equipes.append({
            'id': eb_nome,
            'nome': eb_nome,
            'tipo': 'EB',
            'membros': membros,
            'total': len(membros)
        })

# CANIL PM
equipes.append({
    'id': 'CANIL_PM',
    'nome': 'CANIL PM',
    'tipo': 'PM',
    'membros': [{'nome': 'MAJ SAMARINO', 'origem': 'PM'}],
    'total': 1
})

# ========== PROCESSAR RECURSOS ==========
df_recursos = pd.read_excel(xlsx, sheet_name='RECURSOS')

# Militares
militares = []
for i, row in df_recursos.iterrows():
    nome = row.get('MILITARES BM')
    estado = row.get('ESTADO')
    if pd.notna(nome) and str(nome).strip():
        militares.append({
            'nome': str(nome).strip(),
            'estado': str(estado).strip() if pd.notna(estado) else 'DESIGNADO'
        })

# Contagem por estado
estados_count = {'DESIGNADO': 0, 'DISPONÍVEL': 0, 'INDISPONÍVEL': 0}
for m in militares:
    estado = m['estado'].upper()
    if 'DESIGN' in estado:
        estados_count['DESIGNADO'] += 1
    elif 'DISPON' in estado:
        estados_count['DISPONÍVEL'] += 1
    elif 'INDISPON' in estado:
        estados_count['INDISPONÍVEL'] += 1

# Viaturas
viaturas = []
for i, row in df_recursos.iterrows():
    categoria = row.get('CATEGORIA')
    vtr = row.get('VTR')
    status = row.get('STATUS')
    combustivel = row.get('COMBUSTÍVEL')
    if pd.notna(categoria) and str(categoria).strip() == 'VIATURA' and pd.notna(vtr):
        viaturas.append({
            'nome': str(vtr).strip(),
            'status': str(status).strip() if pd.notna(status) else 'DISPONIVEL',
            'combustivel': str(combustivel).strip() if pd.notna(combustivel) else 'N/A'
        })

# Equipamentos
equipamentos = []
for i, row in df_recursos.iterrows():
    categoria = row.get('CATEGORIA')
    vtr = row.get('VTR')
    qtde_disp = row.get('QTDE DISPONÍVEL')
    qtde_emp = row.get('QTDE EMPREGADA')
    if pd.notna(categoria) and str(categoria).strip() == 'EQUIPAMENTOS' and pd.notna(vtr):
        equipamentos.append({
            'nome': str(vtr).strip(),
            'disponivel': int(qtde_disp) if pd.notna(qtde_disp) else 0,
            'empregado': int(qtde_emp) if pd.notna(qtde_emp) else 0
        })

recursos = {
    'militares': {
        'total': len(militares),
        'designados': estados_count['DESIGNADO'],
        'disponiveis': estados_count['DISPONÍVEL'],
        'indisponiveis': estados_count['INDISPONÍVEL'],
        'lista': militares
    },
    'viaturas': viaturas,
    'equipamentos': equipamentos
}

# ========== PROCESSAR MAPA DE AÇÕES ==========
# A planilha tem headers em 2 linhas, dados começam na linha 2 (índice 2)
df_acoes = pd.read_excel(xlsx, sheet_name='MAPA DE AÇÕES', header=None)

# Colunas: DATA(0), EQUIPE(1), QTDE(2), DESCRIÇÃO(3), PS(4), PO(5), SAÍDA(6), CHEGADA(7), DESLOCAMENTO(8), MOTORISTA(9)
acoes = []
for i in range(2, len(df_acoes)):  # Começar da linha 2 (após headers)
    row = df_acoes.iloc[i]
    data = row.iloc[0]
    equipe = row.iloc[1]
    
    if pd.notna(data) and pd.notna(equipe) and str(equipe).strip():
        data_str = ''
        if pd.notna(data):
            if hasattr(data, 'strftime'):
                data_str = data.strftime('%Y-%m-%d')
            else:
                data_str = str(data)[:10]
        
        # Validar data - só adicionar se for uma data válida
        if not is_valid_date(data_str):
            continue
        
        # Tentar converter QTDE para int
        qtde = row.iloc[2] if len(row) > 2 else 0
        try:
            qtde = int(qtde) if pd.notna(qtde) else 0
        except:
            qtde = 0
        
        acoes.append({
            'data': data_str,
            'equipe': str(equipe).strip(),
            'recurso_qtde': qtde,
            'recurso_desc': str(row.iloc[3]).strip() if len(row) > 3 and pd.notna(row.iloc[3]) else '',
            'ps': str(row.iloc[4]).strip() if len(row) > 4 and pd.notna(row.iloc[4]) else '',
            'po': str(row.iloc[5]).strip() if len(row) > 5 and pd.notna(row.iloc[5]) else '',
            'saida': str(row.iloc[6]).strip() if len(row) > 6 and pd.notna(row.iloc[6]) else '',
            'chegada': str(row.iloc[7]).strip() if len(row) > 7 and pd.notna(row.iloc[7]) else '',
            'deslocamento': str(row.iloc[8]).strip() if len(row) > 8 and pd.notna(row.iloc[8]) else '',
            'motorista': str(row.iloc[9]).strip() if len(row) > 9 and pd.notna(row.iloc[9]) else ''
        })

# ========== PROCESSAR HISTÓRICO ==========
df_historico = pd.read_excel(xlsx, sheet_name='HISTÓRICO DE AÇÕES', header=None)

historico = []
for i in range(2, len(df_historico)):  # Começar da linha 2 (após headers)
    row = df_historico.iloc[i]
    data = row.iloc[0]
    equipe = row.iloc[1]
    
    if pd.notna(data) and pd.notna(equipe) and str(equipe).strip():
        data_str = ''
        if pd.notna(data):
            if hasattr(data, 'strftime'):
                data_str = data.strftime('%Y-%m-%d')
            else:
                data_str = str(data)[:10]
        
        # Validar data - só adicionar se for uma data válida
        if not is_valid_date(data_str):
            continue
        
        # Tentar converter QTDE para int
        qtde = row.iloc[2] if len(row) > 2 else 0
        try:
            qtde = int(qtde) if pd.notna(qtde) else 0
        except:
            qtde = 0
        
        historico.append({
            'data': data_str,
            'equipe': str(equipe).strip(),
            'recurso_qtde': qtde,
            'recurso_desc': str(row.iloc[3]).strip() if len(row) > 3 and pd.notna(row.iloc[3]) else '',
            'ps': str(row.iloc[4]).strip() if len(row) > 4 and pd.notna(row.iloc[4]) else '',
            'po': str(row.iloc[5]).strip() if len(row) > 5 and pd.notna(row.iloc[5]) else '',
            'saida': str(row.iloc[6]).strip() if len(row) > 6 and pd.notna(row.iloc[6]) else '',
            'chegada': str(row.iloc[7]).strip() if len(row) > 7 and pd.notna(row.iloc[7]) else ''
        })

# ========== PROCESSAR INSTITUIÇÕES ==========
df_inst = pd.read_excel(xlsx, sheet_name='INSTITUIÇÕES ENVOLVIDAS')

instituicoes = []
for col in df_inst.columns:
    for val in df_inst[col]:
        if pd.notna(val) and str(val).strip():
            instituicoes.append(str(val).strip())

# Remover duplicatas e ordenar
instituicoes = sorted(list(set(instituicoes)))

# ========== GERAR JSON FINAL ==========
dashboard_data = {
    'operacao': {
        'nome': 'OPERAÇÃO KIDS',
        'data_inicio': '2026-01-09',
        'status': 'EM ANDAMENTO'
    },
    'resumo': {
        'total_equipes': len(equipes),
        'total_militares': recursos['militares']['total'],
        'total_viaturas': len(viaturas),
        'total_instituicoes': len(instituicoes),
        'acoes_hoje': len([a for a in acoes if '2026-01-10' in a['data']])
    },
    'equipes': equipes,
    'recursos': recursos,
    'acoes': acoes,
    'historico': historico,
    'instituicoes': instituicoes
}

# Salvar JSON
output_path = '/home/ubuntu/operacao-kids-dashboard/client/public/data.json'
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(dashboard_data, f, ensure_ascii=False, indent=2)

print(f"Dados processados e salvos em: {output_path}")
print(f"\nResumo:")
print(f"- Equipes: {len(equipes)}")
print(f"- Militares: {recursos['militares']['total']}")
print(f"- Viaturas: {len(viaturas)}")
print(f"- Equipamentos: {len(equipamentos)}")
print(f"- Ações do dia: {len(acoes)}")
print(f"- Histórico: {len(historico)}")
print(f"- Instituições: {len(instituicoes)}")
