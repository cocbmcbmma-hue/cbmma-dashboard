export interface Membro {
  nome: string;
  origem: string;
}

export interface Equipe {
  id: string;
  nome: string;
  tipo: 'EBR' | 'EB' | 'PM';
  membros: Membro[];
  total: number;
}

export interface Militar {
  nome: string;
  origem: string;
  estado: string;
}

export interface Viatura {
  nome: string;
  status: string;
  origem: string;
  combustivel: string;
}

export interface Equipamento {
  nome: string;
  disponivel: number;
  empregado: number;
  indisponivel: number;
  total: number;
}

export interface Cao {
  nome: string;
  status: string;
  observacao?: string;
}

export interface Recursos {
  militares: {
    total: number;
    designados: number;
    disponiveis: number;
    indisponiveis: number;
    lista: Militar[];
  };
  viaturas: Viatura[];
  equipamentos: Equipamento[];
  caes: Cao[];
}

export interface Acao {
  data: string;
  equipe: string;
  qtde?: string;
  descricao?: string;
  recursosAdicionais?: Array<{ qtde: string; descricao: string }>;
  pontoSaida: string;
  pontoObjetivo: string;
  horarioSaida: string;
  horarioChegada: string;
  deslocamento: string;
  status: string;
}

export interface Operacao {
  nome: string;
  dataInicio: string;
  status: string;
}

export interface Resumo {
  equipes: number;
  militares: number;
  militaresDesignados: number;
  militaresDisponiveis: number;
  militaresIndisponiveis: number;
  viaturas: number;
  acoesEmAndamento: number;
  acoesRealizadas: number;
  instituicoes: number;
}

export interface DashboardData {
  operacao: Operacao;
  resumo: Resumo;
  equipes: Equipe[];
  recursos: Recursos;
  acoes: Acao[];
  historico: Acao[];
  instituicoes: string[];
}
