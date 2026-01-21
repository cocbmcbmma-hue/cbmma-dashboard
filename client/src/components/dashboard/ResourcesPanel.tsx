/**
 * ResourcesPanel Component - Command Center Tático
 * Design: Status cards for vehicles, equipment and military personnel by origin
 * Features: Color-coded status, progress bars, responsive grid, grouped by origin
 */

import { Truck, Package, Fuel, CheckCircle2, AlertCircle, XCircle, Users, Shield, Search } from 'lucide-react';
import type { Recursos, Equipe } from '@/types/dashboard';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { useMemo, useState } from 'react';
import { EquipamentosTable } from './EquipamentosTable';

interface ResourcesPanelProps {
  recursos: Recursos;
  equipes: Equipe[];
}

function getStatusIcon(status: string) {
  const normalizedStatus = status.toUpperCase();
  if (normalizedStatus.includes('DISPONIVEL') || normalizedStatus.includes('DISPONÍVEL')) {
    return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
  }
  if (normalizedStatus.includes('EMPREGAD') || normalizedStatus.includes('DESIGNAD')) {
    return <AlertCircle className="w-4 h-4 text-amber-500" />;
  }
  return <XCircle className="w-4 h-4 text-rose-500" />;
}

function getStatusColor(status: string): string {
  const normalizedStatus = status.toUpperCase();
  if (normalizedStatus.includes('DISPONIVEL') || normalizedStatus.includes('DISPONÍVEL')) {
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  }
  if (normalizedStatus.includes('EMPREGAD') || normalizedStatus.includes('DESIGNAD')) {
    return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  }
  return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
}

function parseFuelLevel(combustivel: string): number {
  if (!combustivel || combustivel === 'N/A') return 100;
  const match = combustivel.match(/(\d+)\/(\d+)/);
  if (match) {
    return (parseInt(match[1]) / parseInt(match[2])) * 100;
  }
  return 100;
}

function getFuelColor(level: number): string {
  if (level > 50) return 'bg-emerald-500';
  if (level > 25) return 'bg-amber-500';
  return 'bg-rose-500';
}

function getOrigemLabel(origem: string): string {
  const labels: Record<string, string> = {
    'BM': 'Bombeiro Militar',
    'BOMBEIRO MILITAR': 'Bombeiro Militar',
    'BPA': 'Batalhão de Polícia Ambiental',
    'EB': 'Exército Brasileiro',
    'PM': 'Polícia Militar',
    'COSAR': 'Comando de Operações e Socorro Aéreo e Resgate',
    'CANIL': 'Canil PM',
    'FEISP': 'Força Estadual de Intervenção e Segurança Pública',
  };
  return labels[origem] || origem;
}

