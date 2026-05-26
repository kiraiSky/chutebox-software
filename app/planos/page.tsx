"use client";

import { Plus, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

const periodicidadeLabel = {
  mensal: "/ mês",
  trimestral: "/ trimestre",
  anual: "/ ano",
  pack: "pack",
};

export default function PlanosPage() {
  const { state } = useStore();
  const { planos, alunos } = state;

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Planos & Inscrições"
        description="Tipos de mensalidade e packs disponíveis"
        actions={
          <Button>
            <Plus size={16} />
            Novo Plano
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {planos.map((p) => {
          const inscritos = alunos.filter((a) => a.planoId === p.id && a.status === "ativo").length;
          return (
            <div
              key={p.id}
              className="bg-card rounded-xl border border-border p-5 sm:p-6 hover:shadow-sm transition-shadow flex flex-col"
            >
              <div className="flex items-start justify-between mb-2 gap-2">
                <h3 className="font-semibold">{p.nome}</h3>
                {p.ativo ? <Badge variant="green">Ativo</Badge> : <Badge variant="slate">Inativo</Badge>}
              </div>
              <p className="text-sm text-muted mb-4">{p.descricao}</p>

              <div className="mb-4">
                <span className="text-3xl font-semibold">€{p.preco}</span>
                <span className="text-sm text-muted ml-1">{periodicidadeLabel[p.periodicidade]}</span>
              </div>

              <div className="text-xs text-muted mb-4 space-y-1">
                <div className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-600 shrink-0" />
                  <span className="truncate">{p.modalidades === "todas" ? "Todas as modalidades" : p.modalidades.join(", ")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check size={14} className="text-emerald-600 shrink-0" />
                  {inscritos} aluno{inscritos !== 1 ? "s" : ""} inscrito{inscritos !== 1 ? "s" : ""}
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-border flex gap-2">
                <button className="flex-1 text-sm px-3 py-2 border border-border rounded-lg hover:bg-slate-50 transition-colors">
                  Editar
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
