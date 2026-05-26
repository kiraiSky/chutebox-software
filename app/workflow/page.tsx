"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, Clock, UserX, Cake, RefreshCcw, Send, Check, ChevronRight } from "lucide-react";
import { Aluno, Pagamento } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { FollowUpModal } from "@/components/FollowUpModal";

const HOJE = new Date("2026-05-24");
const DIA = 1000 * 60 * 60 * 24;

function diasEntre(a: Date, b: Date) {
  return Math.floor((b.getTime() - a.getTime()) / DIA);
}

type CardItem = {
  aluno: Aluno;
  detalhe: string;
  badge?: { text: string; variant: "red" | "amber" | "blue" | "green" | "slate" };
  pagamento?: Pagamento;
};

type Coluna = {
  id: string;
  titulo: string;
  descricao: string;
  icon: typeof AlertCircle;
  cor: string;
  bg: string;
  border: string;
  template: string;
  items: CardItem[];
};

function getColunas(alunos: Aluno[], pagamentos: Pagamento[]): Coluna[] {
  const pagamentosAtrasados = pagamentos.filter((p) => p.status === "atrasado");
  const pagamentosProximos = pagamentos.filter(
    (p) => p.status === "pendente" && diasEntre(HOJE, new Date(p.dataVencimento)) <= 7 && diasEntre(HOJE, new Date(p.dataVencimento)) >= 0,
  );

  return [
    {
      id: "pagamento-atrasado",
      titulo: "Pagamento em Atraso",
      descricao: "Mensalidades vencidas, contactar urgentemente",
      icon: AlertCircle,
      cor: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      template: "Pagamento em atraso",
      items: pagamentosAtrasados
        .map((p) => {
          const aluno = alunos.find((a) => a.id === p.alunoId);
          if (!aluno) return null;
          const dias = diasEntre(new Date(p.dataVencimento), HOJE);
          return {
            aluno,
            pagamento: p,
            detalhe: `Vencido há ${dias} dias`,
            badge: { text: `€${p.valor}`, variant: "red" as const },
          };
        })
        .filter(Boolean) as CardItem[],
    },
    {
      id: "trial-expira",
      titulo: "Trial a Expirar",
      descricao: "Alunos em trial — converter para plano regular",
      icon: Clock,
      cor: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      template: "Conversão de trial",
      items: alunos
        .filter((a) => a.status === "trial")
        .map((aluno) => {
          const dias = diasEntre(new Date(aluno.dataInscricao), HOJE);
          return {
            aluno,
            detalhe: `Trial iniciado há ${dias} dias`,
            badge: { text: "Trial", variant: "blue" as const },
          };
        }),
    },
    {
      id: "inativos",
      titulo: "Alunos Inativos",
      descricao: "Sem atividade recente — campanha de retorno",
      icon: UserX,
      cor: "text-slate-600",
      bg: "bg-slate-100",
      border: "border-slate-200",
      template: "Retorno após ausência",
      items: alunos
        .filter((a) => a.status === "inativo")
        .map((aluno) => ({
          aluno,
          detalhe: aluno.notas ?? "Sem atividade recente",
          badge: { text: "Inativo", variant: "slate" as const },
        })),
    },
    {
      id: "pagamento-proximo",
      titulo: "Pagamento Próximo",
      descricao: "Vence nos próximos 7 dias",
      icon: RefreshCcw,
      cor: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-200",
      template: "Lembrete de renovação",
      items: pagamentosProximos
        .map((p) => {
          const aluno = alunos.find((a) => a.id === p.alunoId);
          if (!aluno) return null;
          const dias = diasEntre(HOJE, new Date(p.dataVencimento));
          return {
            aluno,
            pagamento: p,
            detalhe: dias === 0 ? "Vence hoje" : `Vence em ${dias} dias`,
            badge: { text: `€${p.valor}`, variant: "amber" as const },
          };
        })
        .filter(Boolean) as CardItem[],
    },
    {
      id: "aniversarios",
      titulo: "Aniversários",
      descricao: "Esta semana — mensagem personalizada",
      icon: Cake,
      cor: "text-pink-600",
      bg: "bg-pink-50",
      border: "border-pink-200",
      template: "Parabéns",
      items: alunos
        .filter((a) => {
          const d = new Date(a.dataNascimento);
          const este = new Date(HOJE.getFullYear(), d.getMonth(), d.getDate());
          const dias = diasEntre(HOJE, este);
          return dias >= 0 && dias <= 7;
        })
        .map((aluno) => {
          const d = new Date(aluno.dataNascimento);
          return {
            aluno,
            detalhe: `Faz anos a ${d.getDate()}/${d.getMonth() + 1}`,
            badge: { text: "🎂", variant: "blue" as const },
          };
        }),
    },
  ];
}

