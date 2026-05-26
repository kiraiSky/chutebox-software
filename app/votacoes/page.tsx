"use client";

import Link from "next/link";
import { ArrowLeft, Users, MessageCircle, CheckCircle2, TrendingUp } from "lucide-react";
import { Modalidade } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";

const modalidadeColor: Record<Modalidade, string> = {
  Boxe: "bg-red-500",
  Kickboxing: "bg-orange-500",
  MMA: "bg-slate-700",
  "Jiu-Jitsu": "bg-blue-500",
  "Muay Thai": "bg-amber-500",
};

const statusVariant = {
  rascunho: "slate",
  enviada: "blue",
  encerrada: "green",
} as const;

export default function VotacoesPage() {
  const { state } = useStore();
  const ordenadas = [...state.sessoes].sort((a, b) => b.data.localeCompare(a.data));

  const totalSessoes = ordenadas.length;
  const taxaMedia =
    ordenadas.reduce((s, sess) => s + sess.confirmacoes.length / Math.max(sess.destinatariosIds.length, 1), 0) / Math.max(totalSessoes, 1);
  const totalConfirmacoes = ordenadas.reduce((s, sess) => s + sess.confirmacoes.length, 0);

  return (
    <div className="max-w-7xl mx-auto">
      <Link
        href="/aulas-dia"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-4 transition-colors"
      >
        <ArrowLeft size={14} />
        Voltar a aulas do dia
      </Link>

      <PageHeader title="Histórico de Votações" description="Todas as sessões enviadas via WhatsApp" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Kpi icon={MessageCircle} label="Sessões enviadas" value={totalSessoes} color="text-blue-600 bg-blue-50" />
        <Kpi icon={TrendingUp} label="Taxa de resposta média" value={`${Math.round(taxaMedia * 100)}%`} color="text-emerald-600 bg-emerald-50" />
        <Kpi icon={Users} label="Total de confirmações" value={totalConfirmacoes} color="text-amber-600 bg-amber-50" />
      </div>

      <div className="space-y-4">
        {ordenadas.map((sess) => {
          const taxa = (sess.confirmacoes.length / Math.max(sess.destinatariosIds.length, 1)) * 100;
          const presentes = sess.confirmacoes.filter((c) => c.presente === true).length;
          const faltas = sess.confirmacoes.filter((c) => c.presente === false).length;
          const data = new Date(sess.data);
          return (
            <div key={sess.id} className="bg-card border border-border rounded-xl p-5 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-slate-100 grid place-items-center text-center">
                    <div>
                      <div className="text-[10px] uppercase text-muted font-medium leading-none">
                        {data.toLocaleDateString("pt-PT", { month: "short" })}
                      </div>
                      <div className="text-xl font-bold leading-tight">{data.getDate()}</div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">
                        {data.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })}
                      </h3>
                      <Badge variant={statusVariant[sess.status]}>{sess.status}</Badge>
                    </div>
                    <p className="text-xs text-muted">
                      Enviada às {new Date(sess.enviadoEm).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })} • {sess.opcoes.length} aulas
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 text-center">
                  <MiniStat label="Enviados" value={sess.destinatariosIds.length} />
                  <MiniStat label="Respostas" value={sess.confirmacoes.length} />
                  {sess.status === "encerrada" ? (
                    <>
                      <MiniStat label="Presentes" value={presentes} color="text-emerald-600" />
                      <MiniStat label="Faltas" value={faltas} color="text-red-600" />
                    </>
                  ) : (
                    <>
                      <MiniStat label="Taxa" value={`${Math.round(taxa)}%`} color="text-blue-600" />
                      <MiniStat label="Sem resposta" value={sess.destinatariosIds.length - sess.confirmacoes.length} color="text-muted" />
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-4 border-t border-border">
                {sess.opcoes.map((op) => {
                  const confs = sess.confirmacoes.filter((c) => c.opcaoId === op.id);
                  const lot = (confs.length / op.capacidade) * 100;
                  return (
                    <div key={op.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                      <div className={`w-1 self-stretch rounded ${modalidadeColor[op.modalidade]}`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate">
                          {op.hora} {op.modalidade}
                        </div>
                        <div className="text-[10px] text-muted">
                          {confs.length}/{op.capacidade} ({Math.round(lot)}%)
                        </div>
                      </div>
                      {sess.status === "encerrada" && confs.length > 0 && (
                        <CheckCircle2 size={14} className="text-emerald-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, color }: { icon: typeof Users; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-lg grid place-items-center ${color}`}>
        <Icon size={20} />
      </div>
      <div>
        <div className="text-xs text-muted">{label}</div>
        <div className="text-2xl font-semibold">{value}</div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, color = "text-foreground" }: { label: string; value: string | number; color?: string }) {
  return (
    <div>
      <div className={`text-lg font-semibold ${color}`}>{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}
