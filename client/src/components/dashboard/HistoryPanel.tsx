/**
 * HistoryPanel Component - Command Center Tático
 * Design: Grouped timeline by date with action cards
 * Features: Date grouping, expandable sections, status timeline
 */

import { useState } from 'react';
import { History, Calendar, ChevronDown, ChevronRight, MapPin, Clock, ArrowRight, Navigation } from 'lucide-react';
import type { Acao } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface HistoryPanelProps {
  historico: Acao[];
}

function groupByDate(acoes: Acao[]): Record<string, Acao[]> {
  return acoes.reduce((groups, acao) => {
    const date = acao.data || 'Sem data';
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(acao);
    return groups;
  }, {} as Record<string, Acao[]>);
}

function formatDate(dateStr: string): string {
  if (!dateStr || dateStr === 'Sem data') return dateStr;
  try {
    // Parse dd/mm/yyyy format
    const parts = dateStr.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1; // months are 0-indexed
      const year = parseInt(parts[2], 10);
      const date = new Date(year, month, day);
      return date.toLocaleDateString('pt-BR', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      });
    }
    return dateStr;
  } catch {
    return dateStr;
  }
}

function getTeamColor(equipe: string): string {
  if (equipe.includes('EBR')) {
    return 'border-l-amber-500';
  }
  if (equipe.includes('EB') && !equipe.includes('EBR')) {
    return 'border-l-green-500';
  }
  if (equipe.includes('CANIL') || equipe.includes('PM')) {
    return 'border-l-blue-500';
  }
  return 'border-l-cyan-500';
}

export function HistoryPanel({ historico }: HistoryPanelProps) {
  const groupedHistory = groupByDate(historico);
  const dates = Object.keys(groupedHistory).sort().reverse();
  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set(dates.slice(0, 2)));

  const toggleDate = (date: string) => {
    setExpandedDates(prev => {
      const newSet = new Set(prev);
      if (newSet.has(date)) {
        newSet.delete(date);
      } else {
        newSet.add(date);
      }
      return newSet;
    });
  };

  if (historico.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="tactical-card"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
              <History className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-foreground">Histórico de Ações</h3>
          </div>
        </div>
        <div className="p-8 text-center">
          <p className="text-muted-foreground">Nenhum histórico disponível</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="tactical-card"
    >
      <div className="tactical-card-header">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Histórico de Ações</h3>
            <p className="text-xs text-muted-foreground">
              {historico.length} ações em {dates.length} dias
            </p>
          </div>
        </div>
      </div>

      <ScrollArea className="h-[500px]">
        <div className="p-4 space-y-4">
          {dates.map((date) => (
            <div key={date} className="space-y-2">
              <button
                onClick={() => toggleDate(date)}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-black/20 hover:bg-black/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {expandedDates.has(date) ? (
                    <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  )}
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <span className="font-semibold text-foreground">
                    {formatDate(date)}
                  </span>
                </div>
                <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                  {groupedHistory[date].length} ações
                </Badge>
              </button>

              <AnimatePresence>
                {expandedDates.has(date) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="pl-6 space-y-2 overflow-hidden"
                  >
                    {groupedHistory[date].map((acao, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.02 }}
                        className={`p-3 rounded-lg border-l-4 ${getTeamColor(acao.equipe)} bg-black/10 border border-border/30`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <span className="font-semibold text-foreground text-sm">
                              {acao.equipe}
                            </span>
                            {acao.descricao && (
                              <p className="text-xs text-muted-foreground">
                                {acao.qtde && `${acao.qtde}x `}
                                {acao.descricao}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {acao.horarioSaida && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {acao.horarioSaida}
                              </span>
                            )}
                            {acao.horarioChegada && (
                              <>
                                <ArrowRight className="w-3 h-3" />
                                <span>{acao.horarioChegada}</span>
                              </>
                            )}
                          </div>
                        </div>

                        {(acao.pontoSaida || acao.pontoObjetivo) && (
                          <div className="flex items-center gap-2 text-xs flex-wrap">
                            {acao.pontoSaida && (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                                <Navigation className="w-2.5 h-2.5" />
                                {acao.pontoSaida}
                              </span>
                            )}
                            {acao.pontoSaida && acao.pontoObjetivo && (
                              <ArrowRight className="w-3 h-3 text-muted-foreground" />
                            )}
                            {acao.pontoObjetivo && (
                              <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/10 text-rose-400">
                                <MapPin className="w-2.5 h-2.5" />
                                {acao.pontoObjetivo}
                              </span>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </ScrollArea>
    </motion.div>
  );
}
