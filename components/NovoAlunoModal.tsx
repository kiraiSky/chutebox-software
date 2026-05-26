"use client";

import { useState } from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { Field, Input, Select, Textarea } from "./Field";
import { useStore } from "@/lib/store";
import { useToast } from "./Toast";
import { Modalidade, StatusAluno } from "@/lib/mock-data";

const empty = {
  nome: "",
  email: "",
  telefone: "",
  dataNascimento: "",
  notas: "",
  modalidade: "" as Modalidade | "",
  graduacao: "Iniciante",
  planoId: "",
  status: "ativo" as StatusAluno,
  dataInscricao: new Date().toISOString().slice(0, 10),
};

export function NovoAlunoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(empty);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => setForm((f) => ({ ...f, [k]: v }));

  const reset = () => {
    setStep(1);
    setForm(empty);
    onClose();
  };

  const podeAvancar = step === 1 && form.nome.trim() && form.email.trim() && form.telefone.trim();
  const podeCriar = form.modalidade && form.planoId;

  const criar = () => {
    if (!form.modalidade || !form.planoId) return;
    dispatch({
      type: "addAluno",
      payload: {
        nome: form.nome,
        email: form.email,
        telefone: form.telefone,
        dataNascimento: form.dataNascimento,
        modalidade: form.modalidade as Modalidade,
        graduacao: form.graduacao,
        planoId: form.planoId,
        status: form.status,
        dataInscricao: form.dataInscricao,
        notas: form.notas || undefined,
      },
    });
    toast(`Aluno ${form.nome} criado com sucesso`, "success");
    reset();
  };

  return (
    <Modal
      open={open}
      onClose={reset}
      title="Novo Aluno"
      description={`Passo ${step} de 2 — ${step === 1 ? "Dados pessoais" : "Inscrição"}`}
      size="lg"
      footer={
        <>
          {step === 2 && (
            <Button variant="secondary" onClick={() => setStep(1)}>
              Voltar
            </Button>
          )}
          <Button variant="secondary" onClick={reset}>
            Cancelar
          </Button>
          {step === 1 ? (
            <Button onClick={() => setStep(2)} disabled={!podeAvancar}>
              Continuar
            </Button>
          ) : (
            <Button onClick={criar} disabled={!podeCriar}>
              Criar aluno
            </Button>
          )}
        </>
      }
    >
      <div className="flex items-center gap-2 mb-6">
        {[1, 2].map((s) => (
          <div key={s} className="flex-1">
            <div className={`h-1.5 rounded-full transition-colors ${s <= step ? "bg-accent" : "bg-slate-200"}`} />
          </div>
        ))}
      </div>

      {step === 1 ? (
        <div className="space-y-4 fade-in-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nome completo *">
              <Input value={form.nome} onChange={(e) => set("nome", e.target.value)} placeholder="Ex: Miguel Santos" />
            </Field>
            <Field label="Data de nascimento">
              <Input type="date" value={form.dataNascimento} onChange={(e) => set("dataNascimento", e.target.value)} />
            </Field>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Email *">
              <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="email@exemplo.pt" />
            </Field>
            <Field label="Telefone *">
              <Input value={form.telefone} onChange={(e) => set("telefone", e.target.value)} placeholder="+351 9XX XXX XXX" />
            </Field>
          </div>
          <Field label="Notas internas">
            <Textarea value={form.notas} onChange={(e) => set("notas", e.target.value)} placeholder="Lesões, observações…" />
          </Field>
        </div>
      ) : (
        <div className="space-y-4 fade-in-up">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Modalidade *">
              <Select value={form.modalidade} onChange={(e) => set("modalidade", e.target.value as Modalidade)}>
                <option value="" disabled>
                  Seleciona…
                </option>
                <option>Boxe</option>
                <option>Kickboxing</option>
                <option>MMA</option>
                <option>Jiu-Jitsu</option>
                <option>Muay Thai</option>
              </Select>
            </Field>
            <Field label="Graduação inicial">
              <Select value={form.graduacao} onChange={(e) => set("graduacao", e.target.value)}>
                <option>Iniciante</option>
                <option>Faixa Branca</option>
                <option>Faixa Amarela</option>
                <option>Faixa Laranja</option>
                <option>Faixa Verde</option>
                <option>Faixa Azul</option>
                <option>Faixa Roxa</option>
                <option>Faixa Castanha</option>
                <option>Faixa Preta</option>
                <option>Intermédio</option>
                <option>Avançado</option>
              </Select>
            </Field>
          </div>

          <Field label="Plano *">
            <div className="space-y-2 mt-1">
              {state.planos.map((p) => (
                <label
                  key={p.id}
                  className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                    form.planoId === p.id ? "border-accent bg-accent-soft/30" : "border-border hover:border-accent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="plano"
                      checked={form.planoId === p.id}
                      onChange={() => set("planoId", p.id)}
                      className="accent-red-600"
                    />
                    <div>
                      <div className="font-medium text-sm">{p.nome}</div>
                      <div className="text-xs text-muted">{p.descricao}</div>
                    </div>
                  </div>
                  <div className="text-sm font-semibold shrink-0">€{p.preco}</div>
                </label>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Estado inicial">
              <Select value={form.status} onChange={(e) => set("status", e.target.value as StatusAluno)}>
                <option value="ativo">Ativo</option>
                <option value="trial">Trial</option>
              </Select>
            </Field>
            <Field label="Data de inscrição">
              <Input type="date" value={form.dataInscricao} onChange={(e) => set("dataInscricao", e.target.value)} />
            </Field>
          </div>
        </div>
      )}
    </Modal>
  );
}
