export type Modalidade = "Boxe" | "Kickboxing" | "MMA" | "Jiu-Jitsu" | "Muay Thai";
export type StatusAluno = "ativo" | "inativo" | "trial" | "suspenso";
export type StatusPagamento = "pago" | "pendente" | "atrasado";

export interface Aluno {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  dataNascimento: string;
  modalidade: Modalidade;
  graduacao: string;
  planoId: string;
  status: StatusAluno;
  dataInscricao: string;
  notas?: string;
}

export interface Plano {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  periodicidade: "mensal" | "trimestral" | "anual" | "pack";
  modalidades: Modalidade[] | "todas";
  ativo: boolean;
}

export interface Pagamento {
  id: string;
  alunoId: string;
  planoId: string;
  valor: number;
  dataVencimento: string;
  dataPagamento?: string;
  status: StatusPagamento;
  metodo?: "MBWay" | "Transferência" | "Dinheiro" | "Multibanco";
}

export const planos: Plano[] = [
  {
    id: "p1",
    nome: "Mensal - 1 Modalidade",
    descricao: "Acesso ilimitado a uma modalidade",
    preco: 45,
    periodicidade: "mensal",
    modalidades: ["Boxe"],
    ativo: true,
  },
  {
    id: "p2",
    nome: "Mensal - Ilimitado",
    descricao: "Acesso a todas as modalidades",
    preco: 70,
    periodicidade: "mensal",
    modalidades: "todas",
    ativo: true,
  },
  {
    id: "p3",
    nome: "Pack 10 Aulas",
    descricao: "10 aulas à escolha, válido 3 meses",
    preco: 90,
    periodicidade: "pack",
    modalidades: "todas",
    ativo: true,
  },
  {
    id: "p4",
    nome: "Trial",
    descricao: "Aula experimental gratuita",
    preco: 0,
    periodicidade: "pack",
    modalidades: "todas",
    ativo: true,
  },
  {
    id: "p5",
    nome: "Anual - Ilimitado",
    descricao: "Acesso a todas as modalidades (12 meses)",
    preco: 720,
    periodicidade: "anual",
    modalidades: "todas",
    ativo: true,
  },
];

export const alunos: Aluno[] = [
  {
    id: "a1",
    nome: "Miguel Santos",
    email: "miguel.santos@email.pt",
    telefone: "+351 912 345 678",
    dataNascimento: "1995-03-12",
    modalidade: "Kickboxing",
    graduacao: "Faixa Amarela",
    planoId: "p2",
    status: "ativo",
    dataInscricao: "2025-01-15",
  },
  {
    id: "a2",
    nome: "Ana Pereira",
    email: "ana.p@email.pt",
    telefone: "+351 916 222 333",
    dataNascimento: "1998-07-22",
    modalidade: "Boxe",
    graduacao: "Iniciante",
    planoId: "p1",
    status: "ativo",
    dataInscricao: "2025-03-01",
  },
  {
    id: "a3",
    nome: "Rui Costa",
    email: "rui.costa@email.pt",
    telefone: "+351 933 111 222",
    dataNascimento: "1990-11-05",
    modalidade: "MMA",
    graduacao: "Avançado",
    planoId: "p5",
    status: "ativo",
    dataInscricao: "2024-09-10",
  },
  {
    id: "a4",
    nome: "Sofia Martins",
    email: "sofia.m@email.pt",
    telefone: "+351 925 444 555",
    dataNascimento: "2002-02-18",
    modalidade: "Jiu-Jitsu",
    graduacao: "Faixa Branca",
    planoId: "p2",
    status: "ativo",
    dataInscricao: "2025-04-20",
  },
  {
    id: "a5",
    nome: "Tiago Ferreira",
    email: "tiago.f@email.pt",
    telefone: "+351 961 777 888",
    dataNascimento: "1988-09-30",
    modalidade: "Muay Thai",
    graduacao: "Intermédio",
    planoId: "p3",
    status: "inativo",
    dataInscricao: "2024-05-12",
    notas: "Pausou por lesão no joelho",
  },
  {
    id: "a6",
    nome: "Beatriz Lopes",
    email: "bia.lopes@email.pt",
    telefone: "+351 919 333 444",
    dataNascimento: "2005-12-01",
    modalidade: "Kickboxing",
    graduacao: "Iniciante",
    planoId: "p4",
    status: "trial",
    dataInscricao: "2026-05-20",
  },
  {
    id: "a7",
    nome: "João Almeida",
    email: "joao.a@email.pt",
    telefone: "+351 967 555 666",
    dataNascimento: "1993-06-14",
    modalidade: "Boxe",
    graduacao: "Intermédio",
    planoId: "p2",
    status: "ativo",
    dataInscricao: "2024-11-03",
  },
];

