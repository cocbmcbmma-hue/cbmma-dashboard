/**
 * DataUpdateStatus Component - Command Center Tático
 * Design: Status indicator showing last data update time
 * Features: Auto-refresh indicator, cache status, manual refresh button
 */

import { useState, useEffect } from 'react';
import { RefreshCw, Check, AlertCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface DataUpdateStatusProps {
  lastUpdate: Date | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  updateInterval?: number; // em milissegundos
}

export function DataUpdateStatus({
  lastUpdate,
  loading,
  error,
  onRefresh,
  updateInterval = 60 * 60 * 1000, // 1 hora por padrão
}: DataUpdateStatusProps) {
  const [timeUntilNextUpdate, setTimeUntilNextUpdate] = useState<string>('');

  useEffect(() => {
    if (!lastUpdate) return;

    const updateTimer = setInterval(() => {
      const now = Date.now();
      const lastUpdateTime = lastUpdate.getTime();
      const nextUpdateTime = lastUpdateTime + updateInterval;
      const timeRemaining = nextUpdateTime - now;

      if (timeRemaining <= 0) {
        setTimeUntilNextUpdate('Atualizando...');
      } else {
        const minutes = Math.floor(timeRemaining / 60000);
        const seconds = Math.floor((timeRemaining % 60000) / 1000);
        setTimeUntilNextUpdate(`${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(updateTimer);
  }, [lastUpdate, updateInterval]);

  const formatLastUpdate = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-4 px-4 py-3 rounded-lg bg-black/20 border border-border/50"
    >
      {/* Status Indicator */}
      <div className="flex items-center gap-2">
        {error ? (
          <>
            <AlertCircle className="w-4 h-4 text-rose-500" />
            <span className="text-xs text-rose-400">Erro na atualização</span>
          </>
        ) : loading ? (
          <>
            <RefreshCw className="w-4 h-4 text-amber-500 animate-spin" />
            <span className="text-xs text-amber-400">Atualizando...</span>
          </>
        ) : (
          <>
            <Check className="w-4 h-4 text-emerald-500" />
            <span className="text-xs text-emerald-400">Dados sincronizados</span>
          </>
        )}
      </div>

      {/* Last Update Time */}
      {lastUpdate && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          <span>Última atualização: {formatLastUpdate(lastUpdate)}</span>
        </div>
      )}

      {/* Next Update Timer */}
      {timeUntilNextUpdate && !error && (
        <div className="text-xs text-muted-foreground">
          Próxima atualização: {timeUntilNextUpdate}
        </div>
      )}

      {/* Manual Refresh Button */}
      <Button
        onClick={onRefresh}
        disabled={loading}
        size="sm"
        variant="outline"
        className="ml-auto"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        <span className="hidden sm:inline ml-1">
          {loading ? 'Sincronizando...' : 'Atualizar'}
        </span>
      </Button>
    </motion.div>
  );
}
