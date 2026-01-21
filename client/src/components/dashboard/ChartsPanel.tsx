/**
 * ChartsPanel Component - Command Center Tático
 * Design: Data visualizations with tactical styling
 * Features: Pie charts, bar charts, responsive layout
 */

import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { Equipe, Recursos } from '@/types/dashboard';
import { Users, BarChart3 } from 'lucide-react';

interface ChartsPanelProps {
  equipes: Equipe[];
  recursos: Recursos;
}

const COLORS = {
  amber: '#F59E0B',
  emerald: '#10B981',
  cyan: '#06B6D4',
  rose: '#F43F5E',
  purple: '#A855F7',
  green: '#22C55E',
  blue: '#3B82F6',
};

export function ChartsPanel({ equipes, recursos }: ChartsPanelProps) {
  // Dados para gráfico de pizza - distribuição por tipo de equipe
  const teamTypeData = [
    { name: 'EBR', value: equipes.filter(e => e.tipo === 'EBR').length, color: COLORS.amber },
    { name: 'EB', value: equipes.filter(e => e.tipo === 'EB').length, color: COLORS.green },
    { name: 'Outras', value: equipes.filter(e => e.tipo !== 'EBR' && e.tipo !== 'EB').length, color: COLORS.blue },
  ].filter(d => d.value > 0);

  // Dados para gráfico de barras - membros por equipe
  const teamMembersData = equipes
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)
    .map(e => ({
      name: e.nome,
      membros: e.total,
      fill: e.tipo === 'EBR' ? COLORS.amber : e.tipo === 'EB' ? COLORS.green : COLORS.blue,
    }));

  // Dados para gráfico de status de militares
  const militarStatusData = [
    { name: 'Designados', value: recursos.militares.designados, color: COLORS.emerald },
    { name: 'Disponíveis', value: recursos.militares.disponiveis, color: COLORS.cyan },
    { name: 'Indisponíveis', value: recursos.militares.indisponiveis, color: COLORS.rose },
  ].filter(d => d.value > 0);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-semibold text-foreground">{label || payload[0].name}</p>
          <p className="text-sm text-muted-foreground">
            {payload[0].value} {payload[0].dataKey === 'membros' ? 'membros' : ''}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Distribuição de Equipes */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="tactical-card"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Distribuição de Equipes</h3>
              <p className="text-xs text-muted-foreground">Por tipo de unidade</p>
            </div>
          </div>
        </div>
        <div className="p-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={teamTypeData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {teamTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value) => <span className="text-foreground text-sm">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Status dos Militares */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="tactical-card"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Status dos Militares</h3>
              <p className="text-xs text-muted-foreground">
                Total: {recursos.militares.total}
              </p>
            </div>
          </div>
        </div>
        <div className="p-4 h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={militarStatusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                label={({ name, value }) => `${value}`}
                labelLine={false}
              >
                {militarStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                formatter={(value) => <span className="text-foreground text-sm">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Membros por Equipe */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="tactical-card lg:col-span-2"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Membros por Equipe</h3>
              <p className="text-xs text-muted-foreground">Top 10 equipes</p>
            </div>
          </div>
        </div>
        <div className="p-4 h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={teamMembersData} layout="vertical" margin={{ left: 20, right: 20 }}>
              <XAxis type="number" stroke="#64748b" fontSize={12} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#64748b" 
                fontSize={12}
                width={70}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="membros" 
                radius={[0, 4, 4, 0]}
                maxBarSize={30}
              >
                {teamMembersData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