export const pagamentos: Pagamento[] = [
  { id: "pg1", alunoId: "a1", planoId: "p2", valor: 70, dataVencimento: "2026-05-15", dataPagamento: "2026-05-14", status: "pago", metodo: "MBWay" },
  { id: "pg2", alunoId: "a2", planoId: "p1", valor: 45, dataVencimento: "2026-05-01", dataPagamento: "2026-05-02", status: "pago", metodo: "Transferência" },
  { id: "pg3", alunoId: "a3", planoId: "p5", valor: 720, dataVencimento: "2025-09-10", dataPagamento: "2025-09-08", status: "pago", metodo: "Multibanco" },
  { id: "pg4", alunoId: "a4", planoId: "p2", valor: 70, dataVencimento: "2026-05-20", status: "pendente" },
  { id: "pg5", alunoId: "a5", planoId: "p3", valor: 90, dataVencimento: "2026-04-12", status: "atrasado" },
  { id: "pg6", alunoId: "a7", planoId: "p2", valor: 70, dataVencimento: "2026-05-03", status: "atrasado" },
  { id: "pg7", alunoId: "a1", planoId: "p2", valor: 70, dataVencimento: "2026-06-15", status: "pendente" },
];

export interface Aula {
  id: string;
  modalidade: Modalidade;
  treinador: string;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  sala: string;
  capacidade: number;
  inscritos: number;
}

export interface Graduacao {
  id: string;
  alunoId: string;
  graduacao: string;
  data: string;
}

export interface FollowUpEnviado {
  id: string;
  alunoId: string;
  template: string;
  data: string;
  canal: "WhatsApp" | "Email" | "SMS";
}

export const aulas: Aula[] = [
  { id: "au1", modalidade: "Boxe", treinador: "Coach Rui", diaSemana: 1, horaInicio: "18:00", horaFim: "19:00", sala: "Sala 1", capacidade: 15, inscritos: 12 },
  { id: "au2", modalidade: "Boxe", treinador: "Coach Rui", diaSemana: 3, horaInicio: "18:00", horaFim: "19:00", sala: "Sala 1", capacidade: 15, inscritos: 14 },
  { id: "au3", modalidade: "Kickboxing", treinador: "Coach Ana", diaSemana: 1, horaInicio: "19:30", horaFim: "20:30", sala: "Sala 1", capacidade: 20, inscritos: 18 },
  { id: "au4", modalidade: "Kickboxing", treinador: "Coach Ana", diaSemana: 4, horaInicio: "19:30", horaFim: "20:30", sala: "Sala 1", capacidade: 20, inscritos: 15 },
  { id: "au5", modalidade: "MMA", treinador: "Coach Bruno", diaSemana: 2, horaInicio: "20:00", horaFim: "21:30", sala: "Tatame", capacidade: 12, inscritos: 10 },
  { id: "au6", modalidade: "MMA", treinador: "Coach Bruno", diaSemana: 5, horaInicio: "20:00", horaFim: "21:30", sala: "Tatame", capacidade: 12, inscritos: 11 },
  { id: "au7", modalidade: "Jiu-Jitsu", treinador: "Coach Diogo", diaSemana: 2, horaInicio: "18:30", horaFim: "19:45", sala: "Tatame", capacidade: 16, inscritos: 13 },
  { id: "au8", modalidade: "Jiu-Jitsu", treinador: "Coach Diogo", diaSemana: 4, horaInicio: "18:30", horaFim: "19:45", sala: "Tatame", capacidade: 16, inscritos: 14 },
  { id: "au9", modalidade: "Muay Thai", treinador: "Coach Ricardo", diaSemana: 3, horaInicio: "20:00", horaFim: "21:00", sala: "Sala 1", capacidade: 18, inscritos: 9 },
  { id: "au10", modalidade: "Muay Thai", treinador: "Coach Ricardo", diaSemana: 6, horaInicio: "10:00", horaFim: "11:30", sala: "Sala 1", capacidade: 18, inscritos: 12 },
  { id: "au11", modalidade: "Boxe", treinador: "Coach Rui", diaSemana: 6, horaInicio: "09:00", horaFim: "10:00", sala: "Sala 1", capacidade: 15, inscritos: 8 },
];

