"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Users, Clock, MapPin } from "lucide-react";
import { Modalidade } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";

const diasSemana = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
const horas = Array.from({ length: 14 }, (_, i) => `${String(i + 8).padStart(2, "0")}:00`);

const modalidadeColor: Record<Modalidade, { bg: string; border: string; text: string }> = {
  Boxe: { bg: "bg-red-50", border: "border-red-300", text: "text-red-800" },
  Kickboxing: { bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-800" },
  MMA: { bg: "bg-slate-100", border: "border-slate-400", text: "text-slate-800" },
  "Jiu-Jitsu": { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-800" },
  "Muay Thai": { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800" },
};

function timeToRow(time: string) {
  const [h, m] = time.split(":").map(Number);
  return (h - 8) * 60 + m;
}

export default function CalendarioPage() {
  const { state } = useStore();
  const { aulas } = state;
  const [semanaOffset, setSemanaOffset] = useState(0);
  const inicio = new Date("2026-05-18");
  inicio.setDate(inicio.getDate() + semanaOffset * 7);

  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return d;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Calendário de Aulas"
        description="Horário semanal — clica numa aula para ver detalhes"
        actions={
          <Button>
            <Plus size={16} />
            Nova Aula
          </Button>
        }
      />

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSemanaOffset((s) => s - 1)}
              className="p-1.5 rounded-md hover:bg-slate-100 text-muted hover:text-foreground transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => setSemanaOffset(0)}
              className="px-3 py-1 text-sm rounded-md hover:bg-slate-100 transition-colors"
            >
              Hoje
            </button>
            <button
              onClick={() => setSemanaOffset((s) => s + 1)}
              className="p-1.5 rounded-md hover:bg-slate-100 text-muted hover:text-foreground transition-colors"
            >
              <ChevronRight size={18} />
            </button>
            <div className="ml-3 font-medium text-sm">
              {dias[0].toLocaleDateString("pt-PT", { day: "numeric", month: "short" })} —{" "}
              {dias[6].toLocaleDateString("pt-PT", { day: "numeric", month: "short", year: "numeric" })}
            </div>
          </div>

          <div className="flex gap-3 text-xs">
            {(Object.keys(modalidadeColor) as Modalidade[]).map((m) => (
              <div key={m} className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-sm ${modalidadeColor[m].border.replace("border-", "bg-").replace("300", "400")}`} />
                <span className="text-muted">{m}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[900px] grid grid-cols-[60px_repeat(7,1fr)]">
            <div className="border-b border-r border-border" />
            {dias.map((d, i) => (
              <div key={i} className="p-3 text-center border-b border-r border-border last:border-r-0">
                <div className="text-xs text-muted uppercase">{diasSemana[i]}</div>
                <div className="text-lg font-semibold">{d.getDate()}</div>
              </div>
            ))}

            {horas.map((hora, hIdx) => (
              <div key={hora} className="contents">
                <div className="border-r border-b border-border px-2 py-1 text-xs text-muted text-right">
                  {hora}
                </div>
                {dias.map((_, dIdx) => {
                  const diaSemana = dIdx + 1;
                  const horaInt = hIdx + 8;
                  const aulasNaCelula = aulas.filter((a) => {
                    const [h] = a.horaInicio.split(":").map(Number);
                    return a.diaSemana === diaSemana && h === horaInt;
                  });
                  return (
                    <div
                      key={dIdx}
                      className="border-r last:border-r-0 border-b border-border min-h-[64px] p-1 relative hover:bg-slate-50/50 transition-colors"
                    >
                      {aulasNaCelula.map((aula) => {
                        const cor = modalidadeColor[aula.modalidade];
                        const duracao = timeToRow(aula.horaFim) - timeToRow(aula.horaInicio);
                        const lotacao = (aula.inscritos / aula.capacidade) * 100;
                        return (
                          <button
                            key={aula.id}
                            className={`absolute inset-x-1 ${cor.bg} ${cor.border} ${cor.text} border-l-4 rounded-md p-1.5 text-left text-xs hover:shadow-md transition-all overflow-hidden`}
                            style={{
                              top: 4,
                              height: `${(duracao / 60) * 64 - 8}px`,
                            }}
                          >
                            <div className="font-semibold leading-tight truncate">{aula.modalidade}</div>
                            <div className="opacity-80 truncate">
                              {aula.horaInicio}-{aula.horaFim}
                            </div>
                            <div className="opacity-70 text-[10px] truncate mt-0.5">
                              {aula.inscritos}/{aula.capacidade} · {aula.sala}
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-black/10">
                              <div
                                className="h-full bg-current opacity-50"
                                style={{ width: `${lotacao}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <InfoCard icon={Clock} label="Total de aulas/semana" value={aulas.length} />
        <InfoCard icon={Users} label="Inscrições totais" value={aulas.reduce((s, a) => s + a.inscritos, 0)} />
        <InfoCard
          icon={MapPin}
          label="Lotação média"
          value={`${Math.round((aulas.reduce((s, a) => s + a.inscritos / a.capacidade, 0) / aulas.length) * 100)}%`}
        />
      </div>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string | number }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-lg bg-accent-soft text-accent grid place-items-center">
        <Icon size={18} />
      </div>
      <div>
        <div className="text-xs text-muted">{label}</div>
        <div className="text-xl font-semibold">{value}</div>
      </div>
    </div>
  );
}
