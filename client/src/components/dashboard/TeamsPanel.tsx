/**
 * TeamsPanel Component - Command Center Tático
 * Design: Grid of team cards with member lists and origin badges
 * Features: Expandable cards, status indicators, staggered animations
 */

import { useState } from 'react';
import { Users, ChevronDown, ChevronUp, Shield, Flame, Star } from 'lucide-react';
import type { Equipe } from '@/types/dashboard';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TeamsPanelProps {
  equipes: Equipe[];
}

interface TeamCardProps {
  equipe: Equipe;
  index: number;
}

function getOrigemColor(origem: string): string {
  const colors: Record<string, string> = {
    'BM': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    'BPA': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    'EB': 'bg-green-600/20 text-green-400 border-green-600/30',
    'PM': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'FEISP': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };
  return colors[origem] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';
}

function getTeamTypeIcon(tipo: string) {
  switch (tipo) {
    case 'EBR':
      return <Flame className="w-4 h-4" />;
    case 'EB':
      return <Star className="w-4 h-4" />;
    case 'PM':
      return <Shield className="w-4 h-4" />;
    default:
      return <Users className="w-4 h-4" />;
  }
}

function getTeamTypeColor(tipo: string): string {
  switch (tipo) {
    case 'EBR':
      return 'text-amber-500';
    case 'EB':
      return 'text-green-500';
    case 'PM':
      return 'text-blue-500';
    default:
      return 'text-gray-500';
  }
}

function TeamCard({ equipe, index }: TeamCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="tactical-card overflow-hidden"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg bg-black/30 ${getTeamTypeColor(equipe.tipo)}`}>
              {getTeamTypeIcon(equipe.tipo)}
            </div>
            <div>
              <h3 className="font-bold text-foreground">{equipe.nome}</h3>
              <p className="text-xs text-muted-foreground">{equipe.tipo}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-2xl font-bold text-foreground tabular-nums">
                {equipe.total}
              </span>
              <p className="text-xs text-muted-foreground">membros</p>
            </div>
            {expanded ? (
              <ChevronUp className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-5 h-5 text-muted-foreground" />
            )}
          </div>
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <ScrollArea className="max-h-[400px]">
              <div className="p-4 space-y-2">
                {equipe.membros.map((membro, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-black/20 border border-border/50"
                  >
                    <span className="text-sm text-foreground font-medium">
                      {membro.nome}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-xs ${getOrigemColor(membro.origem)}`}
                    >
                      {membro.origem}
                    </Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function TeamsPanel({ equipes }: TeamsPanelProps) {
  // Separar equipes por tipo
  const ebrEquipes = equipes.filter(e => e.tipo === 'EBR');
  const ebEquipes = equipes.filter(e => e.tipo === 'EB');
  const outrasEquipes = equipes.filter(e => e.tipo !== 'EBR' && e.tipo !== 'EB');

  return (
    <div className="space-y-6">
      {/* EBR Teams */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-amber-500" />
          <h2 className="text-lg font-bold text-foreground">
            Equipes de Busca e Resgate - Bombeiros (EBR)
          </h2>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30">
            {ebrEquipes.length}
          </Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {ebrEquipes.map((equipe, index) => (
            <TeamCard key={equipe.id} equipe={equipe} index={index} />
          ))}
        </div>
      </div>

      {/* EB Teams */}
      {ebEquipes.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Star className="w-5 h-5 text-green-500" />
            <h2 className="text-lg font-bold text-foreground">
              Equipes do Exército (EB)
            </h2>
            <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
              {ebEquipes.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {ebEquipes.map((equipe, index) => (
              <TeamCard key={equipe.id} equipe={equipe} index={index} />
            ))}
          </div>
        </div>
      )}

      {/* Other Teams */}
      {outrasEquipes.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="w-5 h-5 text-blue-500" />
            <h2 className="text-lg font-bold text-foreground">
              Outras Equipes
            </h2>
            <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">
              {outrasEquipes.length}
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {outrasEquipes.map((equipe, index) => (
              <TeamCard key={equipe.id} equipe={equipe} index={index} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
