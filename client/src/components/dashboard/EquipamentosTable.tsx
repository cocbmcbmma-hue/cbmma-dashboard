import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package } from "lucide-react";

export function EquipamentosTable() {
  const { data: equipamentos = [], isLoading } = trpc.equipamentos.getAll.useQuery();

  if (isLoading) {
    return (
      <Card className="border-0 bg-gradient-to-br from-slate-900 to-slate-800">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Package className="w-5 h-5" />
            Equipamentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            Carregando equipamentos...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (equipamentos.length === 0) {
    return (
      <Card className="border-0 bg-gradient-to-br from-slate-900 to-slate-800">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Package className="w-5 h-5" />
            Equipamentos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            Nenhum equipamento cadastrado
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 bg-gradient-to-br from-slate-900 to-slate-800">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Package className="w-5 h-5" />
          Equipamentos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-700 hover:bg-slate-800/50">
                <TableHead className="text-slate-300">Equipamento</TableHead>
                <TableHead className="text-right text-slate-300">Total</TableHead>
                <TableHead className="text-right text-slate-300">Em Uso</TableHead>
                <TableHead className="text-right text-slate-300">Disponível</TableHead>
                <TableHead className="text-right text-slate-300">Indisponível</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {equipamentos.map((equipamento) => (
                <TableRow key={equipamento.id} className="border-slate-700 hover:bg-slate-800/50">
                  <TableCell className="font-medium text-slate-200">
                    {equipamento.nome}
                  </TableCell>
                  <TableCell className="text-right text-slate-300">
                    <span className="inline-flex items-center justify-center min-w-8 px-2 py-1 bg-slate-700 rounded text-sm font-semibold">
                      {equipamento.total}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center justify-center min-w-8 px-2 py-1 bg-orange-500/20 text-orange-400 rounded text-sm font-semibold">
                      {equipamento.emUso}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center justify-center min-w-8 px-2 py-1 bg-green-500/20 text-green-400 rounded text-sm font-semibold">
                      {equipamento.disponivel}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center justify-center min-w-8 px-2 py-1 bg-red-500/20 text-red-400 rounded text-sm font-semibold">
                      {equipamento.indisponivel}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
