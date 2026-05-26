"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, Search, Send, Eye, Mail, Phone, LayoutGrid, List } from "lucide-react";
import { Modalidade, StatusAluno, Aluno } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { NovoAlunoModal } from "@/components/NovoAlunoModal";
import { FollowUpModal } from "@/components/FollowUpModal";
import { GraduacaoBadge } from "@/components/GraduacaoBadge";

const statusVariant = {
  ativo: "green",
  inativo: "slate",
  trial: "blue",
  suspenso: "red",
} as const;

const modalidadeColor: Record<Modalidade, string> = {
  Boxe: "from-red-500 to-rose-600",
  Kickboxing: "from-orange-500 to-red-600",
  MMA: "from-slate-700 to-slate-900",
  "Jiu-Jitsu": "from-blue-500 to-indigo-600",
  "Muay Thai": "from-amber-500 to-orange-600",
};

export default function AlunosPage() {
  const { state } = useStore();
  const { alunos, planos } = state;
  const [query, setQuery] = useState("");
  const [modalidade, setModalidade] = useState<Modalidade | "todas">("todas");
  const [status, setStatus] = useState<StatusAluno | "todos">("todos");
  const [vista, setVista] = useState<"cards" | "lista">("cards");
  const [novoAberto, setNovoAberto] = useState(false);
  const [followUpAluno, setFollowUpAluno] = useState<Aluno | null>(null);

  const filtrados = alunos.filter((a) => {
    const matchQuery =
      a.nome.toLowerCase().includes(query.toLowerCase()) ||
      a.email.toLowerCase().includes(query.toLowerCase());
    const matchMod = modalidade === "todas" || a.modalidade === modalidade;
    const matchStatus = status === "todos" || a.status === status;
    return matchQuery && matchMod && matchStatus;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Alunos"
        description={`${alunos.length} alunos registados`}
        actions={
          <Button onClick={() => setNovoAberto(true)}>
            <Plus size={16} />
            Novo Aluno
          </Button>
        }
      />

      <div className="bg-card border border-border rounded-xl p-4 mb-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Pesquisar por nome ou email…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent"
          />
        </div>
        <select
          value={modalidade}
          onChange={(e) => setModalidade(e.target.value as Modalidade | "todas")}
          className="px-3 py-2 text-sm border border-border rounded-lg bg-white"
        >
          <option value="todas">Todas as modalidades</option>
          <option>Boxe</option>
          <option>Kickboxing</option>
          <option>MMA</option>
          <option>Jiu-Jitsu</option>
          <option>Muay Thai</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusAluno | "todos")}
          className="px-3 py-2 text-sm border border-border rounded-lg bg-white"
        >
          <option value="todos">Todos os estados</option>
          <option value="ativo">Ativo</option>
          <option value="trial">Trial</option>
          <option value="inativo">Inativo</option>
          <option value="suspenso">Suspenso</option>
        </select>

        <div className="flex items-center border border-border rounded-lg p-0.5 bg-white">
          <button
            onClick={() => setVista("cards")}
            className={`p-1.5 rounded-md transition-colors ${
              vista === "cards" ? "bg-accent text-white" : "text-muted hover:text-foreground"
            }`}
            title="Vista de cards"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setVista("lista")}
            className={`p-1.5 rounded-md transition-colors ${
              vista === "lista" ? "bg-accent text-white" : "text-muted hover:text-foreground"
            }`}
            title="Vista de lista"
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <div className="bg-card border border-border rounded-xl p-12 text-center text-muted">
          Nenhum aluno encontrado
        </div>
      ) : vista === "lista" ? (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-muted border-b border-border">
                <th className="px-4 py-3 font-medium">Aluno</th>
                <th className="px-4 py-3 font-medium">Modalidade</th>
                <th className="px-4 py-3 font-medium">Graduação</th>
                <th className="px-4 py-3 font-medium">Plano</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((a) => {
                const plano = planos.find((p) => p.id === a.planoId);
                const iniciais = a.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
                return (
                  <tr key={a.id} className="border-b border-border last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/alunos/${a.id}`} className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-200 grid place-items-center text-xs font-semibold">
                          {iniciais}
                        </div>
                        <div>
                          <div className="font-medium hover:text-accent transition-colors">{a.nome}</div>
                          <div className="text-xs text-muted">{a.email}</div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3">{a.modalidade}</td>
                    <td className="px-4 py-3"><GraduacaoBadge graduacao={a.graduacao} size="sm" /></td>
                    <td className="px-4 py-3 text-muted">{plano?.nome}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[a.status]}>{a.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/alunos/${a.id}`} className="p-1.5 hover:bg-slate-100 rounded text-muted hover:text-foreground" title="Ver ficha">
                          <Eye size={16} />
                        </Link>
                        <button
                          onClick={() => setFollowUpAluno(a)}
                          className="p-1.5 hover:bg-accent-soft rounded text-muted hover:text-accent"
                          title="Enviar follow-up"
                        >
                          <Send size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtrados.map((a) => {
            const plano = planos.find((p) => p.id === a.planoId);
            const iniciais = a.nome.split(" ").map((s) => s[0]).slice(0, 2).join("");
            return (
              <div
                key={a.id}
                className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-md hover:border-slate-300 transition-all flex flex-col fade-in-up"
              >
                <Link href={`/alunos/${a.id}`} className={`h-20 bg-gradient-to-br ${modalidadeColor[a.modalidade]} relative block`}>
                  <div className="absolute top-3 right-3">
                    <Badge variant={statusVariant[a.status]}>{a.status}</Badge>
                  </div>
                  <div className="absolute -bottom-8 left-5">
                    <div className="w-16 h-16 rounded-full bg-white border-4 border-card grid place-items-center font-semibold text-slate-700 shadow-sm">
                      {iniciais}
                    </div>
                  </div>
                </Link>

                <div className="pt-10 px-5 pb-5 flex-1 flex flex-col">
                  <Link href={`/alunos/${a.id}`} className="hover:text-accent transition-colors">
                    <h3 className="font-semibold leading-tight">{a.nome}</h3>
                  </Link>
                  <p className="text-xs text-muted mt-0.5">{a.modalidade}</p>

                  <div className="mt-3">
                    <GraduacaoBadge graduacao={a.graduacao} />
                  </div>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail size={13} className="text-muted shrink-0" />
                      <span className="truncate">{a.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={13} className="text-muted shrink-0" />
                      <span className="truncate">{a.telefone}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border">
                    <div className="text-xs text-muted">Plano</div>
                    <div className="text-sm font-medium truncate">{plano?.nome}</div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Link
                      href={`/alunos/${a.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-border rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Eye size={14} />
                      Ver ficha
                    </Link>
                    <button
                      onClick={() => setFollowUpAluno(a)}
                      className="px-3 py-2 text-muted hover:text-accent hover:bg-accent-soft border border-border rounded-lg transition-colors"
                      title="Enviar follow-up"
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <NovoAlunoModal open={novoAberto} onClose={() => setNovoAberto(false)} />
      <FollowUpModal
        open={!!followUpAluno}
        onClose={() => setFollowUpAluno(null)}
        aluno={followUpAluno}
      />
    </div>
  );
}
