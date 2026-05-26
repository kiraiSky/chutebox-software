"use client";

import Link from "next/link";
import {
  Users,
  UserCheck,
  AlertCircle,
  Euro,
  Cake,
  Calendar,
  TrendingUp,
  TrendingDown,
  UserPlus,
  Activity,
  MessageCircle,
  Trophy,
  ChevronRight,
} from "lucide-react";
import { Modalidade } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { GraduacaoBadge } from "@/components/GraduacaoBadge";

const HOJE = new Date("2026-05-24");
const DIA_SEMANA = HOJE.getDay() === 0 ? 7 : HOJE.getDay();

export default function Dashboard() {
  const { state } = useStore();
  const { alunos, pagamentos, aulas, sessoes: sessoesVotacao } = state;
  const ativos = alunos.filter((a) => a.status === "ativo").length;
  const trial = alunos.filter((a) => a.status === "trial").length;
  const inativos = alunos.filter((a) => a.status === "inativo").length;
  const atrasados = pagamentos.filter((p) => p.status === "atrasado");

  const receitaMes = pagamentos
    .filter((p) => p.status === "pago" && p.dataPagamento?.startsWith("2026-05"))
    .reduce((s, p) => s + p.valor, 0);
  const receitaMesAnterior = pagamentos
    .filter((p) => p.status === "pago" && p.dataPagamento?.startsWith("2026-04"))
    .reduce((s, p) => s + p.valor, 0);
  const crescimento = receitaMesAnterior > 0 ? ((receitaMes - receitaMesAnterior) / receitaMesAnterior) * 100 : 0;

  const novosNoMes = alunos.filter((a) => a.dataInscricao.startsWith("2026-05")).length;
  const taxaAtivacao = Math.round((ativos / alunos.length) * 100);

  const totalEmAtraso = atrasados.reduce((s, p) => s + p.valor, 0);

  const aniversariantes = alunos.filter((a) => {
    const d = new Date(a.dataNascimento);
    return d.getMonth() === HOJE.getMonth();
  });

  const aulasHoje = aulas.filter((a) => a.diaSemana === DIA_SEMANA).sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
  const proximaAula = aulasHoje.find((a) => a.horaInicio > "18:00") ?? aulasHoje[0];

  const lotacaoMedia = Math.round(
    (aulas.reduce((s, a) => s + a.inscritos / a.capacidade, 0) / aulas.length) * 100,
  );

  const modalidadeContagem = (Object.keys({ Boxe: 1, Kickboxing: 1, MMA: 1, "Jiu-Jitsu": 1, "Muay Thai": 1 }) as Modalidade[]).map((m) => ({
    modalidade: m,
    n: alunos.filter((a) => a.modalidade === m && a.status === "ativo").length,
  }));
  const modalidadeTop = [...modalidadeContagem].sort((a, b) => b.n - a.n)[0];

  const sessaoHoje = sessoesVotacao.find((s) => s.data === "2026-05-24");
  const respostasHoje = sessaoHoje?.confirmacoes.length ?? 0;
  const taxaRespostaHoje = sessaoHoje
    ? Math.round((sessaoHoje.confirmacoes.length / Math.max(sessaoHoje.destinatariosIds.length, 1)) * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader title="Dashboard" description="Visão geral da Chutebox Algarve" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <Kpi
          icon={UserCheck}
          label="Alunos Ativos"
          value={ativos}
          color="emerald"
          subtext={`${taxaAtivacao}% da base • ${novosNoMes} novos este mês`}
        />
        <Kpi
          icon={Euro}
          label="Receita do Mês"
          value={`€${receitaMes}`}
          color="blue"
          trend={crescimento}
        />
        <Kpi
          icon={AlertCircle}
          label="Em Atraso"
          value={`€${totalEmAtraso}`}
          color="red"
          subtext={`${atrasados.length} pagamento${atrasados.length !== 1 ? "s" : ""}`}
        />
        <Kpi
          icon={Activity}
          label="Lotação Média"
          value={`${lotacaoMedia}%`}
          color="amber"
          subtext={`${aulas.length} aulas/semana`}
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MiniKpi icon={UserPlus} label="Novos este mês" value={novosNoMes} />
        <MiniKpi icon={Users} label="Em trial" value={trial} hint={trial > 0 ? "A converter" : undefined} />
        <MiniKpi icon={TrendingDown} label="Inativos" value={inativos} hint={inativos > 0 ? "Reativar" : undefined} />
        <MiniKpi icon={Trophy} label="Modalidade top" value={modalidadeTop.modalidade} hint={`${modalidadeTop.n} alunos`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="text-red-600" />
                <h2 className="font-semibold">Pagamentos em Atraso</h2>
              </div>
              <Link href="/pagamentos" className="text-xs text-accent hover:underline">
                Ver todos →
              </Link>
            </div>

            {atrasados.length === 0 ? (
              <p className="text-sm text-muted">Tudo em dia ✓</p>
            ) : (
              <ul className="divide-y divide-border -my-3">
                {atrasados.map((p) => {
                  const aluno = alunos.find((a) => a.id === p.alunoId);
                  if (!aluno) return null;
                  const iniciais = aluno.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
                  const diasAtraso = Math.floor((HOJE.getTime() - new Date(p.dataVencimento).getTime()) / (1000 * 60 * 60 * 24));
                  return (
                    <li key={p.id}>
                      <Link
                        href={`/alunos/${aluno.id}`}
                        className="py-3 flex items-center gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors group"
                      >
                        <div className="w-9 h-9 rounded-full bg-slate-200 grid place-items-center text-xs font-semibold shrink-0">
                          {iniciais}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm group-hover:text-accent transition-colors">{aluno.nome}</div>
                          <div className="text-xs text-muted">
                            Venceu em {new Date(p.dataVencimento).toLocaleDateString("pt-PT")} • há {diasAtraso} dias
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-semibold text-sm">€{p.valor}</span>
                          <Badge variant="red">Atrasado</Badge>
                          <ChevronRight size={14} className="text-muted group-hover:text-accent transition-colors" />
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {sessaoHoje && (
            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/40 rounded-xl border border-emerald-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <MessageCircle size={18} className="text-emerald-600" />
                  <h2 className="font-semibold">Votação de hoje</h2>
                </div>
                <Link href="/aulas-dia" className="text-xs text-accent hover:underline">
                  Gerir →
                </Link>
              </div>

              <div className="flex items-center gap-6 mb-3">
                <div>
                  <div className="text-2xl font-semibold text-emerald-700">
                    {respostasHoje}/{sessaoHoje.destinatariosIds.length}
                  </div>
                  <div className="text-xs text-muted">Respostas</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-emerald-700">{taxaRespostaHoje}%</div>
                  <div className="text-xs text-muted">Taxa de resposta</div>
                </div>
                <div>
                  <div className="text-2xl font-semibold text-emerald-700">{sessaoHoje.opcoes.length}</div>
                  <div className="text-xs text-muted">Aulas</div>
                </div>
              </div>

              <div className="h-2 bg-white/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${taxaRespostaHoje}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {proximaAula && (
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-2 mb-3">
                <Calendar size={18} className="text-blue-600" />
                <h2 className="font-semibold">Próxima aula</h2>
              </div>
              <div className="text-2xl font-bold mb-1">{proximaAula.horaInicio}</div>
              <div className="text-sm font-medium">{proximaAula.modalidade}</div>
              <div className="text-xs text-muted mt-1">
                {proximaAula.treinador} • {proximaAula.sala}
              </div>

              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-muted">Lotação</span>
                  <span className="font-medium">
                    {proximaAula.inscritos}/{proximaAula.capacidade}
                  </span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${(proximaAula.inscritos / proximaAula.capacidade) * 100}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 text-xs text-muted">
                {aulasHoje.length} aula{aulasHoje.length !== 1 ? "s" : ""} hoje no total
              </div>
            </div>
          )}

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <Cake size={18} className="text-pink-600" />
              <h2 className="font-semibold">Aniversários do Mês</h2>
            </div>
            {aniversariantes.length === 0 ? (
              <p className="text-sm text-muted">Sem aniversários este mês</p>
            ) : (
              <ul className="divide-y divide-border -my-2.5">
                {aniversariantes.map((a) => {
                  const d = new Date(a.dataNascimento);
                  const iniciais = a.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
                  return (
                    <li key={a.id}>
                      <Link
                        href={`/alunos/${a.id}`}
                        className="py-2.5 flex items-center gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-700 grid place-items-center text-xs font-semibold">
                          {iniciais}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm group-hover:text-accent transition-colors truncate">
                            {a.nome}
                          </div>
                          <div className="text-xs text-muted">Dia {d.getDate()}</div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <UserPlus size={18} className="text-amber-600" />
              <h2 className="font-semibold">Últimas inscrições</h2>
            </div>
            <ul className="space-y-2.5">
              {[...alunos]
                .sort((a, b) => b.dataInscricao.localeCompare(a.dataInscricao))
                .slice(0, 4)
                .map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/alunos/${a.id}`}
                      className="flex items-center gap-3 hover:bg-slate-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors group"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm group-hover:text-accent transition-colors truncate">
                          {a.nome}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <GraduacaoBadge graduacao={a.graduacao} size="sm" />
                        </div>
                      </div>
                      <div className="text-xs text-muted shrink-0">
                        {new Date(a.dataInscricao).toLocaleDateString("pt-PT", { day: "2-digit", month: "short" })}
                      </div>
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  color,
  trend,
  subtext,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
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
    <div className="bg-card rounded-xl border border-border p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg grid place-items-center ${colors[color]}`}>
          <Icon size={20} />
        </div>
        {trend !== undefined && (
          <div
            className={`flex items-center gap-1 text-xs font-medium px-1.5 py-0.5 rounded ${
              trend >= 0 ? "text-emerald-700 bg-emerald-50" : "text-red-700 bg-red-50"
            }`}
          >
            {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend).toFixed(0)}%
          </div>
        )}
      </div>
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-sm text-muted mt-0.5">{label}</div>
      {subtext && <div className="text-xs text-muted mt-1.5">{subtext}</div>}
    </div>
  );
}

function MiniKpi({ icon: Icon, label, value, hint }: { icon: typeof Users; label: string; value: string | number; hint?: string }) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 grid place-items-center shrink-0">
        <Icon size={16} />
      </div>
      <div className="min-w-0">
        <div className="text-base font-semibold leading-tight truncate">{value}</div>
        <div className="text-xs text-muted truncate">{label}</div>
        {hint && <div className="text-[10px] text-amber-600 font-medium mt-0.5">{hint}</div>}
      </div>
    </div>
  );
}
