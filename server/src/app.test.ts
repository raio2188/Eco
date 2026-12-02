import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, cp, readFile, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp, dataDirectory } from './app.js';

test('API: vínculos, calendário, filtros, notas, perfil recarregável e PDF', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'eco-test-'));
  await cp(dataDirectory, temp, { recursive: true });
  const server = createApp(temp).listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const base = `http://127.0.0.1:${address.port}/api`;
  const get = async (route: string) => { const res = await fetch(base + route); assert.equal(res.status, 200); return res.json(); };
  try {
    assert.equal((await get('/me')).nome, 'Ana Oliveira');
    const subjects = await get('/materias');
    assert.equal(subjects.length, 8);
    const activities = await get('/atividades');
    assert.ok(activities.every((a: any) => subjects.some((m: any) => a.materiaId === m.id)));
    assert.equal((await get('/atividades?data=2026-10-14')).length, 3);
    const day = await get('/atividades?data=2026-10-16');
    const detail = await get('/atividades/fracoes');
    assert.deepEqual(day, [detail]);
    assert.equal(detail.materia.professor, 'Bruno Fontes');
    assert.ok((await get('/atividades?materiaId=matematica')).some((a: any) => a.id === detail.id));
    const pdf = await fetch(`http://127.0.0.1:${address.port}${detail.anexo.url}`);
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers.get('content-type')!, /application\/pdf/);
    assert.match(pdf.headers.get('content-disposition')!, /attachment/);
    assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), '%PDF-');
    for (const category of ['Geral', 'Acadêmicos', 'Eventos', 'Reuniões']) {
      const notices = await get(`/avisos?categoria=${encodeURIComponent(category)}`);
      assert.ok(notices.length > 0);
      assert.ok(notices.every((n: any) => n.categoria === category));
    }
    assert.equal((await get('/avisos?categoria=Todos')).length, 6);
    const terms = [];
    for (const term of [1, 2, 3, 4]) {
      const grades = await get(`/notas?bimestre=${term}`);
      assert.equal(grades.length, 8);
      assert.ok(grades.every((g: any) => g.usuarioId === 'ana' && g.bimestre === term));
      terms.push(grades);
    }
    assert.notEqual(terms[0][0].nota, terms[1][0].nota);
    assert.ok(terms[3].some((g: any) => g.nota === null));
    assert.equal((await fetch(base + '/notas?bimestre=5')).status, 400);
    assert.equal((await fetch(base + '/avisos?categoria=invalida')).status, 400);
    assert.equal((await fetch(base + '/atividades/inexistente')).status, 404);
    assert.equal((await fetch(base + '/atividades/texto/anexo')).status, 404);
    assert.deepEqual(await get('/atividades?data=2026-10-01'), []);
    const users = JSON.parse(await readFile(path.join(temp, 'usuarios.json'), 'utf8'));
    users[0].nome = 'Mariana Costa';
    await writeFile(path.join(temp, 'usuarios.json'), JSON.stringify(users));
    assert.equal((await get('/me')).nome, 'Mariana Costa');
    await writeFile(path.join(temp, 'config.json'), JSON.stringify({ usuarioAtualId: 'pedro' }));
    const otherGrades = await get('/notas?bimestre=1');
    assert.equal(otherGrades[0].usuarioId, 'pedro');
    assert.equal(otherGrades[0].nota, 6.5);
    await writeFile(path.join(temp, 'avisos.json'), 'invalid-json');
    assert.equal((await fetch(base + '/avisos')).status, 500);
  } finally { await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve())); await rm(temp, { recursive: true, force: true }); }
});
