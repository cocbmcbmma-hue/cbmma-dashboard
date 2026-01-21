/**
 * Utilidades para ordenação por hierarquia militar do CBMMA
 */

// Hierarquia militar do CBMMA (do mais alto ao mais baixo)
const RANK_ORDER: Record<string, number> = {
  // Oficiais
  'CEL': 1,
  'TC': 2,
  'MAJ': 3,
  'CAP': 4,
  '1º TEN': 5,
  '2º TEN': 6,
  'ASP': 7,
  
  // Praças
  'ST': 8,
  '1º SGT': 9,
  '2º SGT': 10,
  '3º SGT': 11,
  'SGT': 12, // Genérico quando não especifica 1º, 2º ou 3º
  'CB': 13,
  'SD': 14,
};

/**
 * Extrai o posto/graduação do nome do militar
 * Exemplo: "CEL SILVA (BM)" -> "CEL"
 */
export function extractRank(name: string): string {
  // Tenta encontrar postos compostos primeiro (1º TEN, 2º TEN, etc)
  const composedMatch = name.match(/^(\dº\s+[A-Z]+)/);
  if (composedMatch) {
    return composedMatch[1].trim();
  }
  
  // Depois tenta postos simples (CEL, MAJ, ASP, etc)
  const simpleMatch = name.match(/^([A-ZºÀ-Ú]+)(?:\s)/);
  if (simpleMatch) {
    return simpleMatch[1].trim();
  }
  
  return '';
}

/**
 * Obtém o valor numérico da hierarquia (menor = mais alto)
 */
export function getRankValue(name: string): number {
  const rank = extractRank(name);
  return RANK_ORDER[rank] ?? 999; // Se não encontrar, coloca no final
}

/**
 * Compara dois militares por hierarquia (ordem decrescente de antiguidade)
 */
export function compareByRank(a: { nome: string }, b: { nome: string }): number {
  const rankA = getRankValue(a.nome);
  const rankB = getRankValue(b.nome);
  
  // Se hierarquias diferentes, ordena por hierarquia
  if (rankA !== rankB) {
    return rankA - rankB;
  }
  
  // Se mesma hierarquia, ordena alfabeticamente pelo nome
  return a.nome.localeCompare(b.nome, 'pt-BR');
}

/**
 * Ordena array de militares por hierarquia
 */
export function sortByRank<T extends { nome: string }>(militares: T[]): T[] {
  return [...militares].sort(compareByRank);
}
