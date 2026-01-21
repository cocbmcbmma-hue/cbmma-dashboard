/**
 * MetricsGrid Component - Command Center Tático
 * Design: Large KPI numbers with tactical card styling
 * Features: Counter animations, status indicators, gradient backgrounds, hover popovers with details
 */

import { Users, Truck, Building2, ClipboardList, UserCheck, UserX, UserPlus, CheckCircle2, Clock } from 'lucide-react';
import type { Resumo, Recursos } from '@/types/dashboard';
import { motion } from 'framer-motion';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useState } from 'react';
import { sortByRank } from '@/utils/militaryRank';

interface MetricsGridProps {
  resumo: Resumo;
  recursos: Recursos;
  instituicoes?: string[];
}

interface MetricCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'amber' | 'emerald' | 'cyan' | 'rose' | 'blue' | 'orange' | 'green' | 'purple';
  subtitle?: string;
  delay?: number;
  popoverContent?: React.ReactNode;
}

function MetricCard({ title, value, icon, color, subtitle, delay = 0, popoverContent }: MetricCardProps) {
  const [open, setOpen] = useState(false);
  
  const colorClasses = {
    amber: {
      bg: 'from-amber-500/20 to-amber-600/10',
      border: 'border-amber-500/30',
      icon: 'text-amber-500',
      value: 'text-amber-400',
    },
    emerald: {
      bg: 'from-emerald-500/20 to-emerald-600/10',
      border: 'border-emerald-500/30',
      icon: 'text-emerald-500',
      value: 'text-emerald-400',
    },
    cyan: {
      bg: 'from-cyan-500/20 to-cyan-600/10',
      border: 'border-cyan-500/30',
      icon: 'text-cyan-500',
      value: 'text-cyan-400',
    },
    rose: {
      bg: 'from-rose-500/20 to-rose-600/10',
      border: 'border-rose-500/30',
      icon: 'text-rose-500',
      value: 'text-rose-400',
    },
    blue: {
      bg: 'from-blue-500/20 to-blue-600/10',
      border: 'border-blue-500/30',
      icon: 'text-blue-500',
      value: 'text-blue-400',
    },
    orange: {
      bg: 'from-orange-500/20 to-orange-600/10',
      border: 'border-orange-500/30',
      icon: 'text-orange-500',
      value: 'text-orange-400',
    },
    green: {
      bg: 'from-green-500/20 to-green-600/10',
      border: 'border-green-500/30',
      icon: 'text-green-500',
      value: 'text-green-400',
    },
    purple: {
      bg: 'from-purple-500/20 to-purple-600/10',
      border: 'border-purple-500/30',
      icon: 'text-purple-500',
      value: 'text-purple-400',
    },
  };

  const classes = colorClasses[color];

  const cardContent = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`tactical-card bg-gradient-to-br ${classes.bg} border ${classes.border} ${popoverContent ? 'cursor-pointer' : ''}`}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {title}
            </p>
            <p className={`text-4xl font-bold mt-2 tabular-nums ${classes.value}`}>
              {value}
            </p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <div className={`p-3 rounded-lg bg-black/20 ${classes.icon}`}>
            {icon}
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (popoverContent) {
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          {cardContent}
        </PopoverTrigger>
        <PopoverContent 
          side="bottom" 
          className="max-w-xs max-h-96 overflow-y-auto"
          onWheel={(e) => e.stopPropagation()}
        >
          {popoverContent}
        </PopoverContent>
      </Popover>
    );
  }

  return cardContent;
}

export function MetricsGrid({ resumo, recursos, instituicoes = [] }: MetricsGridProps) {
  // Filtrar e ordenar militares por estado e hierarquia
  const militaresDesignados = sortByRank(
    recursos.militares.lista.filter(
      m => m.estado.toUpperCase() === 'DESIGNADO'
    )
  );
  const militaresDisponiveis = sortByRank(
    recursos.militares.lista.filter(
      m => m.estado.toUpperCase() === 'DISPONÍVEL' || m.estado.toUpperCase() === 'DISPONIVEL'
    )
  );
  const militaresIndisponiveis = sortByRank(
    recursos.militares.lista.filter(
      m => m.estado.toUpperCase().includes('INDISPON')
    )
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      <MetricCard
        title="BM Designados"
        value={recursos.militares.designados}
        icon={<UserCheck className="w-6 h-6" />}
        color="amber"
        subtitle="Em missão"
        delay={0.05}
        popoverContent={
          <div className="space-y-2">
            <p className="font-semibold text-sm mb-2">Militares Designados ({militaresDesignados.length})</p>
            {militaresDesignados.length > 0 ? (
              <ul className="space-y-1 text-xs">
                {militaresDesignados.map((m, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                    <span>{m.nome}</span>
                    {m.origem && <span className="text-muted-foreground">({m.origem})</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Nenhum militar designado</p>
            )}
          </div>
        }
      />
      <MetricCard
        title="BM Disponíveis"
        value={recursos.militares.disponiveis}
        icon={<UserPlus className="w-6 h-6" />}
        color="emerald"
        subtitle="Aguardando designação"
        delay={0.1}
        popoverContent={
          <div className="space-y-2">
            <p className="font-semibold text-sm mb-2">Militares Disponíveis ({militaresDisponiveis.length})</p>
            {militaresDisponiveis.length > 0 ? (
              <ul className="space-y-1 text-xs">
                {militaresDisponiveis.map((m, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>{m.nome}</span>
                    {m.origem && <span className="text-muted-foreground">({m.origem})</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Nenhum militar disponível</p>
            )}
          </div>
        }
      />
      <MetricCard
        title="BM Indisponíveis"
        value={recursos.militares.indisponiveis}
        icon={<UserX className="w-6 h-6" />}
        color="rose"
        subtitle="Fora de serviço"
        delay={0.15}
        popoverContent={
          <div className="space-y-2">
            <p className="font-semibold text-sm mb-2">Militares Indisponíveis ({militaresIndisponiveis.length})</p>
            {militaresIndisponiveis.length > 0 ? (
              <ul className="space-y-1 text-xs">
                {militaresIndisponiveis.map((m, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                    <span>{m.nome}</span>
                    {m.origem && <span className="text-muted-foreground">({m.origem})</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Nenhum militar indisponível</p>
            )}
          </div>
        }
      />
      <MetricCard
        title="Viaturas"
        value={resumo.viaturas || 0}
        icon={<Truck className="w-6 h-6" />}
        color="blue"
        delay={0.2}
      />
      <MetricCard
        title="Ações em Andamento"
        value={resumo.acoesEmAndamento || 0}
        icon={<Clock className="w-6 h-6" />}
        color="orange"
        subtitle="Missões ativas"
        delay={0.25}
      />
      <MetricCard
        title="Ações Realizadas"
        value={resumo.acoesRealizadas || 0}
        icon={<CheckCircle2 className="w-6 h-6" />}
        color="green"
        subtitle="Total de missões"
        delay={0.3}
      />
      <MetricCard
        title="Instituições"
        value={resumo.instituicoes || 0}
        icon={<Building2 className="w-6 h-6" />}
        color="purple"
        subtitle="Envolvidas"
        delay={0.35}
        popoverContent={
          <div className="space-y-2">
            <p className="font-semibold text-sm mb-2">Instituições Envolvidas ({instituicoes.length})</p>
            {instituicoes.length > 0 ? (
              <ul className="space-y-1 text-xs">
                {instituicoes.map((inst, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                    <span>{inst}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground">Nenhuma instituição cadastrada</p>
            )}
          </div>
        }
      />
    </div>
  );
}
