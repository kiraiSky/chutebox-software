"use client";

import { useState, useMemo } from "react";
import { Send, MessageCircle, Mail as MailIcon, MessageSquare } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { Field, Select, Textarea } from "./Field";
import { Aluno } from "@/lib/mock-data";
import { followUpTemplates, useStore } from "@/lib/store";
import { useToast } from "./Toast";

type Canal = "WhatsApp" | "Email" | "SMS";

const canais: { id: Canal; label: string; icon: typeof MessageCircle; cor: string }[] = [
  { id: "WhatsApp", label: "WhatsApp", icon: MessageCircle, cor: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  { id: "Email", label: "Email", icon: MailIcon, cor: "text-blue-600 bg-blue-50 border-blue-200" },
  { id: "SMS", label: "SMS", icon: MessageSquare, cor: "text-amber-600 bg-amber-50 border-amber-200" },
];

export function FollowUpModal({
  open,
  onClose,
  aluno,
  templateInicial,
}: {
  open: boolean;
  onClose: () => void;
  aluno: Aluno | null;
  templateInicial?: string;
}) {
  const defaultTemplate = templateInicial ?? followUpTemplates[0].nome;
  const [templateNome, setTemplateNome] = useState(defaultTemplate);
  const [canal, setCanal] = useState<Canal>("WhatsApp");
  const { dispatch } = useStore();
  const toast = useToast();

  const enviar = () => {
    if (!aluno) return;
    dispatch({
      type: "addFollowUp",
      payload: {
        alunoId: aluno.id,
        template: templateNome,
        data: new Date().toISOString().slice(0, 10),
        canal,
      },
    });
    toast(`Follow-up "${templateNome}" enviado a ${aluno.nome} via ${canal}`, "success");
    onClose();
  };

  const template = useMemo(
    () => followUpTemplates.find((t) => t.nome === templateNome) ?? followUpTemplates[0],
    [templateNome],
  );

  const mensagemPreview = useMemo(() => {
    if (!aluno) return template.mensagem;
    return template.mensagem
      .replace(/{{nome}}/g, aluno.nome.split(" ")[0])
      .replace(/{{modalidade}}/g, aluno.modalidade)
      .replace(/{{data}}/g, "1 do próximo mês");
  }, [aluno, template]);

  if (!aluno) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Enviar follow-up"
      description={`Para ${aluno.nome}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={enviar}>
            <Send size={14} />
            Enviar agora
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Template">
          <Select value={templateNome} onChange={(e) => setTemplateNome(e.target.value)}>
            {followUpTemplates.map((t) => (
              <option key={t.id} value={t.nome}>
                {t.nome}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Canal">
          <div className="grid grid-cols-3 gap-2">
            {canais.map(({ id, label, icon: Icon, cor }) => (
              <button
                key={id}
                onClick={() => setCanal(id)}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                  canal === id ? cor : "border-border text-muted hover:bg-slate-50"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Pré-visualização da mensagem" hint="As variáveis {{nome}}, {{modalidade}} são substituídas automaticamente">
          <Textarea value={mensagemPreview} onChange={() => {}} rows={6} />
        </Field>

        <div className="bg-slate-50 border border-border rounded-lg p-4 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-muted">Destinatário</span>
            <span className="font-medium">{aluno.nome}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Contacto ({canal})</span>
            <span className="font-medium">{canal === "Email" ? aluno.email : aluno.telefone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Disparado via</span>
            <span className="font-medium">Webhook n8n</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
