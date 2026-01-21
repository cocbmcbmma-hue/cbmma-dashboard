import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { storagePut, storageGet } from "./storage";
import { nanoid } from "nanoid";
import { readFileSync } from 'fs';
import { join } from 'path';
import { getDb } from "./db";
import { mapa, equipamentos } from "../drizzle/schema";
import { desc } from "drizzle-orm";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  sync: router({
    syncGoogleSheets: publicProcedure
      .mutation(async () => {
        const { exec } = await import('child_process');
        const { promisify } = await import('util');
        const execAsync = promisify(exec);
        
        try {
          // Executar script de sincronização
          const { stdout, stderr } = await execAsync(
            'node sync-google-sheets.mjs',
            { cwd: process.cwd() }
          );
          
          console.log('[Sync] Sincronização concluída:', stdout);
          
          if (stderr) {
            console.warn('[Sync] Avisos:', stderr);
          }
          
          // Ler data.json para pegar equipamentos sincronizados
          const dataPath = join(process.cwd(), 'client', 'public', 'data.json');
          const data = JSON.parse(readFileSync(dataPath, 'utf-8'));
          
          // Salvar equipamentos no banco de dados
          const db = await getDb();
          const equipamentosData = data.recursos?.equipamentos || [];
          if (db && equipamentosData.length > 0) {
            // Limpar tabela de equipamentos
            await db.delete(equipamentos);
            
            // Inserir equipamentos atualizados
            for (const equip of equipamentosData) {
              await db.insert(equipamentos).values({
                nome: equip.nome,
                total: equip.total,
                emUso: equip.empregado,
                disponivel: equip.disponivel,
                indisponivel: equip.indisponivel,
              });
            }
            
            console.log(`[Sync] ${equipamentosData.length} equipamentos salvos no banco`);
          }
          
          return {
            success: true,
            message: 'Dados sincronizados com sucesso',
            timestamp: new Date().toISOString(),
          };
        } catch (error) {
          console.error('[Sync] Erro na sincronização:', error);
          throw new Error('Falha ao sincronizar dados da planilha');
        }
      }),
  }),

  getData: publicProcedure.query(({ ctx }) => {
    try {
      const dataPath = join(process.cwd(), 'client', 'public', 'data.json');
      const data = readFileSync(dataPath, 'utf-8');
      
      // Forçar headers no-cache na resposta
      ctx.res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      ctx.res.setHeader('Pragma', 'no-cache');
      ctx.res.setHeader('Expires', '0');
      
      return JSON.parse(data);
    } catch (error) {
      console.error('[getData] Erro ao ler data.json:', error);
      throw new Error('Falha ao carregar dados da operação');
    }
  }),

  mapa: router({
    uploadImage: publicProcedure
      .input(z.object({
        base64: z.string(),
        mimeType: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Validar senha (usar variável de ambiente)
        const UPLOAD_PASSWORD = process.env.MAPA_UPLOAD_PASSWORD || 'operacao2026';
        
        if (input.password !== UPLOAD_PASSWORD) {
          throw new Error('Senha incorreta');
        }
        
        // Converter base64 para buffer
        const base64Data = input.base64.replace(/^data:image\/\w+;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Gerar nome único para o arquivo
        const fileKey = `mapas/mapa-trilhas-${Date.now()}-${nanoid(6)}.${input.mimeType.split('/')[1]}`;
        
        // Upload para S3
        const result = await storagePut(fileKey, buffer, input.mimeType);
        
        // Salvar no banco de dados
        const db = await getDb();
        if (db) {
          await db.insert(mapa).values({
            url: result.url,
            uploadedBy: 'admin',
          });
        }
        
        return {
          url: result.url,
          key: fileKey,
        };
      }),
    
    getCurrentMap: publicProcedure
      .query(async () => {
        // Buscar último mapa do banco de dados
        const db = await getDb();
        if (!db) {
          return { url: null };
        }
        
        const result = await db.select().from(mapa).orderBy(desc(mapa.createdAt)).limit(1);
        
        return {
          url: result.length > 0 ? result[0].url : null,
        };
      }),
  }),
  
  equipamentos: router({
    getAll: publicProcedure
      .query(async () => {
        const db = await getDb();
        if (!db) {
          return [];
        }
        
        return await db.select().from(equipamentos);
      }),
  }),
});

export type AppRouter = typeof appRouter;
