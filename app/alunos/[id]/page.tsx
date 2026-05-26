"use client";

import Link from "next/link";
import { notFound, useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Award,
  Send,
  Edit,
  Trash2,
  Receipt,
  MessageCircle,
  TrendingUp,
} from "lucide-react";
import { Modalidade } from "@/lib/mock-data";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { FollowUpModal } from "@/components/FollowUpModal";
import { GraduacaoBadge } from "@/components/GraduacaoBadge";

const statusVariant = {
  ativo: "green",
  inativo: "slate",
  trial: "blue",
  suspenso: "red",
} as const;

const pagamentoVariant = {
  pago: "green",
  pendente: "amber",
  atrasado: "red",
} as const;

const modalidadeColor: Record<Modalidade, string> = {
  Boxe: "from-red-500 to-rose-600",
  Kickboxing: "from-orange-500 to-red-600",
  MMA: "from-slate-700 to-slate-900",
  "Jiu-Jitsu": "from-blue-500 to-indigo-600",
  "Muay Thai": "from-amber-500 to-orange-600",
};

export default function FichaAlunoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state, dispatch } = useStore();
  const toast = useToast();
  const aluno = state.alunos.find((a) => a.id === params.id);
  const [followUpOpen, setFollowUpOpen] = useState(false);

  if (!aluno) return notFound();

  const plano = state.planos.find((p) => p.id === aluno.planoId);
  const pagamentosAluno = state.pagamentos.filter((p) => p.alunoId === aluno.id);
  const graduacoesAluno = state.graduacoes.filter((g) => g.alunoId === aluno.id).sort((a, b) => b.data.localeCompare(a.data));
  const followUpsAluno = state.followUps.filter((f) => f.alunoId === aluno.id).sort((a, b) => b.data.localeCompare(a.data));

  const eliminar = () => {
    if (!confirm(`Eliminar ${aluno.nome}? Esta ação não pode ser revertida.`)) return;
    dispatch({ type: "removeAluno", payload: aluno.id });
    toast(`Aluno ${aluno.nome} eliminado`, "info");
    router.push("/alunos");
  };
  const iniciais = aluno.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");

  const totalPago = pagamentosAluno.filter((p) => p.status === "pago").reduce((s, p) => s + p.valor, 0);
  const emAtraso = pagamentosAluno.filter((p) => p.status === "atrasado").reduce((s, p) => s + p.valor, 0);

  const idade = Math.floor((Date.now() - new Date(aluno.dataNascimento).getTime()) / (1000 * 60 * 60 * 24 * 365.25));

  return (
    <div className="max-w-6xl mx-auto">
      <Link
        href="/alunos"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft size={14} />
        Voltar aos alunos
      </Link>

      <div className="bg-card border border-border rounded-xl overflow-hidden mb-6 fade-in-up">
        <div className={`h-32 bg-gradient-to-br ${modalidadeColor[aluno.modalidade]} relative`} />
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-12 mb-4 gap-3">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white border-4 border-card grid place-items-center text-xl sm:text-2xl font-semibold text-slate-700 shadow-md">
              {iniciais}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary">
                <Edit size={14} />
                Editar
              </Button>
              <Button onClick={() => setFollowUpOpen(true)}>
                <Send size={14} />
                Follow-up
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-semibold">{aluno.nome}</h1>
            <Badge variant={statusVariant[aluno.status]}>{aluno.status}</Badge>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <GraduacaoBadge graduacao={aluno.graduacao} />
            <span className="text-sm text-muted">
              {aluno.modalidade} • {idade} anos
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-border">
            <Stat label="Total pago" value={`€${totalPago}`} color="text-emerald-600" icon={Receipt} />
            <Stat label="Em atraso" value={`€${emAtraso}`} color={emAtraso > 0 ? "text-red-600" : "text-muted"} icon={TrendingUp} />
            <Stat label="Graduações" value={graduacoesAluno.length} color="text-blue-600" icon={Award} />
            <Stat label="Follow-ups" value={followUpsAluno.length} color="text-amber-600" icon={MessageCircle} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card title="Contacto">
            <InfoRow icon={Mail} label="Email" value={aluno.email} />
            <InfoRow icon={Phone} label="Telefone" value={aluno.telefone} />
            <InfoRow
              icon={Calendar}
              label="Nascimento"
              value={new Date(aluno.dataNascimento).toLocaleDateString("pt-PT")}
            />
            <InfoRow
              icon={Calendar}
              label="Inscrição"
              value={new Date(aluno.dataInscricao).toLocaleDateString("pt-PT")}
            />
          </Card>

          <Card title="Plano atual">
            {plano && (
              <div>
                <div className="font-medium">{plano.nome}</div>
                <p className="text-xs text-muted mt-1">{plano.descricao}</p>
                <div className="mt-3 pt-3 border-t border-border flex items-baseline gap-1">
                  <span className="text-xl font-semibold">€{plano.preco}</span>
                  <span className="text-xs text-muted">/ {plano.periodicidade}</span>
                </div>
              </div>
            )}
          </Card>

          {aluno.notas && (
            <Card title="Notas internas">
              <p className="text-sm text-slate-700">{aluno.notas}</p>
            </Card>
          )}

          <Card title="Zona perigosa">
            <Button variant="danger" className="w-full" onClick={eliminar}>
              <Trash2 size={14} />
              Eliminar aluno
            </Button>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card title="Histórico de pagamentos">
            {pagamentosAluno.length === 0 ? (
              <p className="text-sm text-muted">Sem pagamentos registados</p>
            ) : (
              <ul className="divide-y divide-border -my-3">
                {pagamentosAluno.map((p) => {
                  const planoPag = state.planos.find((pl) => pl.id === p.planoId);
                  return (
                    <li key={p.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="font-medium text-sm">{planoPag?.nome}</div>
                        <div className="text-xs text-muted">
                          Venc: {new Date(p.dataVencimento).toLocaleDateString("pt-PT")}
                          {p.dataPagamento && ` • Pago: ${new Date(p.dataPagamento).toLocaleDateString("pt-PT")}`}
                          {p.metodo && ` • ${p.metodo}`}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-sm">€{p.valor}</span>
                        <Badge variant={pagamentoVariant[p.status]}>{p.status}</Badge>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title="Histórico de graduações">
            {graduacoesAluno.length === 0 ? (
              <p className="text-sm text-muted">Sem graduações registadas</p>
            ) : (
              <ol className="relative border-l-2 border-border ml-2 space-y-4 mt-2">
                {graduacoesAluno.map((g) => (
                  <li key={g.id} className="ml-4">
                    <div className="absolute -left-[7px] w-3 h-3 rounded-full bg-accent border-2 border-card" />
                    <div className="font-medium text-sm">{g.graduacao}</div>
                    <div className="text-xs text-muted">
                      {new Date(g.data).toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" })}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card title="Follow-ups enviados">
            {followUpsAluno.length === 0 ? (
              <p className="text-sm text-muted">Nenhum follow-up enviado a este aluno</p>
            ) : (
              <ul className="divide-y divide-border -my-3">
                {followUpsAluno.map((f) => (
                  <li key={f.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{f.template}</div>
                      <div className="text-xs text-muted">
                        {new Date(f.data).toLocaleDateString("pt-PT")} • via {f.canal}
                      </div>
                    </div>
                    <Badge variant="green">Entregue</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <FollowUpModal open={followUpOpen} onClose={() => setFollowUpOpen(false)} aluno={aluno} />
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <h3 className="font-semibold text-sm mb-3">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-slate-100 grid place-items-center text-muted shrink-0">
        <Icon size={14} />
      </div>
      <div className="min-w-0">
        <div className="text-xs text-muted">{label}</div>
        <div className="text-sm font-medium truncate">{value}</div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  color,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  color: string;
  icon: typeof Receipt;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 text-xs text-muted mb-1">
        <Icon size={12} />
        {label}
      </div>
      <div className={`text-xl font-semibold ${color}`}>{value}</div>
    </div>
  );
}
