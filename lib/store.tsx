"use client";

import { createContext, useContext, useEffect, useReducer, ReactNode } from "react";
import {
  alunos as alunosSeed,
  pagamentos as pagamentosSeed,
  planos as planosSeed,
  aulas as aulasSeed,
  sessoesVotacao as sessoesSeed,
  graduacoes as graduacoesSeed,
  followUpsEnviados as followUpsSeed,
  followUpTemplates,
  Aluno,
  Pagamento,
  Plano,
  Aula,
  SessaoVotacao,
  Graduacao,
  FollowUpEnviado,
  StatusPagamento,
} from "./mock-data";

interface State {
  alunos: Aluno[];
  pagamentos: Pagamento[];
  planos: Plano[];
  aulas: Aula[];
  sessoes: SessaoVotacao[];
  graduacoes: Graduacao[];
  followUps: FollowUpEnviado[];
  webhookUrl: string;
  academiaNome: string;
}

type Action =
  | { type: "addAluno"; payload: Omit<Aluno, "id"> }
  | { type: "updateAluno"; payload: Aluno }
  | { type: "removeAluno"; payload: string }
  | { type: "addPagamento"; payload: Omit<Pagamento, "id"> }
  | { type: "marcarPago"; payload: { id: string; metodo: Pagamento["metodo"] } }
  | { type: "addPlano"; payload: Omit<Plano, "id"> }
  | { type: "addSessao"; payload: Omit<SessaoVotacao, "id"> }
  | { type: "marcarPresenca"; payload: { sessaoId: string; alunoId: string; presente: boolean } }
  | { type: "addConfirmacao"; payload: { sessaoId: string; alunoId: string; opcaoId: string } }
  | { type: "addFollowUp"; payload: Omit<FollowUpEnviado, "id"> }
  | { type: "setWebhook"; payload: string }
  | { type: "setNome"; payload: string }
  | { type: "reset" }
  | { type: "hydrate"; payload: State };

const initial: State = {
  alunos: alunosSeed,
  pagamentos: pagamentosSeed,
  planos: planosSeed,
  aulas: aulasSeed,
  sessoes: sessoesSeed,
  graduacoes: graduacoesSeed,
  followUps: followUpsSeed,
  webhookUrl: "",
  academiaNome: "Chutebox Algarve",
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate":
      return action.payload;
    case "addAluno":
      return { ...state, alunos: [...state.alunos, { ...action.payload, id: `a${Date.now()}` }] };
    case "updateAluno":
      return { ...state, alunos: state.alunos.map((a) => (a.id === action.payload.id ? action.payload : a)) };
    case "removeAluno":
      return {
        ...state,
        alunos: state.alunos.filter((a) => a.id !== action.payload),
        pagamentos: state.pagamentos.filter((p) => p.alunoId !== action.payload),
      };
    case "addPagamento":
      return { ...state, pagamentos: [...state.pagamentos, { ...action.payload, id: `pg${Date.now()}` }] };
    case "marcarPago":
      return {
        ...state,
        pagamentos: state.pagamentos.map((p) =>
          p.id === action.payload.id
            ? { ...p, status: "pago" as StatusPagamento, dataPagamento: new Date().toISOString().slice(0, 10), metodo: action.payload.metodo }
            : p,
        ),
      };
    case "addPlano":
      return { ...state, planos: [...state.planos, { ...action.payload, id: `p${Date.now()}` }] };
    case "addSessao":
      return { ...state, sessoes: [...state.sessoes, { ...action.payload, id: `sv${Date.now()}` }] };
    case "marcarPresenca":
      return {
        ...state,
        sessoes: state.sessoes.map((s) =>
          s.id === action.payload.sessaoId
            ? {
                ...s,
                confirmacoes: s.confirmacoes.map((c) =>
                  c.alunoId === action.payload.alunoId ? { ...c, presente: action.payload.presente } : c,
                ),
              }
            : s,
        ),
      };
    case "addConfirmacao":
      return {
        ...state,
        sessoes: state.sessoes.map((s) =>
          s.id === action.payload.sessaoId
            ? {
                ...s,
                confirmacoes: [
                  ...s.confirmacoes.filter((c) => c.alunoId !== action.payload.alunoId),
                  { alunoId: action.payload.alunoId, opcaoId: action.payload.opcaoId, dataVoto: new Date().toISOString() },
                ],
              }
            : s,
        ),
      };
    case "addFollowUp":
      return { ...state, followUps: [...state.followUps, { ...action.payload, id: `fe${Date.now()}` }] };
    case "setWebhook":
      return { ...state, webhookUrl: action.payload };
    case "setNome":
      return { ...state, academiaNome: action.payload };
    case "reset":
      return initial;
    default:
      return state;
  }
}

const StoreContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

const STORAGE_KEY = "chutebox-state-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", payload: JSON.parse(raw) });
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore precisa estar dentro de StoreProvider");
  return ctx;
}

export { followUpTemplates };
