export type User = {
  id: string;
  nome: string;
  turma: string;
  materiaIds: string[];
};
export type Subject = {
  id: string;
  nome: string;
  professor: string;
  cor: string;
  icone: string;
};
export type Activity = {
  id: string;
  materiaId: string;
  materia: Subject;
  titulo: string;
  tipo: string;
  publicacao: string;
  prazo: string;
  descricao: string;
  instrucoes: string[];
  anexo: { nome: string; url: string } | null;
};
export type Notice = {
  id: string;
  titulo: string;
  categoria: string;
  urgente: boolean;
  data: string;
  texto: string;
};
export type Grade = {
  materia: Subject;
  usuarioId: string;
  bimestre: number;
  nota: number | null;
};