export const graduacoes: Graduacao[] = [
  { id: "g1", alunoId: "a1", graduacao: "Iniciante", data: "2025-01-15" },
  { id: "g2", alunoId: "a1", graduacao: "Faixa Branca", data: "2025-06-10" },
  { id: "g3", alunoId: "a1", graduacao: "Faixa Amarela", data: "2025-12-05" },
  { id: "g4", alunoId: "a3", graduacao: "Iniciante", data: "2024-09-10" },
  { id: "g5", alunoId: "a3", graduacao: "Intermédio", data: "2025-04-22" },
  { id: "g6", alunoId: "a3", graduacao: "Avançado", data: "2025-11-18" },
];

export const followUpsEnviados: FollowUpEnviado[] = [
  { id: "fe1", alunoId: "a1", template: "Boas-vindas", data: "2025-01-15", canal: "WhatsApp" },
  { id: "fe2", alunoId: "a1", template: "Parabéns", data: "2026-03-12", canal: "WhatsApp" },
  { id: "fe3", alunoId: "a5", template: "Retorno após ausência", data: "2026-04-20", canal: "Email" },
  { id: "fe4", alunoId: "a6", template: "Boas-vindas", data: "2026-05-20", canal: "WhatsApp" },
];

export interface OpcaoVotacao {
  id: string;
  modalidade: Modalidade;
  hora: string;
  treinador: string;
  sala: string;
  capacidade: number;
}

export interface Confirmacao {
  alunoId: string;
  opcaoId: string;
  dataVoto: string;
  presente?: boolean;
}

export interface SessaoVotacao {
  id: string;
  data: string;
  enviadoEm: string;
  status: "rascunho" | "enviada" | "encerrada";
  opcoes: OpcaoVotacao[];
  destinatariosIds: string[];
  confirmacoes: Confirmacao[];
}

