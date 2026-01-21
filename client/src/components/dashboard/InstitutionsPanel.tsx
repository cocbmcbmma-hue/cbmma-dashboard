/**
 * InstitutionsPanel Component - Command Center Tático
 * Design: Simple card showing institution count
 * Features: Minimal display, just the number
 */

import { Building2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface InstitutionsPanelProps {
  instituicoes: string[];
}

export function InstitutionsPanel({ instituicoes }: InstitutionsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="tactical-card"
    >
      <div className="tactical-card-header">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-purple-500/20 text-purple-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Instituições Envolvidas</h3>
            <p className="text-xs text-muted-foreground">
              Total de organizações participantes
            </p>
          </div>
        </div>
      </div>

      <div className="p-6 text-center">
        <div className="text-5xl font-bold text-purple-400 tabular-nums">
          {instituicoes.length}
        </div>
        <div className="text-sm text-muted-foreground mt-2">
          organizações
        </div>
      </div>
    </motion.div>
  );
}
