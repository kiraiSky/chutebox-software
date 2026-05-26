"use client";

import { TrendingUp, TrendingDown, Euro, Users, AlertTriangle, Download } from "lucide-react";
import { Modalidade } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";

const modalidadeColor: Record<Modalidade, string> = {
  Boxe: "bg-red-500",
  Kickboxing: "bg-orange-500",
  MMA: "bg-slate-700",
  "Jiu-Jitsu": "bg-blue-500",
  "Muay Thai": "bg-amber-500",
};

const meses = [
  { label: "Jan", num: 1 },
  { label: "Fev", num: 2 },
  { label: "Mar", num: 3 },
  { label: "Abr", num: 4 },
  { label: "Mai", num: 5 },
];

export default function RelatoriosPage() {
  const { state } = useStore();
  const { alunos, pagamentos } = state;
  const receitaPorMes = meses.map((m) => {
    const total = pagamentos
      .filter((p) => {
        if (p.status !== "pago" || !p.dataPagamento) return false;
        const d = new Date(p.dataPagamento);
        return d.getFullYear() === 2026 && d.getMonth() + 1 === m.num;
      })
      .reduce((s, p) => s + p.valor, 0);
    return { ...m, total };
  });
  const maxReceita = Math.max(...receitaPorMes.map((m) => m.total), 1);

  const alunosPorModalidade = (Object.keys(modalidadeColor) as Modalidade[]).map((mod) => ({
    modalidade: mod,
    total: alunos.filter((a) => a.modalidade === mod).length,
    ativos: alunos.filter((a) => a.modalidade === mod && a.status === "ativo").length,
  }));
  const maxAlunos = Math.max(...alunosPorModalidade.map((m) => m.total), 1);

  const totalReceita = pagamentos.filter((p) => p.status === "pago").reduce((s, p) => s + p.valor, 0);
  const receitaMesAtual = receitaPorMes[4]?.total ?? 0;
  const receitaMesAnterior = receitaPorMes[3]?.total ?? 1;
  const crescimento = ((receitaMesAtual - receitaMesAnterior) / receitaMesAnterior) * 100;

  const ativos = alunos.filter((a) => a.status === "ativo").length;
  const taxaAtivos = (ativos / alunos.length) * 100;
  const emAtraso = pagamentos.filter((p) => p.status === "atrasado").reduce((s, p) => s + p.valor, 0);

  const distribuicaoEstados = [
    { estado: "ativo", n: alunos.filter((a) => a.status === "ativo").length, cor: "bg-emerald-500" },
    { estado: "trial", n: alunos.filter((a) => a.status === "trial").length, cor: "bg-blue-500" },
    { estado: "inativo", n: alunos.filter((a) => a.status === "inativo").length, cor: "bg-slate-400" },
    { estado: "suspenso", n: alunos.filter((a) => a.status === "suspenso").length, cor: "bg-red-500" },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Relatórios"
        description="Métricas e tendências da academia"
        actions={
          <Button variant="secondary">
            <Download size={16} />
            Exportar PDF
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Receita total (acum.)"
          value={`€${totalReceita}`}
          icon={Euro}
          color="emerald"
          trend={crescimento}
        />
        <KpiCard label="Alunos ativos" value={ativos} icon={Users} color="blue" subtext={`${taxaAtivos.toFixed(0)}% do total`} />
        <KpiCard
          label="Receita do mês"
          value={`€${receitaMesAtual}`}
          icon={TrendingUp}
          color="amber"
          trend={crescimento}
        />
        <KpiCard label="Em atraso" value={`€${emAtraso}`} icon={AlertTriangle} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-semibold mb-1">Receita por mês</h3>
          <p className="text-xs text-muted mb-6">2026</p>

          <div className="flex items-end justify-between gap-3 h-48">
            {receitaPorMes.map((m) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-xs font-medium">€{m.total}</div>
                <div className="w-full bg-slate-100 rounded-t-md relative overflow-hidden" style={{ height: "160px" }}>
                  <div
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-accent to-red-400 rounded-t-md transition-all duration-500"
                    style={{ height: `${(m.total / maxReceita) * 100}%` }}
                  />
                </div>
                <div className="text-xs text-muted">{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-semibold mb-1">Alunos por modalidade</h3>
          <p className="text-xs text-muted mb-6">Distribuição atual</p>

          <div className="space-y-4">
            {alunosPorModalidade.map((m) => (
              <div key={m.modalidade}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="font-medium">{m.modalidade}</span>
                  <span className="text-muted">
                    {m.ativos} ativos / {m.total} total
                  </span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${modalidadeColor[m.modalidade]} rounded-full transition-all duration-500`}
                    style={{ width: `${(m.total / maxAlunos) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-card border border-border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Estado dos alunos</h3>

          <div className="relative w-40 h-40 mx-auto mb-4">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              {(() => {
                const total = distribuicaoEstados.reduce((s, d) => s + d.n, 0) || 1;
                let offset = 0;
                return distribuicaoEstados.map((d) => {
                  const pct = (d.n / total) * 100;
                  const circle = (
                    <circle
                      key={d.estado}
                      cx="18"
                      cy="18"
                      r="15.9"
                      fill="transparent"
                      strokeWidth="3.5"
                      strokeDasharray={`${pct} ${100 - pct}`}
                      strokeDashoffset={-offset}
                      className={`${d.cor.replace("bg-", "stroke-")} transition-all duration-500`}
                    />
                  );
                  offset += pct;
                  return circle;
                });
              })()}
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="text-center">
                <div className="text-2xl font-semibold">{alunos.length}</div>
                <div className="text-xs text-muted">alunos</div>
              </div>
            </div>
          </div>

          <ul className="space-y-2">
            {distribuicaoEstados.map((d) => (
              <li key={d.estado} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${d.cor}`} />
                  <span className="capitalize">{d.estado}</span>
                </div>
                <span className="font-medium">{d.n}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
          <h3 className="font-semibold mb-4">Resumo financeiro</h3>
          <div className="grid grid-cols-2 gap-4">
            <FinRow label="Pagamentos recebidos" valor={pagamentos.filter((p) => p.status === "pago").length} sub={`€${totalReceita}`} cor="text-emerald-600" />
            <FinRow label="Pagamentos pendentes" valor={pagamentos.filter((p) => p.status === "pendente").length} sub={`€${pagamentos.filter((p) => p.status === "pendente").reduce((s, p) => s + p.valor, 0)}`} cor="text-amber-600" />
            <FinRow label="Pagamentos em atraso" valor={pagamentos.filter((p) => p.status === "atrasado").length} sub={`€${emAtraso}`} cor="text-red-600" />
            <FinRow label="Ticket médio" valor={`€${Math.round(totalReceita / Math.max(pagamentos.filter((p) => p.status === "pago").length, 1))}`} sub="por pagamento" cor="text-blue-600" />
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  trend,
  subtext,
}: {
  label: string;
  value: string | number;
  icon: typeof Euro;
  color: "emerald" | "blue" | "amber" | "red";
  trend?: number;
  subtext?: string;
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg grid place-items-center ${colors[color]}`}>
          <Icon size={18} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? "text-emerald-600" : "text-red-600"}`}>
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend).toFixed(0)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-sm text-muted mt-1">{label}</div>
      {subtext && <div className="text-xs text-muted mt-0.5">{subtext}</div>}
    </div>
  );
}

function FinRow({ label, valor, sub, cor }: { label: string; valor: string | number; sub: string; cor: string }) {
  return (
    <div className="border border-border rounded-lg p-4">
      <div className="text-xs text-muted mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${cor}`}>{valor}</div>
      <div className="text-xs text-muted mt-1">{sub}</div>
    </div>
  );
}
