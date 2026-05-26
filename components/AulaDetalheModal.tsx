"use client";

import { useState } from "react";
import { Check, X, UserPlus, Send, Clock, MapPin, User } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { OpcaoVotacao, SessaoVotacao } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { useToast } from "./Toast";

export function AulaDetalheModal({
  open,
  onClose,
  opcao,
  sessao,
}: {
  open: boolean;
  onClose: () => void;
  opcao: OpcaoVotacao | null;
  sessao: SessaoVotacao | null;
}) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const { alunos } = state;
  const [tab, setTab] = useState<"confirmados" | "outros">("confirmados");

  if (!opcao || !sessao) return null;

  const marcar = (alunoId: string, presente: boolean) => {
    dispatch({ type: "marcarPresenca", payload: { sessaoId: sessao.id, alunoId, presente } });
    toast(presente ? "Presença marcada" : "Falta marcada", presente ? "success" : "info");
  };

  const confirmacoes = sessao.confirmacoes.filter((c) => c.opcaoId === opcao.id);
  const confirmadosIds = new Set(confirmacoes.map((c) => c.alunoId));

  const destinatariosOutros = alunos.filter(
    (a) => sessao.destinatariosIds.includes(a.id) && !sessao.confirmacoes.find((c) => c.alunoId === a.id),
  );

  const lotacao = (confirmacoes.length / opcao.capacidade) * 100;
  const corLotacao = lotacao >= 100 ? "bg-red-500" : lotacao >= 80 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`${opcao.modalidade} — ${opcao.hora}`}
      description={new Date(sessao.data).toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Fechar
          </Button>
          <Button>
            <UserPlus size={14} />
            Adicionar manual
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <InfoItem icon={Clock} label="Horário" value={opcao.hora} />
          <InfoItem icon={MapPin} label="Sala" value={opcao.sala} />
          <InfoItem icon={User} label="Treinador" value={opcao.treinador} />
        </div>

        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-sm font-medium">
              Lotação <span className="text-muted font-normal">({confirmacoes.length}/{opcao.capacidade})</span>
            </div>
            <span className="text-sm font-semibold">{Math.round(lotacao)}%</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${corLotacao} rounded-full transition-all duration-500`} style={{ width: `${Math.min(lotacao, 100)}%` }} />
          </div>
          {lotacao >= 100 && (
            <p className="text-xs text-red-600 mt-2">⚠ Aula no limite — considera abrir um segundo horário</p>
          )}
        </div>

        <div className="flex border-b border-border">
          <button
            onClick={() => setTab("confirmados")}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === "confirmados" ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            Confirmados ({confirmacoes.length})
          </button>
          <button
            onClick={() => setTab("outros")}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === "outros" ? "border-accent text-accent" : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            Sem resposta ({destinatariosOutros.length})
          </button>
        </div>

        {tab === "confirmados" ? (
          confirmacoes.length === 0 ? (
            <div className="text-center text-sm text-muted py-8">Ninguém confirmado ainda</div>
          ) : (
            <ul className="space-y-1.5">
              {confirmacoes.map((c) => {
                const a = alunos.find((al) => al.id === c.alunoId);
                if (!a) return null;
                const iniciais = a.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
                return (
                  <li key={c.alunoId} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center text-xs font-semibold">
                      {iniciais}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{a.nome}</div>
                      <div className="text-xs text-muted">
                        Votou às {new Date(c.dataVoto).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                    {c.presente !== undefined ? (
                      c.presente ? (
                        <Badge variant="green">Presente</Badge>
                      ) : (
                        <Badge variant="red">Faltou</Badge>
                      )
                    ) : (
                      <div className="flex gap-1">
                        <button onClick={() => marcar(c.alunoId, true)} className="p-1.5 rounded text-muted hover:text-emerald-600 hover:bg-emerald-50" title="Marcar presença">
                          <Check size={14} />
                        </button>
                        <button onClick={() => marcar(c.alunoId, false)} className="p-1.5 rounded text-muted hover:text-red-600 hover:bg-red-50" title="Marcar falta">
                          <X size={14} />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )
        ) : destinatariosOutros.length === 0 ? (
          <div className="text-center text-sm text-muted py-8">Toda a gente já respondeu 🎉</div>
        ) : (
          <ul className="space-y-1.5">
            {destinatariosOutros.map((a) => {
              const iniciais = a.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
              return (
                <li key={a.id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-slate-200 grid place-items-center text-xs font-semibold">
                    {iniciais}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{a.nome}</div>
                    <div className="text-xs text-muted">{a.telefone}</div>
                  </div>
                  <button className="inline-flex items-center gap-1 text-xs px-2 py-1 text-accent hover:bg-accent-soft rounded transition-colors">
                    <Send size={12} />
                    Lembrar
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="bg-slate-50 border border-border rounded-lg p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
        <Icon size={12} />
        {label}
      </div>
      <div className="text-sm font-semibold">{value}</div>
    </div>
  );
}
