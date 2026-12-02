import express, { type ErrorRequestHandler } from 'express';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const dataDirectory = fileURLToPath(new URL('../data/', import.meta.url));
type User = { id: string; nome: string; turma: string; materiaIds: string[] };
type Subject = { id: string; nome: string; professor: string; cor: string; icone: string };
type Activity = { id: string; materiaId: string; titulo: string; tipo: string; publicacao: string; prazo: string; descricao: string; instrucoes: string[]; anexo?: { nome: string; arquivo: string } };
type Notice = { id: string; titulo: string; categoria: string; urgente: boolean; data: string; texto: string };
type Grade = { id: string; usuarioId: string; materiaId: string; bimestre: number; nota: number };
export function createApp(dataDir = dataDirectory) {
  const app = express();
  const read = async <T,>(name: string): Promise<T> => JSON.parse((await readFile(path.join(dataDir, name + '.json'), 'utf8')).replace(/^\uFEFF/, ''));
  const current = async () => {
    const config = await read<{ usuarioAtualId: string }>('config');
    const user = (await read<User[]>('usuarios')).find(u => u.id === config.usuarioAtualId);
    if (!user) throw new Error('Perfil de demonstração não encontrado.');
    return user;
  };
  const subjects = async () => { const user = await current(); return (await read<Subject[]>('materias')).filter(m => user.materiaIds.includes(m.id)); };
  const activities = async () => {
    const list = await subjects();
    return (await read<Activity[]>('atividades')).filter(a => list.some(m => m.id === a.materiaId)).map(a => ({ ...a, materia: list.find(m => m.id === a.materiaId)!, anexo: a.anexo ? { nome: a.anexo.nome, url: `/api/atividades/${a.id}/anexo` } : null })).sort((a, b) => a.prazo.localeCompare(b.prazo));
  };
  app.disable('x-powered-by');
  app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.get('/api/me', async (_req, res) => res.json(await current()));
  app.get('/api/materias', async (_req, res) => res.json(await subjects()));
  app.get('/api/atividades', async (req, res) => {
    let list = await activities();
    if (req.query.materiaId) list = list.filter(a => a.materiaId === req.query.materiaId);
    if (req.query.data) list = list.filter(a => a.prazo === req.query.data);
    res.json(list);
  });
  app.get('/api/atividades/:id', async (req, res) => {
    const activity = (await activities()).find(a => a.id === req.params.id);
    if (!activity) return res.status(404).json({ mensagem: 'Atividade não encontrada.' });
    res.json(activity);
  });
  app.get('/api/atividades/:id/anexo', async (req, res, next) => {
    if (!(await activities()).some(a => a.id === req.params.id)) return res.status(404).json({ mensagem: 'Atividade não encontrada.' });
    const activity = (await read<Activity[]>('atividades')).find(a => a.id === req.params.id);
    if (!activity?.anexo) return res.status(404).json({ mensagem: 'Anexo não encontrado.' });
    res.download(path.basename(activity.anexo.arquivo), activity.anexo.nome, { root: fileURLToPath(new URL('../files/', import.meta.url)) }, err => { if (err) next(err); });
  });
  app.get('/api/avisos', async (req, res) => {
    const list = await read<Notice[]>('avisos');
    const category = req.query.categoria;
    if (category && !['Todos', 'Geral', 'Acadêmicos', 'Eventos', 'Reuniões'].includes(String(category))) return res.status(400).json({ mensagem: 'Categoria inválida.' });
    res.json(list.filter(n => !category || category === 'Todos' || n.categoria === category));
  });
  app.get('/api/notas', async (req, res) => {
    const bimestre = Number(req.query.bimestre ?? 1);
    if (![1, 2, 3, 4].includes(bimestre)) return res.status(400).json({ mensagem: 'Escolha um bimestre entre 1 e 4.' });
    const user = await current();
    const grades = await read<Grade[]>('notas');
    res.json((await subjects()).map(materia => ({ materia, usuarioId: user.id, bimestre, nota: grades.find(n => n.usuarioId === user.id && n.materiaId === materia.id && n.bimestre === bimestre)?.nota ?? null })));
  });
  app.use('/api', (_req, res) => res.status(404).json({ mensagem: 'Endpoint não encontrado.' }));
  const frontend = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
  app.use(express.static(frontend));
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(frontend, 'index.html')));
  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error('Erro ao atender requisição:', err.message);
    if (!res.headersSent) res.status(500).json({ mensagem: 'Não foi possível carregar os dados. Tente novamente.' });
  };
  app.use(errorHandler);
  return app;
}
