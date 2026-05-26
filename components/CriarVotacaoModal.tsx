"use client";

import { useState } from "react";
import { Plus, Trash2, Send, MessageCircle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { Field, Input, Select } from "./Field";
import { Modalidade } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { useToast } from "./Toast";

type Slot = { id: string; modalidade: Modalidade; hora: string; treinador: string; sala: string; capacidade: number };
type Filtro = "todos" | "ativos" | "modalidade";

export function CriarVotacaoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const { alunos, aulas } = state;
  const [step, setStep] = useState(1);
  const [data, setData] = useState("2026-05-24");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("ativos");
  const [filtroMod, setFiltroMod] = useState<Modalidade>("Boxe");

  const reset = () => {
    setStep(1);
    setSlots([]);
    onClose();
  };

  const disparar = () => {
    dispatch({
      type: "addSessao",
      payload: {
        data,
        enviadoEm: new Date().toISOString(),
        status: "enviada",
        opcoes: slots.map((s) => ({
          id: `o${s.id}`,
          modalidade: s.modalidade,
          hora: s.hora,
          treinador: s.treinador,
          sala: s.sala,
          capacidade: s.capacidade,
        })),
        destinatariosIds: destinatarios.map((a) => a.id),
        confirmacoes: [],
      },
    });
    toast(`Votação enviada para ${destinatarios.length} alunos`, "success");
    reset();
  };

  const adicionarDoHorario = (auId: string) => {
    const a = aulas.find((x) => x.id === auId);
    if (!a || slots.find((s) => s.id === auId)) return;
    setSlots([...slots, { id: auId, modalidade: a.modalidade, hora: a.horaInicio, treinador: a.treinador, sala: a.sala, capacidade: a.capacidade }]);
  };

  const adicionarAdHoc = () => {
    setSlots([
      ...slots,
      { id: `adhoc-${Date.now()}`, modalidade: "Boxe", hora: "19:00", treinador: "", sala: "Sala 1", capacidade: 15 },
    ]);
  };

  const removerSlot = (id: string) => setSlots(slots.filter((s) => s.id !== id));

  const destinatarios = alunos.filter((a) => {
    if (filtro === "todos") return true;
    if (filtro === "ativos") return a.status === "ativo";
    return a.status === "ativo" && a.modalidade === filtroMod;
  });

  const preview = `🥊 *Chutebox Algarve*\n\nOlá! Aulas disponíveis para *${new Date(data).toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })}*:\n\n${slots
    .map((s, i) => `${i + 1}. ${s.hora} — ${s.modalidade} (${s.treinador || "—"})`)
    .join("\n")}\n\nResponde com o número da aula que vais 💪`;

  return (
    <Modal
      open={open}
      onClose={reset}
      title="Criar votação de aulas"
      description={`Passo ${step} de 3 — ${step === 1 ? "Horários" : step === 2 ? "Destinatários" : "Preview & Envio"}`}
      size="xl"
      footer={
        <>
          {step > 1 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Voltar
            </Button>
          )}
          <Button variant="secondary" onClick={reset}>
            Cancelar
          </Button>
          {step < 3 ? (
            <Button onClick={() => setStep(step + 1)} disabled={step === 1 && slots.length === 0}>
              Continuar
            </Button>
          ) : (
            <Button onClick={disparar}>
              <Send size={14} />
              Disparar votação
            </Button>
          )}
        </>
      }
    >
      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex-1">
            <div className={`h-1.5 rounded-full transition-colors ${s <= step ? "bg-accent" : "bg-slate-200"}`} />
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-5 fade-in-up">
          <Field label="Data da votação">
            <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </Field>

          <div>
            <div className="text-xs font-medium text-slate-700 mb-2">Horários do dia ({slots.length} adicionados)</div>
            {slots.length === 0 ? (
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center text-sm text-muted">
                Sem horários ainda. Adiciona do horário fixo abaixo ou cria ad-hoc.
              </div>
            ) : (
              <ul className="space-y-2">
                {slots.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 p-3 bg-slate-50 border border-border rounded-lg">
                    <div className="font-mono text-sm font-semibold w-14">{s.hora}</div>
                    <div className="flex-1 grid grid-cols-3 gap-2">
                      <input
                        value={s.modalidade}
                        readOnly
                        className="text-sm px-2 py-1 border border-border rounded bg-white"
                      />
                      <input
                        value={s.treinador}
                        onChange={(e) => setSlots(slots.map((x) => (x.id === s.id ? { ...x, treinador: e.target.value } : x)))}
                        placeholder="Treinador"
                        className="text-sm px-2 py-1 border border-border rounded bg-white"
                      />
                      <input
                        value={s.sala}
                        onChange={(e) => setSlots(slots.map((x) => (x.id === s.id ? { ...x, sala: e.target.value } : x)))}
                        className="text-sm px-2 py-1 border border-border rounded bg-white"
                      />
                    </div>
                    <button onClick={() => removerSlot(s.id)} className="p-1.5 text-muted hover:text-red-600 hover:bg-red-50 rounded">
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-medium text-slate-700 mb-2">Adicionar do horário fixo</div>
              <Select onChange={(e) => { if (e.target.value) { adicionarDoHorario(e.target.value); e.target.value = ""; } }}>
                <option value="">Escolher aula…</option>
                {aulas
                  .filter((a) => !slots.find((s) => s.id === a.id))
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.horaInicio} — {a.modalidade} ({a.treinador})
                    </option>
                  ))}
              </Select>
            </div>
            <div className="flex items-end">
              <Button variant="secondary" onClick={adicionarAdHoc} className="w-full">
                <Plus size={14} />
                Slot ad-hoc
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5 fade-in-up">
          <Field label="Quem recebe a votação?">
            <div className="space-y-2">
              {[
                { id: "ativos", label: "Todos os alunos ativos" },
                { id: "todos", label: "Todos os alunos (incluindo trial e inativos)" },
                { id: "modalidade", label: "Apenas alunos de uma modalidade específica" },
              ].map((opt) => (
                <label
                  key={opt.id}
                  className="flex items-center gap-3 p-3 border border-border rounded-lg cursor-pointer hover:border-accent hover:bg-accent-soft/30 transition-colors"
                >
                  <input
                    type="radio"
                    name="filtro"
                    checked={filtro === opt.id}
                    onChange={() => setFiltro(opt.id as Filtro)}
                    className="accent-red-600"
                  />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </Field>

          {filtro === "modalidade" && (
            <Field label="Modalidade">
              <Select value={filtroMod} onChange={(e) => setFiltroMod(e.target.value as Modalidade)}>
                <option>Boxe</option>
                <option>Kickboxing</option>
                <option>MMA</option>
                <option>Jiu-Jitsu</option>
                <option>Muay Thai</option>
              </Select>
            </Field>
          )}

          <div className="bg-slate-50 border border-border rounded-lg p-4">
            <div className="text-sm font-medium mb-2">
              {destinatarios.length} destinatário{destinatarios.length !== 1 ? "s" : ""} selecionado{destinatarios.length !== 1 ? "s" : ""}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {destinatarios.slice(0, 12).map((a) => (
                <span key={a.id} className="text-xs px-2 py-1 bg-white border border-border rounded">
                  {a.nome}
                </span>
              ))}
              {destinatarios.length > 12 && (
                <span className="text-xs px-2 py-1 text-muted">+{destinatarios.length - 12} mais…</span>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5 fade-in-up">
          <div className="grid grid-cols-3 gap-3">
            <SummaryCard label="Data" value={new Date(data).toLocaleDateString("pt-PT")} />
            <SummaryCard label="Aulas" value={slots.length} />
            <SummaryCard label="Destinatários" value={destinatarios.length} />
          </div>

          <div>
            <div className="text-xs font-medium text-slate-700 mb-2 flex items-center gap-1.5">
              <MessageCircle size={13} className="text-emerald-600" />
              Pré-visualização WhatsApp
            </div>
            <div className="bg-[#e7ffdb] border border-emerald-200 rounded-lg p-4 max-w-md">
              <pre className="text-sm whitespace-pre-wrap font-sans text-slate-800">{preview}</pre>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
            <strong>Como funciona:</strong> Ao disparar, a app envia o payload ao webhook do n8n. O n8n envia a votação para cada destinatário. Quando alunos votam, o n8n faz POST de volta e a app marca como confirmado automaticamente.
          </div>
        </div>
      )}
    </Modal>
  );
}

function SummaryCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-card border border-border rounded-lg p-3 text-center">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-lg font-semibold mt-0.5">{value}</div>
    </div>
  );
}