export default function WorkflowPage() {
  const { state } = useStore();
  const colunas = getColunas(state.alunos, state.pagamentos);
  const total = colunas.reduce((s, c) => s + c.items.length, 0);
  const [followUp, setFollowUp] = useState<{ aluno: Aluno; template: string } | null>(null);
  const planos = state.planos;

  return (
    <div className="max-w-[1600px] mx-auto">
      <PageHeader
        title="Workflow"
        description={`${total} alunos precisam de atenção`}
        actions={
          <Button>
            <Send size={16} />
            Disparar todos os follow-ups
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
        {colunas.map((col) => {
          const Icon = col.icon;
          return (
            <div key={col.id} className="flex flex-col">
              <div className={`rounded-t-xl border ${col.border} ${col.bg} p-4`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Icon size={16} className={col.cor} />
                    <h2 className="font-semibold text-sm">{col.titulo}</h2>
                  </div>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-white ${col.cor}`}>
                    {col.items.length}
                  </span>
                </div>
                <p className="text-xs text-muted">{col.descricao}</p>
              </div>

              <div className={`flex-1 border-x border-b ${col.border} rounded-b-xl bg-slate-50/50 p-2 space-y-2 min-h-[200px]`}>
                {col.items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Check size={20} className="text-emerald-500 mb-1" />
                    <p className="text-xs text-muted">Tudo em dia</p>
                  </div>
                ) : (
                  col.items.map((item, i) => {
                    const plano = planos.find((p) => p.id === item.aluno.planoId);
                    const iniciais = item.aluno.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
                    return (
                      <div
                        key={`${item.aluno.id}-${i}`}
                        className="bg-card border border-border rounded-lg p-3 hover:shadow-sm hover:border-slate-300 transition-all"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-200 grid place-items-center text-xs font-semibold shrink-0">
                            {iniciais}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-medium text-sm leading-tight truncate">{item.aluno.nome}</div>
                              {item.badge && <Badge variant={item.badge.variant}>{item.badge.text}</Badge>}
                            </div>
                            <div className="text-xs text-muted mt-0.5 truncate">{item.aluno.modalidade}</div>
                            <div className="text-xs text-slate-600 mt-2">{item.detalhe}</div>
                            {plano && (
                              <div className="text-xs text-muted mt-1 truncate">{plano.nome}</div>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-border flex gap-1">
                          <button
                            onClick={() => setFollowUp({ aluno: item.aluno, template: col.template })}
                            className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1.5 text-xs font-medium text-accent hover:bg-accent-soft rounded transition-colors"
                            title={`Disparar template: ${col.template}`}
                          >
                            <Send size={12} />
                            Follow-up
                          </button>
                          <Link
                            href={`/alunos/${item.aluno.id}`}
                            className="p-1.5 text-muted hover:text-foreground hover:bg-slate-100 rounded transition-colors"
                            title="Ver ficha"
                          >
                            <ChevronRight size={14} />
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 bg-card border border-border rounded-xl p-5">
        <h3 className="font-semibold mb-3 flex items-center gap-2">
          <Send size={16} className="text-accent" />
          Como funciona o workflow
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-muted">
          <div>
            <div className="font-medium text-foreground mb-1">1. Deteção automática</div>
            Cada coluna mostra alunos detetados por regras (atraso, trial, inatividade…).
          </div>
          <div>
            <div className="font-medium text-foreground mb-1">2. Dispara o follow-up</div>
            Clica em "Follow-up" para enviar o template correspondente via webhook n8n.
          </div>
          <div>
            <div className="font-medium text-foreground mb-1">3. Acompanha o estado</div>
            Após resolução (pago, convertido, contactado) o aluno sai da coluna.
          </div>
        </div>
      </div>

      <FollowUpModal
        open={!!followUp}
        onClose={() => setFollowUp(null)}
        aluno={followUp?.aluno ?? null}
        templateInicial={followUp?.template}
      />
    </div>
  );
}
