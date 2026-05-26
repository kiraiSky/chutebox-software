"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Check, Send } from "lucide-react";
import { StatusPagamento, Pagamento } from "@/lib/mock-data";
import { useStore } from "@/lib/store";
import { useToast } from "@/components/Toast";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Field, Select } from "@/components/Field";
import { FollowUpModal } from "@/components/FollowUpModal";

const statusVariant = {
  pago: "green",
  pendente: "amber",
  atrasado: "red",
} as const;

export default function PagamentosPage() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const { pagamentos, alunos, planos } = state;
  const [filtro, setFiltro] = useState<StatusPagamento | "todos">("todos");
  const [marcarPago, setMarcarPago] = useState<Pagamento | null>(null);
  const [metodo, setMetodo] = useState<NonNullable<Pagamento["metodo"]>>("MBWay");
  const [lembrar, setLembrar] = useState<string | null>(null);

  const filtrados = pagamentos.filter((p) => filtro === "todos" || p.status === filtro);

  const totals = {
    recebido: pagamentos.filter((p) => p.status === "pago").reduce((s, p) => s + p.valor, 0),
    pendente: pagamentos.filter((p) => p.status === "pendente").reduce((s, p) => s + p.valor, 0),
    atrasado: pagamentos.filter((p) => p.status === "atrasado").reduce((s, p) => s + p.valor, 0),
  };

  const confirmarPago = () => {
    if (!marcarPago) return;
    dispatch({ type: "marcarPago", payload: { id: marcarPago.id, metodo } });
    toast(`Pagamento de €${marcarPago.valor} marcado como pago`, "success");
    setMarcarPago(null);
  };

  const alunoLembrar = lembrar ? alunos.find((a) => a.id === lembrar) ?? null : null;

  return (
    <div className="max-w-7xl mx-auto">
      <PageHeader
        title="Pagamentos"
        description="Histórico e estado das mensalidades"
        actions={
          <Button>
            <Plus size={16} />
            Registar Pagamento
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <SummaryCard label="Recebido" value={`€${totals.recebido}`} color="text-emerald-600" />
        <SummaryCard label="Pendente" value={`€${totals.pendente}`} color="text-amber-600" />
        <SummaryCard label="Em Atraso" value={`€${totals.atrasado}`} color="text-red-600" />
      </div>

      <div className="bg-card border border-border rounded-xl">
        <div className="p-3 sm:p-4 border-b border-border flex gap-1.5 sm:gap-2 overflow-x-auto">
          {(["todos", "pago", "pendente", "atrasado"] as const).map((opt) => (
            <button
              key={opt}
              onClick={() => setFiltro(opt)}
              className={`px-3 py-1.5 text-sm rounded-lg capitalize transition-colors shrink-0 ${
                filtro === opt ? "bg-accent text-white" : "text-muted hover:bg-slate-100"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-muted border-b border-border">
                <th className="px-4 py-3 font-medium">Aluno</th>
                <th className="px-4 py-3 font-medium">Plano</th>
                <th className="px-4 py-3 font-medium">Vencimento</th>
                <th className="px-4 py-3 font-medium">Valor</th>
                <th className="px-4 py-3 font-medium">Método</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.map((p) => {
                const aluno = alunos.find((a) => a.id === p.alunoId);
                const plano = planos.find((pl) => pl.id === p.planoId);
                return (
                  <tr key={p.id} className="border-b border-border last:border-0 hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 font-medium">
                      <Link href={`/alunos/${aluno?.id}`} className="hover:text-accent">
                        {aluno?.nome}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">{plano?.nome}</td>
                    <td className="px-4 py-3 text-muted">{new Date(p.dataVencimento).toLocaleDateString("pt-PT")}</td>
                    <td className="px-4 py-3 font-medium">€{p.valor}</td>
                    <td className="px-4 py-3 text-muted">{p.metodo ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {p.status !== "pago" && (
                          <button
                            onClick={() => setMarcarPago(p)}
                            className="p-1.5 hover:bg-emerald-50 rounded text-muted hover:text-emerald-600 transition-colors"
                            title="Marcar como pago"
                          >
                            <Check size={16} />
                          </button>
                        )}
                        {p.status === "atrasado" && aluno && (
                          <button
                            onClick={() => setLembrar(aluno.id)}
                            className="p-1.5 hover:bg-accent-soft rounded text-muted hover:text-accent transition-colors"
                            title="Enviar lembrete"
                          >
                            <Send size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <ul className="md:hidden divide-y divide-border">
          {filtrados.map((p) => {
            const aluno = alunos.find((a) => a.id === p.alunoId);
            const plano = planos.find((pl) => pl.id === p.planoId);
            return (
              <li key={p.id} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <Link href={`/alunos/${aluno?.id}`} className="font-medium text-sm hover:text-accent">
                      {aluno?.nome}
                    </Link>
                    <div className="text-xs text-muted truncate">{plano?.nome}</div>
                  </div>
                  <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <div className="text-xs text-muted">
                    €{p.valor} • {new Date(p.dataVencimento).toLocaleDateString("pt-PT")}
                  </div>
                  <div className="flex gap-1">
                    {p.status !== "pago" && (
                      <button
                        onClick={() => setMarcarPago(p)}
                        className="px-2 py-1 text-xs bg-emerald-50 text-emerald-700 rounded transition-colors"
                      >
                        <Check size={14} className="inline" /> Pago
                      </button>
                    )}
                    {p.status === "atrasado" && aluno && (
                      <button
                        onClick={() => setLembrar(aluno.id)}
                        className="px-2 py-1 text-xs bg-accent-soft text-accent rounded transition-colors"
                      >
                        <Send size={14} className="inline" /> Lembrar
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {filtrados.length === 0 && <div className="p-12 text-center text-sm text-muted">Sem pagamentos neste filtro</div>}
      </div>

      <Modal
        open={!!marcarPago}
        onClose={() => setMarcarPago(null)}
        title="Marcar como pago"
        description={marcarPago ? `€${marcarPago.valor} • ${alunos.find((a) => a.id === marcarPago.alunoId)?.nome}` : ""}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMarcarPago(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmarPago}>
              <Check size={14} />
              Confirmar
            </Button>
          </>
        }
      >
        <Field label="Método de pagamento">
          <Select value={metodo} onChange={(e) => setMetodo(e.target.value as NonNullable<Pagamento["metodo"]>)}>
            <option>MBWay</option>
            <option>Transferência</option>
            <option>Dinheiro</option>
            <option>Multibanco</option>
          </Select>
        </Field>
      </Modal>

      <FollowUpModal
        open={!!lembrar}
        onClose={() => setLembrar(null)}
        aluno={alunoLembrar}
        templateInicial="Pagamento em atraso"
      />
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className={`text-xl sm:text-2xl font-semibold ${color} mt-1`}>{value}</div>
    </div>
  );
}
