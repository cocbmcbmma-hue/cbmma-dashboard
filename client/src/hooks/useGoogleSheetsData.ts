import { useState, useEffect, useCallback } from 'react';
import type { DashboardData } from '@/types/dashboard';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

/**
 * Hook para carregar dados do Google Sheets com atualização automática
 */
export function useGoogleSheetsData(updateInterval: number = 60 * 60 * 1000) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const trpcUtils = trpc.useUtils();
  const syncMutation = trpc.sync.syncGoogleSheets.useMutation();

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Invalidar cache antes de buscar para forçar nova requisição
      await trpcUtils.getData.invalidate();
      
      // Buscar dados via tRPC
      const result = await trpcUtils.getData.fetch();
      
      setData(result);
      setLastUpdate(new Date());
      console.log('[useGoogleSheetsData] Dados carregados via tRPC:', {
        resumo: result.resumo,
        militares_total: result.recursos?.militares?.total,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      console.error('[useGoogleSheetsData] Erro ao carregar:', err);
    } finally {
      setLoading(false);
    }
  }, [trpcUtils]);

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('[useGoogleSheetsData] Executando sincronização da planilha...');
      
      // Executar sincronização
      await syncMutation.mutateAsync();
      console.log('[useGoogleSheetsData] Sincronização concluída com sucesso');
      
      // Invalidar cache antes de recarregar para forçar nova requisição
      await trpcUtils.getData.invalidate();
      
      // Recarregar dados via tRPC
      const result = await trpcUtils.getData.fetch();
      
      setData(result);
      setLastUpdate(new Date());
      console.log('[useGoogleSheetsData] Dados recarregados com sucesso');
      toast.success('Dados sincronizados com sucesso!', {
        description: 'Dashboard atualizado com os dados mais recentes da planilha.',
        duration: 3000,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      console.error('[useGoogleSheetsData] Erro ao sincronizar:', err);
      toast.error('Erro ao sincronizar dados', {
        description: err instanceof Error ? err.message : 'Erro desconhecido',
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  }, [syncMutation, trpcUtils]);

  // Carregar dados inicialmente
  useEffect(() => {
    console.log('[useGoogleSheetsData] Carregando dados iniciais...');
    loadData();
  }, [loadData]);

  // Configurar atualização automática
  useEffect(() => {
    const interval = setInterval(() => {
      console.log('[useGoogleSheetsData] Atualizando dados automaticamente...');
      loadData();
    }, updateInterval);

    return () => clearInterval(interval);
  }, [loadData, updateInterval]);

  return { 
    data, 
    loading, 
    error, 
    lastUpdate, 
    refetch
  };
}
