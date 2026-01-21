/**
 * ActionsPanel Component - Command Center Tático
 * Design: Timeline-style action list with mission details
 * Features: Color-coded by team type, expandable details, time tracking
 */

import { MapPin, Clock, ArrowRight, Navigation, ChevronDown, ChevronUp } from 'lucide-react';
import type { Acao } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState } from 'react';

interface ActionsPanelProps {
  acoes: Acao[];
  title?: string;
}

function getTeamColor(equipe: string): string {
  if (equipe.includes('EBR')) {
    return 'border-l-amber-500 bg-amber-500/5';
  }
  if (equipe.includes('EB') && !equipe.includes('EBR')) {
    return 'border-l-green-500 bg-green-500/5';
  }
  if (equipe.includes('CANIL') || equipe.includes('PM')) {
    return 'border-l-blue-500 bg-blue-500/5';
  }
  return 'border-l-cyan-500 bg-cyan-500/5';
}

function getStatusColor(status: string): string {
  if (status === 'EM ANDAMENTO') {
    return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
  }
  return 'bg-green-500/20 text-green-400 border-green-500/30';
}

export function ActionsPanel({ acoes, title = "Mapa de Ações" }: ActionsPanelProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (acoes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="tactical-card"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-foreground">{title}</h3>
          </div>
        </div>
        <div className="p-8 text-center">
          <p className="text-muted-foreground">Nenhuma ação registrada</p>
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
          <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground">
              {acoes.length} {acoes.length === 1 ? 'ação' : 'ações'} registradas
            </p>
          </div>
        </div>
      </div>

      <ScrollArea className="h-[600px]">
        <div className="space-y-3 p-4">
          {acoes.map((acao, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`border-l-4 rounded-lg bg-black/20 border border-border/50 ${getTeamColor(acao.equipe)} cursor-pointer hover:bg-black/30 transition-colors`}
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="font-mono text-xs">
                      {acao.equipe}
                    </Badge>
                    <Badge variant="outline" className={`text-xs ${getStatusColor(acao.status)}`}>
                      {acao.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {acao.horarioSaida && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span className="font-mono">{acao.horarioSaida}</span>
                      </div>
                    )}
                    {expandedIndex === index ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {acao.pontoObjetivo && (
                  <div className="flex items-start gap-2 mb-2">
                    <Navigation className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-foreground font-medium">
                      {acao.pontoObjetivo}
                    </p>
                  </div>
                )}



                <AnimatePresence>
                  {expandedIndex === index && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mt-4 pt-4 border-t border-border/50 space-y-3"
                    >
                      {acao.pontoSaida && (
                        <div className="flex items-start gap-2">
                          <div className="text-xs text-muted-foreground font-semibold min-w-[100px]">
                            Ponto de Saída:
                          </div>
                          <div className="text-xs text-foreground">
                            {acao.pontoSaida}
                          </div>
                        </div>
                      )}

                      {acao.horarioSaida && (
                        <div className="flex items-start gap-2">
                          <div className="text-xs text-muted-foreground font-semibold min-w-[100px]">
                            Horário Saída:
                          </div>
                          <div className="text-xs text-foreground font-mono">
                            {acao.horarioSaida}
                          </div>
                        </div>
                      )}

                      {acao.pontoObjetivo && (
                        <div className="flex items-start gap-2">
                          <div className="text-xs text-muted-foreground font-semibold min-w-[100px]">
                            Objetivo:
                          </div>
                          <div className="text-xs text-foreground">
                            {acao.pontoObjetivo}
                          </div>
                        </div>
                      )}

                      {acao.horarioChegada && (
                        <div className="flex items-start gap-2">
                          <div className="text-xs text-muted-foreground font-semibold min-w-[100px]">
                            Horário Chegada:
                          </div>
                          <div className="text-xs text-foreground font-mono">
                            {acao.horarioChegada}
                          </div>
                        </div>
                      )}

                      {acao.deslocamento && (
                        <div className="flex items-start gap-2">
                          <div className="text-xs text-muted-foreground font-semibold min-w-[100px]">
                            Deslocamento:
                          </div>
                          <div className="text-xs text-foreground">
                            {acao.deslocamento}
                          </div>
                        </div>
                      )}

                      {acao.recursosAdicionais && acao.recursosAdicionais.length > 0 && (
                        <div className="flex items-start gap-2">
                          <div className="text-xs text-muted-foreground font-semibold min-w-[100px]">
                            Recursos:
                          </div>
                          <div className="flex flex-col gap-1">
                            {acao.recursosAdicionais.map((recurso, idx) => (
                              <div key={idx} className="text-xs text-foreground">
                                {recurso.qtde}x {recurso.descricao}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      </ScrollArea>
    </motion.div>
  );
}
