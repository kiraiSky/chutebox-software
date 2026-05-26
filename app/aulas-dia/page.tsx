"use client";

import { useState } from "react";
import Link from "next/link";
import { Send, Plus, Users, Clock, MapPin, CheckCircle2, AlertCircle, MessageCircle, ArrowRight } from "lucide-react";
import { Modalidade, OpcaoVotacao, SessaoVotacao } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { CriarVotacaoModal } from "@/components/CriarVotacaoModal";
import { AulaDetalheModal } from "@/components/AulaDetalheModal";

const modalidadeColor: Record<Modalidade, { bg: string; border: string; text: string; accent: string }> = {
  Boxe: { bg: "bg-red-50", border: "border-red-200", text: "text-red-700", accent: "bg-red-500" },
  Kickboxing: { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", accent: "bg-orange-500" },
  MMA: { bg: "bg-slate-100", border: "border-slate-300", text: "text-slate-700", accent: "bg-slate-700" },
  "Jiu-Jitsu": { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", accent: "bg-blue-500" },
  "Muay Thai": { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", accent: "bg-amber-500" },
};

export default function AulasDiaPage() {
  const { state } = useStore();
  const { sessoes, alunos } = state;
  const [criarAberto, setCriarAberto] = useState(false);
  const [detalhe, setDetalhe] = useState<{ opcao: OpcaoVotacao; sessao: SessaoVotacao } | null>(null);

  const sessaoHoje = sessoes.find((s) => s.data === "2026-05-24");

  const totalDestinatarios = sessaoHoje?.destinatariosIds.length ?? 0;
  const totalRespostas = sessaoHoje?.confirmacoes.length ?? 0;
  const taxaResposta = totalDestinatarios > 0 ? (totalRespostas / totalDestinatarios) * 100 : 0;

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Aulas do Dia"
        description="Gestão de votações WhatsApp e confirmações"
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/votacoes">
              <Button variant="secondary">
                <span className="hidden sm:inline">Histórico</span>
                <ArrowRight size={14} />
              </Button>
            </Link>
            <Button onClick={() => setCriarAberto(true)}>
              <Plus size={16} />
              <span className="hidden sm:inline">Nova votação</span>
              <span className="sm:hidden">Votação</span>
            </Button>
          </div>
        }
      />

      {!sessaoHoje ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center">
          <div className="w-14 h-14 rounded-full bg-accent-soft text-accent grid place-items-center mx-auto mb-4">
            <MessageCircle size={24} />
          </div>
          <h2 className="font-semibold text-lg mb-1">Sem votação criada para hoje</h2>
          <p className="text-sm text-muted mb-6 max-w-sm mx-auto">
            Cria uma votação para enviar os horários do dia aos alunos via WhatsApp e receber as confirmações automaticamente.
          </p>
          <Button onClick={() => setCriarAberto(true)}>
            <Plus size={16} />
            Criar votação para hoje
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 border border-emerald-200 rounded-xl p-5 mb-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white grid place-items-center">
                  <MessageCircle size={22} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-semibold">Votação enviada hoje</h2>
                    <Badge variant="green">{sessaoHoje.status}</Badge>
                  </div>
                  <p className="text-xs text-muted">
                    Disparada às {new Date(sessaoHoje.enviadoEm).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })} • {sessaoHoje.opcoes.length} aulas • {totalDestinatarios} destinatários
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <Stat label="Respostas" value={`${totalRespostas}/${totalDestinatarios}`} />
                <Stat label="Taxa" value={`${Math.round(taxaResposta)}%`} />
                <Button variant="secondary">
                  <Send size={14} />
                  Lembrar não-respondentes
                </Button>
              </div>
            </div>

            <div className="mt-4 h-1.5 bg-white/60 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${taxaResposta}%` }}
              />
            </div>
          </div>

          <h2 className="font-semibold text-sm uppercase text-muted mb-3 mt-8">Aulas de hoje</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {sessaoHoje.opcoes.map((opcao) => {
              const cor = modalidadeColor[opcao.modalidade];
              const confirmacoes = sessaoHoje.confirmacoes.filter((c) => c.opcaoId === opcao.id);
              const lotacao = (confirmacoes.length / opcao.capacidade) * 100;
              return (
                <button
                  key={opcao.id}
                  onClick={() => setDetalhe({ opcao, sessao: sessaoHoje })}
                  className={`text-left bg-card border ${cor.border} rounded-xl overflow-hidden hover:shadow-md hover:-translate-y-0.5 transition-all fade-in-up`}
                >
                  <div className={`${cor.bg} px-4 py-3 flex items-center justify-between`}>
                    <div>
                      <div className="text-xs uppercase font-medium opacity-70">{opcao.modalidade}</div>
                      <div className={`font-mono text-lg font-bold ${cor.text}`}>{opcao.hora}</div>
                    </div>
                    <div className={`w-9 h-9 rounded-full ${cor.accent} text-white grid place-items-center font-semibold text-sm`}>
                      {confirmacoes.length}
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    <div className="space-y-1 text-xs text-muted">
                      <div className="flex items-center gap-1.5">
                        <Users size={12} />
                        {opcao.treinador}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin size={12} />
                        {opcao.sala}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-muted">Lotação</span>
                        <span className="font-medium">
                          {confirmacoes.length}/{opcao.capacidade}
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${lotacao >= 100 ? "bg-red-500" : lotacao >= 80 ? "bg-amber-500" : "bg-emerald-500"} rounded-full transition-all duration-500`}
                          style={{ width: `${Math.min(lotacao, 100)}%` }}
                        />
                      </div>
                    </div>

                    {confirmacoes.length > 0 && (
                      <div className="flex -space-x-1.5 pt-1">
                        {confirmacoes.slice(0, 5).map((c) => {
                          const a = alunos.find((al) => al.id === c.alunoId);
                          if (!a) return null;
                          const iniciais = a.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
                          return (
                            <div
                              key={c.alunoId}
                              className="w-6 h-6 rounded-full bg-slate-200 border-2 border-card grid place-items-center text-[10px] font-semibold"
                              title={a.nome}
                            >
                              {iniciais}
                            </div>
                          );
                        })}
                        {confirmacoes.length > 5 && (
                          <div className="w-6 h-6 rounded-full bg-slate-100 border-2 border-card grid place-items-center text-[10px] font-medium text-muted">
                            +{confirmacoes.length - 5}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-8 bg-card border border-border rounded-xl p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Como o fluxo funciona
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
              <FlowStep n={1} title="Cria a votação" desc="Escolhes data, horários e destinatários" />
              <FlowStep n={2} title="App → n8n" desc="POST ao webhook com lista de aulas e contactos" />
              <FlowStep n={3} title="n8n → WhatsApp" desc="Envia a sondagem para cada aluno" />
              <FlowStep n={4} title="Confirmações automáticas" desc="Cada voto regista presença no card da aula" icon={AlertCircle} />
            </div>
          </div>
        </>
      )}

      <CriarVotacaoModal open={criarAberto} onClose={() => setCriarAberto(false)} />
      <AulaDetalheModal
        open={!!detalhe}
        onClose={() => setDetalhe(null)}
        opcao={detalhe?.opcao ?? null}
        sessao={detalhe?.sessao ?? null}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className="text-xl font-semibold text-emerald-700">{value}</div>
    </div>
  );
}

function FlowStep({ n, title, desc }: { n: number; title: string; desc: string; icon?: typeof AlertCircle }) {
  return (
    <div className="flex gap-3">
      <div className="w-7 h-7 rounded-full bg-accent text-white grid place-items-center text-xs font-bold shrink-0">{n}</div>
      <div>
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs text-muted mt-0.5">{desc}</div>
      </div>
    </div>
  );
}
