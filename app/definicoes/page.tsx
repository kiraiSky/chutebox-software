"use client";

import { Save, RotateCcw, Webhook } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";

export default function DefinicoesPage() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [webhook, setWebhook] = useState(state.webhookUrl);
  const [nome, setNome] = useState(state.academiaNome);
  const [localizacao, setLocalizacao] = useState("");

  const guardar = () => {
    dispatch({ type: "setWebhook", payload: webhook });
    dispatch({ type: "setNome", payload: nome });
    toast("Definições guardadas", "success");
  };

  const reiniciar = () => {
    if (!confirm("Repor todos os dados? Esta ação remove alunos, pagamentos e configurações.")) return;
    dispatch({ type: "reset" });
    toast("Dados repostos", "info");
  };

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Definições"
        description="Configurações da aplicação"
        actions={
          <Button onClick={guardar}>
            <Save size={14} />
            Guardar
          </Button>
        }
      />

      <div className="bg-card border border-border rounded-xl p-5 sm:p-6 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 grid place-items-center">
            <Webhook size={18} />
          </div>
          <div>
            <h2 className="font-semibold">Integração n8n</h2>
            <p className="text-xs text-muted">URL do webhook para envio de follow-ups via WhatsApp</p>
          </div>
        </div>
        <input
          type="url"
          value={webhook}
          onChange={(e) => setWebhook(e.target.value)}
          placeholder="https://n8n.exemplo.pt/webhook/chutebox"
          className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
        />
      </div>

      <div className="bg-card border border-border rounded-xl p-5 sm:p-6 mb-4">
        <h2 className="font-semibold mb-1">Academia</h2>
        <p className="text-sm text-muted mb-4">Dados da Chutebox Algarve</p>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted">Nome</label>
            <input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
            />
          </div>
          <div>
            <label className="text-xs text-muted">Localização</label>
            <input
              value={localizacao}
              onChange={(e) => setLocalizacao(e.target.value)}
              placeholder="Endereço"
              className="w-full mt-1 px-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
            />
          </div>
        </div>
      </div>

      <div className="bg-card border border-red-200 rounded-xl p-5 sm:p-6">
        <h2 className="font-semibold mb-1">Zona perigosa</h2>
        <p className="text-sm text-muted mb-4">Repor o estado da app para os dados iniciais de demonstração.</p>
        <Button variant="danger" onClick={reiniciar}>
          <RotateCcw size={14} />
          Repor dados
        </Button>
      </div>
    </div>
  );
}
