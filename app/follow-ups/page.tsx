"use client";

import { Send, Webhook } from "lucide-react";
import Link from "next/link";
import { followUpTemplates } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";

export default function FollowUpsPage() {
  const { state } = useStore();
  const webhookOk = !!state.webhookUrl;
  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Follow-ups"
        description="Templates de comunicação enviados via n8n"
      />

      <div className="bg-card border border-border rounded-xl p-5 mb-6 flex items-center gap-3 flex-wrap">
        <div className={`w-10 h-10 rounded-lg grid place-items-center ${webhookOk ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-muted"}`}>
          <Webhook size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm">Webhook n8n</div>
          <div className="text-xs text-muted truncate">{webhookOk ? state.webhookUrl : "Configure o URL do webhook nas Definições"}</div>
        </div>
        <Link href="/definicoes" className="text-xs text-accent hover:underline">
          {webhookOk ? "Editar" : "Configurar"}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {followUpTemplates.map((t) => (
          <div key={t.id} className="bg-card border border-border rounded-xl p-5">
            <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent grid place-items-center mb-3">
              <Send size={18} />
            </div>
            <h3 className="font-semibold mb-1">{t.nome}</h3>
            <p className="text-sm text-muted mb-4">{t.descricao}</p>
            <button className="text-sm px-3 py-2 border border-border rounded-lg hover:bg-slate-50 w-full">
              Editar template
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
