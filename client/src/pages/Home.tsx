/**
 * Home Page - Dashboard Comando Operacional CBMMA
 * Design: Command Center Tático - Dark theme with tactical styling
 * Layout: Full-width dashboard with grid-based sections
 * Colors: Deep slate background, amber/emerald/cyan/rose accents
 */

import { useGoogleSheetsData } from '@/hooks/useGoogleSheetsData';
import {
  Header,
  MetricsGrid,
  TeamsPanel,
  ResourcesPanel,
  ActionsPanel,
  HistoryPanel,
  InstitutionsPanel,
  ChartsPanel,
  CaesPanel,
  MapaPanel,
} from '@/components/dashboard';
import { DataUpdateStatus } from '@/components/dashboard/DataUpdateStatus';
import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';

export default function Home() {
  // Atualizar dados a cada 5 minutos (300000 ms)
  const { data, loading, error, lastUpdate, refetch } = useGoogleSheetsData(5 * 60 * 1000);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-amber-500 mx-auto" />
          <p className="text-muted-foreground">Carregando dados da operação...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md px-4">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-foreground">Erro ao carregar dados</h2>
          <p className="text-muted-foreground">{error || 'Dados não disponíveis'}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Tentar novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background grid-overlay">
      <Header operacao={data.operacao} />

      <main className="container py-6 space-y-6">
        {/* Data Update Status */}
        <DataUpdateStatus
          lastUpdate={lastUpdate}
          loading={loading}
          error={error}
          onRefresh={refetch}
          updateInterval={60 * 60 * 1000}
        />
        {/* Hero Section with Operation Image */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-xl overflow-hidden h-48 md:h-64"
        >
          <img
            src="/images/hero-operacao-real.jpg"
            alt="Comando Operacional CBMMA"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 flex items-center p-6 md:p-10">
            <div className="max-w-lg">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
                COMANDO OPERACIONAL CBMMA
              </h2>
              <p className="text-muted-foreground text-sm md:text-base">
                Monitoramento em tempo real de equipes, recursos e ações da {data.operacao.nome}.
                Operação iniciada em 04/01/2026.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Metrics Grid */}
        <MetricsGrid resumo={data.resumo} recursos={data.recursos} instituicoes={data.instituicoes} />

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="overview" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              Visão Geral
            </TabsTrigger>
            <TabsTrigger value="teams" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              Equipes
            </TabsTrigger>
            <TabsTrigger value="resources" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              Recursos
            </TabsTrigger>
            <TabsTrigger value="actions" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              Ações
            </TabsTrigger>
            <TabsTrigger value="mapa" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400">
              Mapa de Trilhas
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ActionsPanel acoes={data.acoes} title="Ações do Dia" />
              <HistoryPanel historico={data.historico} />
            </div>
            <ResourcesPanel recursos={data.recursos} equipes={data.equipes} />
            <InstitutionsPanel instituicoes={data.instituicoes} />
          </TabsContent>

          {/* Teams Tab */}
          <TabsContent value="teams">
            <TeamsPanel equipes={data.equipes} />
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <ResourcesPanel recursos={data.recursos} equipes={data.equipes} />
            <CaesPanel caes={data.recursos.caes || []} />
            
            {/* Militares List */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="tactical-card"
            >
              <div className="tactical-card-header">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground">Lista de Militares</h3>
                    <p className="text-xs text-muted-foreground">
                      {data.recursos.militares.total} militares cadastrados
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 max-h-[400px] overflow-y-auto">
                  {data.recursos.militares.lista.map((militar, index) => (
                    <div
                      key={index}
                      className={`p-2 rounded-lg border text-sm ${
                        militar.estado.toUpperCase().includes('DESIGN')
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : militar.estado.toUpperCase().includes('DISPON')
                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      }`}
                    >
                      <span className="font-medium">{militar.nome}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value="actions" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ActionsPanel acoes={data.acoes} title="Mapa de Ações do Dia" />
              <HistoryPanel historico={data.historico} />
            </div>
          </TabsContent>

          {/* Mapa de Trilhas Tab */}
          <TabsContent value="mapa">
            <MapaPanel />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img
                src="/images/rescue-equipment.png"
                alt="Equipamentos"
                className="w-10 h-10 rounded-lg object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Dashboard {data.operacao.nome}
                </p>
                <p className="text-xs text-muted-foreground">
                  Centro de Comando Tático
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Dados atualizados em tempo real • Sistema de monitoramento operacional
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