function getOrigemColor(origem: string): string {
  const colors: Record<string, string> = {
    'BM': 'bg-red-500/20 text-red-400 border-red-500/30',
    'BOMBEIRO MILITAR': 'bg-red-500/20 text-red-400 border-red-500/30',
    'BPA': 'bg-green-500/20 text-green-400 border-green-500/30',
    'EB': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'PM': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    'COSAR': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    'CANIL': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'FEISP': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  };
  return colors[origem] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

// Função para extrair posto/graduação do nome
function extrairPosto(nome: string): string {
  const postos = ['CEL', 'TC', 'MAJ', 'CAP', '1º TEN', '2º TEN', 'ASP', 'SGT', 'CB', 'SD'];
  for (const posto of postos) {
    if (nome.toUpperCase().startsWith(posto)) {
      return posto;
    }
  }
  return 'SD'; // Default para soldado se não encontrar
}

// Função para obter ordem de antiguidade
function getOrdemAntiguidade(posto: string): number {
  const ordem: Record<string, number> = {
    'CEL': 1,
    'TC': 2,
    'MAJ': 3,
    'CAP': 4,
    '1º TEN': 5,
    '2º TEN': 6,
    'ASP': 7,
    'SGT': 8,
    'CB': 9,
    'SD': 10
  };
  return ordem[posto] || 99;
}

// Função para obter cor por status
function getStatusColorMilitar(estado: string): string {
  const normalizedEstado = estado.toUpperCase();
  // Verificar INDISPONÍVEL primeiro (antes de DISPONÍVEL)
  if (normalizedEstado.includes('INDISPON')) {
    return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
  }
  if (normalizedEstado.includes('DISPONÍVEL')) {
    return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
  }
  if (normalizedEstado.includes('DESIGNAD')) {
    return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  }
  // Default para vermelho se não encontrar nenhum status conhecido
  return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
}

export function ResourcesPanel({ recursos, equipes }: ResourcesPanelProps) {
  // Estado para busca de militares
  const [searchTerm, setSearchTerm] = useState('');

  // Ordenar militares por antiguidade
  const militaresOrdenados = useMemo(() => {
    return [...recursos.militares.lista].sort((a, b) => {
      const postoA = extrairPosto(a.nome);
      const postoB = extrairPosto(b.nome);
      const ordemA = getOrdemAntiguidade(postoA);
      const ordemB = getOrdemAntiguidade(postoB);
      
      if (ordemA !== ordemB) {
        return ordemA - ordemB;
      }
      
      // Se mesmo posto, ordenar alfabeticamente
      return a.nome.localeCompare(b.nome);
    });
  }, [recursos.militares.lista]);

  // Filtrar militares por termo de busca
  const militaresFiltrados = useMemo(() => {
    if (!searchTerm.trim()) {
      return militaresOrdenados;
    }
    const termoBusca = searchTerm.toLowerCase();
    return militaresOrdenados.filter(militar => 
      militar.nome.toLowerCase().includes(termoBusca) ||
      militar.origem.toLowerCase().includes(termoBusca) ||
      militar.estado.toLowerCase().includes(termoBusca)
    );
  }, [militaresOrdenados, searchTerm]);

  // Agrupar militares por origem
  const militaresPorOrigem = useMemo(() => {
    const grupos: Record<string, { total: number; designados: number; disponiveis: number; indisponiveis: number }> = {};
    
    equipes.forEach(equipe => {
      equipe.membros.forEach(membro => {
        const origem = membro.origem || 'BM';
        if (!grupos[origem]) {
          grupos[origem] = { total: 0, designados: 0, disponiveis: 0, indisponiveis: 0 };
        }
        grupos[origem].total++;
        
        // Verificar se está designado (faz parte de uma equipe ativa)
        grupos[origem].designados++;
      });
    });
    
    // Adicionar militares disponíveis e indisponíveis da lista de recursos
    recursos.militares.lista.forEach(militar => {
      const origem = militar.origem || 'BM';
      if (!grupos[origem]) {
        grupos[origem] = { total: 0, designados: 0, disponiveis: 0, indisponiveis: 0 };
      }
      
      const estado = militar.estado.toUpperCase();
      if (estado.includes('DISPONÍVEL')) {
        grupos[origem].disponiveis++;
        grupos[origem].total++;
      } else if (estado.includes('INDISPON')) {
        grupos[origem].indisponiveis++;
        grupos[origem].total++;
      }
    });
    
    // Ordenar por quantidade (BM primeiro, depois outros)
    return Object.entries(grupos)
      .sort((a, b) => {
        if (a[0] === 'BM') return -1;
        if (b[0] === 'BM') return 1;
        return b[1].total - a[1].total;
      });
  }, [equipes, recursos]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Viaturas */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="tactical-card"
        >
          <div className="tactical-card-header">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Viaturas</h3>
                <p className="text-xs text-muted-foreground">
                  {recursos.viaturas.length} unidades
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 space-y-3">
            {recursos.viaturas.map((viatura, index) => {
              const fuelLevel = parseFuelLevel(viatura.combustivel);
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-3 rounded-lg bg-black/20 border border-border/50"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-cyan-400" />
                      <span className="font-semibold text-foreground">
                        {viatura.nome}
                      </span>
                    </div>
                    <span className="text-xs px-2 py-1 rounded border bg-blue-500/20 text-blue-400 border-blue-500/30">
                      {viatura.origem}
                    </span>
                  </div>
                  
                  {viatura.combustivel !== 'N/A' && (
                    <div className="flex items-center gap-2 mt-2">
                      <Fuel className="w-3.5 h-3.5 text-muted-foreground" />
                      <div className="flex-1">
                        <Progress 
                          value={fuelLevel} 
                          className="h-2 bg-black/30"
                        />
                      </div>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {viatura.combustivel}
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
      
      {/* Militares Ordenados por Antiguidade */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="tactical-card"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Militares por Antiguidade</h3>
              <p className="text-xs text-muted-foreground">
                {militaresFiltrados.length} de {recursos.militares.total} militares
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-muted-foreground">Disponível</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-muted-foreground">Designado</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-rose-500"></div>
              <span className="text-muted-foreground">Indisponível</span>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {/* Campo de Busca */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar por nome, origem ou status..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background/50 border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Lista de Militares */}
          {militaresFiltrados.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Nenhum militar encontrado para "{searchTerm}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-96 overflow-y-auto">
              {militaresFiltrados.map((militar, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.01 }}
                className={`p-2 rounded-lg border text-sm ${
                  getStatusColorMilitar(militar.estado)
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium truncate">{militar.nome}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded border shrink-0 ${
                    getOrigemColor(militar.origem)
                  }`}>
                    {militar.origem}
                  </span>
                </div>
              </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Tabela de Equipamentos */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <EquipamentosTable />
      </motion.div>
    </div>
  );
}
