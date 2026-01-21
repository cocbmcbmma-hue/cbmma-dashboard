/**
 * CaesPanel Component - Command Center Tático
 * Design: Card showing K9 unit dogs with status
 * Features: Dog names, status indicators, observations
 */

import { Dog } from 'lucide-react';
import { motion } from 'framer-motion';

interface Cao {
  nome: string;
  status: string;
  observacao?: string;
}

interface CaesPanelProps {
  caes: Cao[];
}

function getStatusColor(status: string): string {
  const statusUpper = status.toUpperCase();
  if (statusUpper.includes('DISPONÍVEL') || statusUpper.includes('DISPONIVEL')) {
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  }
  if (statusUpper.includes('INDISPONÍVEL') || statusUpper.includes('INDISPONIVEL')) {
    return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  }
  if (statusUpper.includes('DESIGNADO')) {
    return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  }
  return 'bg-gray-500/10 text-gray-400 border-gray-500/30';
}

export function CaesPanel({ caes }: CaesPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="tactical-card"
    >
      <div className="tactical-card-header">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-orange-500/20 text-orange-400">
            <Dog className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Cães K9</h3>
            <p className="text-xs text-muted-foreground">
              {caes.length} cães de busca
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-3">
        {caes.map((cao, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-3 rounded-lg bg-black/20 border border-border/50"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Dog className="w-4 h-4 text-orange-400" />
                <span className="font-semibold text-foreground">
                  {cao.nome}
                </span>
              </div>
              <span className={`text-xs px-2 py-1 rounded border font-semibold ${getStatusColor(cao.status)}`}>
                {cao.status}
              </span>
            </div>
            
            {cao.observacao && (
              <div className="text-xs text-muted-foreground mt-2 pl-6">
                {cao.observacao}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
