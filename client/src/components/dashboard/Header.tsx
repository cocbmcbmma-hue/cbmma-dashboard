/**
 * Header Component - Command Center Tático
 * Design: Dark tactical header with operation status and real-time clock
 * Colors: Deep slate background, amber accents, cyan data highlights
 */

import { useState, useEffect } from 'react';
import { Shield, Radio, Clock, AlertTriangle } from 'lucide-react';
import type { Operacao } from '@/types/dashboard';

interface HeaderProps {
  operacao: Operacao;
}

export function Header({ operacao }: HeaderProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Operation Name */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-lg">
                <img src="/cbmma-logo.png" alt="CBMMA" className="w-10 h-10 object-contain" />
              </div>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">
                {operacao.nome}
              </h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
                <span>Posto de Comando</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-semibold text-amber-500 uppercase tracking-wide">
                {operacao.status}
              </span>
            </div>

            {/* Clock */}
            <div className="text-right">
              <div className="flex items-center gap-2 text-2xl font-bold text-foreground tabular-nums">
                <Clock className="w-5 h-5 text-cyan-400" />
                {formatTime(currentTime)}
              </div>
              <p className="text-xs text-muted-foreground capitalize">
                {formatDate(currentTime)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tactical grid line */}
      <div className="h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
    </header>
  );
}
