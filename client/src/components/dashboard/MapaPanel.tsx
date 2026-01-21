/**
 * MapaPanel Component - Mapa de Trilhas Realizadas
 * Design: Display de imagem do mapa com funcionalidade de upload protegido por senha
 * Features: Upload de imagem com senha, visualização em tela cheia, zoom e pan
 */

import { useState, useRef, useEffect } from 'react';
import { Upload, ZoomIn, ZoomOut, Calendar, Image as ImageIcon, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export function MapaPanel() {
  const [mapaUrl, setMapaUrl] = useState<string>('/images/mapa-trilhas.png');
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [password, setPassword] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [fullscreenZoom, setFullscreenZoom] = useState(1);
  const [fullscreenPanX, setFullscreenPanX] = useState(0);
  const [fullscreenPanY, setFullscreenPanY] = useState(0);
  const [isFullscreenDragging, setIsFullscreenDragging] = useState(false);
  const [fullscreenDragStart, setFullscreenDragStart] = useState({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const fullscreenImageRef = useRef<HTMLDivElement>(null);

  // Buscar mapa atual do banco de dados
  const { data: currentMap } = trpc.mapa.getCurrentMap.useQuery();

  // Atualizar URL quando buscar do banco
  useEffect(() => {
    if (currentMap?.url) {
      setMapaUrl(currentMap.url);
    }
  }, [currentMap]);

  const uploadMutation = trpc.mapa.uploadImage.useMutation({
    onSuccess: (data) => {
      setMapaUrl(data.url);
      setLastUpdate(new Date().toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }));
      
      toast.success('Mapa atualizado com sucesso!');
      setShowPasswordDialog(false);
      setPassword('');
      setPendingFile(null);
    },
    onError: (error) => {
      toast.error(error.message || 'Erro ao fazer upload do mapa');
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione apenas arquivos de imagem (PNG, JPG)');
      return;
    }

    // Guardar arquivo e mostrar dialog de senha
    setPendingFile(file);
    setShowPasswordDialog(true);
  };

  const handleUploadWithPassword = async () => {
    if (!pendingFile || !password) {
      toast.error('Por favor, preencha a senha');
      return;
    }

    // Converter arquivo para base64
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      
      uploadMutation.mutate({
        base64: base64String,
        mimeType: pendingFile.type,
        password: password,
      });
    };
    reader.readAsDataURL(pendingFile);
  };

  // Funções de zoom e pan para visualização normal
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 1));
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panX, y: e.clientY - panY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && imageRef.current) {
      const newPanX = e.clientX - dragStart.x;
      const newPanY = e.clientY - dragStart.y;
      
      // Limitar o pan para não sair da área visível
      const maxPanX = (imageRef.current.offsetWidth * (zoom - 1)) / 2;
      const maxPanY = (imageRef.current.offsetHeight * (zoom - 1)) / 2;
      
      setPanX(Math.max(-maxPanX, Math.min(maxPanX, newPanX)));
      setPanY(Math.max(-maxPanY, Math.min(maxPanY, newPanY)));
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Funções de zoom e pan para tela cheia
  const handleFullscreenZoomIn = () => {
    setFullscreenZoom(prev => Math.min(prev + 0.2, 4));
  };

  const handleFullscreenZoomOut = () => {
    setFullscreenZoom(prev => Math.max(prev - 0.2, 1));
  };

  const handleFullscreenResetZoom = () => {
    setFullscreenZoom(1);
    setFullscreenPanX(0);
    setFullscreenPanY(0);
  };

  const handleFullscreenMouseDown = (e: React.MouseEvent) => {
    if (fullscreenZoom > 1) {
      setIsFullscreenDragging(true);
      setFullscreenDragStart({ x: e.clientX - fullscreenPanX, y: e.clientY - fullscreenPanY });
    }
  };

  const handleFullscreenMouseMove = (e: React.MouseEvent) => {
    if (isFullscreenDragging && fullscreenImageRef.current) {
      const newPanX = e.clientX - fullscreenDragStart.x;
      const newPanY = e.clientY - fullscreenDragStart.y;
      
      // Limitar o pan para não sair da área visível
      const maxPanX = (fullscreenImageRef.current.offsetWidth * (fullscreenZoom - 1)) / 2;
      const maxPanY = (fullscreenImageRef.current.offsetHeight * (fullscreenZoom - 1)) / 2;
      
      setFullscreenPanX(Math.max(-maxPanX, Math.min(maxPanX, newPanX)));
      setFullscreenPanY(Math.max(-maxPanY, Math.min(maxPanY, newPanY)));
    }
  };

  const handleFullscreenMouseUp = () => {
    setIsFullscreenDragging(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="tactical-card"
      >
        <div className="tactical-card-header">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-foreground">Mapa de Trilhas Realizadas</h3>
              <p className="text-xs text-muted-foreground">
                Visualização das áreas percorridas durante a operação
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdate && (
              <Badge variant="outline" className="bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                <Calendar className="w-3 h-3 mr-1" />
                {lastUpdate}
              </Badge>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadMutation.isPending}
              size="sm"
              className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30"
            >
              <Upload className="w-4 h-4 mr-2" />
              {uploadMutation.isPending ? 'Enviando...' : 'Atualizar Mapa'}
            </Button>
          </div>
        </div>

        <div className="p-6">
          <div className="relative group">
            <div
              ref={imageRef}
              className="relative w-full overflow-hidden rounded-lg border border-border/50 shadow-lg bg-black/20"
              style={{
                height: '400px',
                cursor: zoom > 1 ? 'grab' : 'pointer',
              }}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <img
                src={mapaUrl}
                alt="Mapa de Trilhas"
                className="w-full h-full object-contain transition-transform"
                style={{
                  transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
                  cursor: zoom > 1 ? 'grab' : 'pointer',
                }}
                onClick={() => zoom === 1 && setShowFullscreen(true)}
                onError={(e) => {
                  // Fallback para imagem padrão se houver erro
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"%3E%3Crect fill="%231e293b" width="800" height="600"/%3E%3Ctext x="400" y="300" font-family="Arial" font-size="24" fill="%2364748b" text-anchor="middle"%3ENenhum mapa carregado%3C/text%3E%3Ctext x="400" y="340" font-family="Arial" font-size="16" fill="%2364748b" text-anchor="middle"%3EClique em "Atualizar Mapa" para fazer upload%3C/text%3E%3C/svg%3E';
                }}
              />
            </div>
            
            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 flex gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-2 border border-border/50">
              <Button
                size="sm"
                variant="outline"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-500/30"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <div className="flex items-center px-2 text-sm text-muted-foreground">
                {Math.round(zoom * 100)}%
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleZoomOut}
                disabled={zoom <= 1}
                className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-500/30"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              {zoom > 1 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleResetZoom}
                  className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-500/30"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>

          <div className="mt-4 p-4 rounded-lg bg-cyan-500/5 border border-cyan-500/20">
            <p className="text-sm text-muted-foreground">
              <strong className="text-cyan-400">Instruções:</strong> Use os botões de zoom para ampliar/reduzir o mapa. Quando ampliado, arraste para navegar. Clique em "Atualizar Mapa" para enviar uma nova imagem. Formatos: PNG, JPG, JPEG.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Modal Fullscreen */}
      {showFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onMouseDown={handleFullscreenMouseDown}
          onMouseMove={handleFullscreenMouseMove}
          onMouseUp={handleFullscreenMouseUp}
          onMouseLeave={handleFullscreenMouseUp}
          onClick={() => fullscreenZoom === 1 && setShowFullscreen(false)}
        >
          <div 
            className="relative w-full h-full flex items-center justify-center"
            ref={fullscreenImageRef}
            style={{
              cursor: fullscreenZoom > 1 ? 'grab' : 'pointer',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={mapaUrl}
              alt="Mapa de Trilhas - Tela Cheia"
              className="max-w-full max-h-full object-contain transition-transform"
              style={{
                transform: `scale(${fullscreenZoom}) translate(${fullscreenPanX}px, ${fullscreenPanY}px)`,
                cursor: fullscreenZoom > 1 ? 'grab' : 'pointer',
              }}
            />
            
            {/* Fullscreen Zoom Controls */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border border-border/50">
              <Button
                size="sm"
                variant="outline"
                onClick={handleFullscreenZoomIn}
                disabled={fullscreenZoom >= 4}
                className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-500/30"
              >
                <ZoomIn className="w-4 h-4" />
              </Button>
              <div className="flex items-center px-3 text-sm text-muted-foreground font-medium">
                {Math.round(fullscreenZoom * 100)}%
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleFullscreenZoomOut}
                disabled={fullscreenZoom <= 1}
                className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-500/30"
              >
                <ZoomOut className="w-4 h-4" />
              </Button>
              {fullscreenZoom > 1 && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleFullscreenResetZoom}
                  className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border-cyan-500/30"
                >
                  Reset
                </Button>
              )}
            </div>

            {/* Close Button */}
            <Button
              variant="outline"
              size="sm"
              className="absolute top-6 right-6 bg-background/90 backdrop-blur-sm"
              onClick={(e) => {
                e.stopPropagation();
                setShowFullscreen(false);
                setFullscreenZoom(1);
                setFullscreenPanX(0);
                setFullscreenPanY(0);
              }}
            >
              Fechar
            </Button>
          </div>
        </div>
      )}

      {/* Password Dialog */}
      {showPasswordDialog && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => {
            setShowPasswordDialog(false);
            setPassword('');
            setPendingFile(null);
          }}
        >
          <div
            className="bg-card border border-border rounded-lg p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-foreground">Senha Necessária</h3>
                <p className="text-xs text-muted-foreground">
                  Digite a senha para fazer upload do mapa
                </p>
              </div>
            </div>

            <Input
              type="password"
              placeholder="Digite a senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleUploadWithPassword();
                }
              }}
              className="mb-4"
              autoFocus
            />

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowPasswordDialog(false);
                  setPassword('');
                  setPendingFile(null);
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleUploadWithPassword}
                disabled={uploadMutation.isPending || !password}
                className="flex-1 bg-cyan-500 hover:bg-cyan-600"
              >
                {uploadMutation.isPending ? 'Enviando...' : 'Confirmar'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