export const sessoesVotacao: SessaoVotacao[] = [
  {
    id: "sv1",
    data: "2026-05-24",
    enviadoEm: "2026-05-24T07:30:00",
    status: "enviada",
    opcoes: [
      { id: "ov1", modalidade: "Boxe", hora: "09:00", treinador: "Coach Rui", sala: "Sala 1", capacidade: 15 },
      { id: "ov2", modalidade: "Kickboxing", hora: "10:30", treinador: "Coach Ana", sala: "Sala 1", capacidade: 20 },
      { id: "ov3", modalidade: "MMA", hora: "19:00", treinador: "Coach Bruno", sala: "Tatame", capacidade: 12 },
      { id: "ov4", modalidade: "Muay Thai", hora: "20:30", treinador: "Coach Ricardo", sala: "Sala 1", capacidade: 18 },
    ],
    destinatariosIds: ["a1", "a2", "a3", "a4", "a6", "a7"],
    confirmacoes: [
      { alunoId: "a1", opcaoId: "ov2", dataVoto: "2026-05-24T08:12:00" },
      { alunoId: "a2", opcaoId: "ov1", dataVoto: "2026-05-24T08:05:00" },
      { alunoId: "a3", opcaoId: "ov3", dataVoto: "2026-05-24T09:30:00" },
      { alunoId: "a4", opcaoId: "ov2", dataVoto: "2026-05-24T08:45:00" },
      { alunoId: "a7", opcaoId: "ov4", dataVoto: "2026-05-24T10:15:00" },
    ],
  },
  {
    id: "sv2",
    data: "2026-05-23",
    enviadoEm: "2026-05-23T07:30:00",
    status: "encerrada",
    opcoes: [
      { id: "ov5", modalidade: "Boxe", hora: "09:00", treinador: "Coach Rui", sala: "Sala 1", capacidade: 15 },
      { id: "ov6", modalidade: "Jiu-Jitsu", hora: "18:30", treinador: "Coach Diogo", sala: "Tatame", capacidade: 16 },
      { id: "ov7", modalidade: "Muay Thai", hora: "20:00", treinador: "Coach Ricardo", sala: "Sala 1", capacidade: 18 },
    ],
    destinatariosIds: ["a1", "a2", "a3", "a4", "a6", "a7"],
    confirmacoes: [
      { alunoId: "a1", opcaoId: "ov6", dataVoto: "2026-05-23T08:00:00", presente: true },
      { alunoId: "a2", opcaoId: "ov5", dataVoto: "2026-05-23T08:30:00", presente: true },
      { alunoId: "a4", opcaoId: "ov6", dataVoto: "2026-05-23T09:00:00", presente: false },
      { alunoId: "a7", opcaoId: "ov7", dataVoto: "2026-05-23T11:20:00", presente: true },
    ],
  },
];

export const followUpTemplates = [
  {
    id: "ft1",
    nome: "Boas-vindas",
    descricao: "Mensagem inicial para novo aluno",
    mensagem: "Olá {{nome}}! 🥊 Bem-vindo(a) à família Chutebox Algarve! Estamos super entusiasmados por te ter connosco no {{modalidade}}. Qualquer dúvida estamos cá para ajudar. Vamos treinar!",
  },
  {
    id: "ft2",
    nome: "Pagamento em atraso",
    descricao: "Lembrete amigável de mensalidade",
    mensagem: "Olá {{nome}}, esperamos que esteja tudo bem! Notámos que a mensalidade está em atraso. Podes regularizar quando puderes? Se houver algo que possamos ajudar, avisa. Obrigado!",
  },
  {
    id: "ft3",
    nome: "Parabéns",
    descricao: "Mensagem de aniversário",
    mensagem: "Parabéns, {{nome}}! 🎂 Toda a equipa da Chutebox Algarve te deseja um excelente dia. Que este novo ano traga muita energia e bons treinos!",
  },
  {
    id: "ft4",
    nome: "Retorno após ausência",
    descricao: "Reativar aluno inativo",
    mensagem: "Olá {{nome}}! Há algum tempo que não te vemos no ginásio e fazes falta cá. Está tudo bem? Quando quiseres voltar à {{modalidade}}, estamos à tua espera com aulas adaptadas ao teu ritmo.",
  },
  {
    id: "ft5",
    nome: "Renovação",
    descricao: "Próximo da data de renovação",
    mensagem: "Olá {{nome}}! A tua mensalidade está prestes a renovar. Tudo certo da tua parte? Se preferires alterar o plano, avisa-nos antes do dia {{data}}.",
  },
  {
    id: "ft6",
    nome: "Conversão de trial",
    descricao: "Após aula experimental",
    mensagem: "Olá {{nome}}! Como foi a experiência? Esperamos que tenhas gostado da aula de {{modalidade}}. Se quiseres continuar, temos planos a partir de €45/mês. Conta connosco!",
  },
];
