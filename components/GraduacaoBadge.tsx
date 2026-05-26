const cores: Record<string, { bg: string; border: string; text: string; dot: string }> = {
  Iniciante: { bg: "bg-slate-100", border: "border-slate-300", text: "text-slate-700", dot: "bg-slate-400" },
  "Faixa Branca": { bg: "bg-white", border: "border-slate-300", text: "text-slate-700", dot: "bg-white border border-slate-400" },
  "Faixa Amarela": { bg: "bg-amber-50", border: "border-amber-300", text: "text-amber-800", dot: "bg-amber-400" },
  "Faixa Laranja": { bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-800", dot: "bg-orange-500" },
  Intermédio: { bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-800", dot: "bg-orange-500" },
  "Faixa Verde": { bg: "bg-emerald-50", border: "border-emerald-300", text: "text-emerald-800", dot: "bg-emerald-500" },
  "Faixa Azul": { bg: "bg-blue-50", border: "border-blue-300", text: "text-blue-800", dot: "bg-blue-500" },
  "Faixa Roxa": { bg: "bg-purple-50", border: "border-purple-300", text: "text-purple-800", dot: "bg-purple-500" },
  "Faixa Castanha": { bg: "bg-amber-100", border: "border-amber-700", text: "text-amber-900", dot: "bg-amber-700" },
  Avançado: { bg: "bg-slate-900", border: "border-slate-900", text: "text-white", dot: "bg-red-500" },
  "Faixa Preta": { bg: "bg-slate-900", border: "border-slate-900", text: "text-white", dot: "bg-red-500" },
};

const fallback = { bg: "bg-slate-100", border: "border-slate-300", text: "text-slate-700", dot: "bg-slate-400" };

export function GraduacaoBadge({ graduacao, size = "md" }: { graduacao: string; size?: "sm" | "md" }) {
  const cor = cores[graduacao] ?? fallback;
  const padding = size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs";
  return (
    <span
      className={`inline-flex items-center gap-1.5 ${padding} font-medium rounded-full border ${cor.bg} ${cor.border} ${cor.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cor.dot}`} />
      {graduacao}
    </span>
  );
}
