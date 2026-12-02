# ECO — Educação, Conexão e Organização

Portal escolar responsivo em português do Brasil, com React + TypeScript + Vite no frontend e Node.js + TypeScript + Express no backend. Os dados fictícios ficam em arquivos JSON; não há banco de dados, cadastro nem autenticação real.

## Instalar e executar

Requisitos: **Node.js 22.12+ (ou Node.js 24 LTS)** e npm.

Na raiz do projeto:

```sh
npm install
npm run dev
```

- Portal: http://127.0.0.1:5173
- API: http://127.0.0.1:3001/api/me

O comando inicia frontend e backend juntos. O Vite encaminha `/api` ao Express, inclusive os downloads. Encerre com `Ctrl+C`. As portas 5173 e 3001 devem estar disponíveis.

Para compilar e executar a versão de produção local:

```sh
npm run build
npm start
```

Abra http://127.0.0.1:3001. O Express serve o frontend compilado, a API e as rotas internas da aplicação. Não basta abrir `index.html` diretamente no navegador.

Os workspaces também podem ser executados separadamente: `npm run dev -w frontend` e `npm run dev -w server`. A variável `PORT` altera a porta do Express; nesse caso, ajuste também o proxy em `frontend/vite.config.ts` para desenvolvimento.

## Estrutura

```text
frontend/
  src/                 componentes, rotas, estilos, cliente REST e testes
  public/              ícone local
  vite.config.ts       proxy /api e configuração dos testes
server/
  src/                 API Express e testes de integração
  data/
    config.json        ID do usuário atual da demonstração
    usuarios.json      perfis e IDs das matérias
    materias.json      matérias, professores e identidade dos cards
    atividades.json    registro único das atividades e seus anexos
    avisos.json        comunicados e categorias
    notas.json         notas por usuário, matéria e bimestre
  files/               PDF de exemplo, já incluído
  create-demo-pdf.py    regenerador opcional do PDF
```

## Dados e perfil

`server/data/config.json` define `usuarioAtualId: "ana"`. `GET /api/me` retorna o perfil correspondente, incluindo `id`, `nome`, `turma` e `materiaIds`. O frontend busca esse perfil ao entrar em qualquer rota interna e o compartilha pelo contexto do layout. A saudação usa o primeiro termo de `nome`.

Para experimentar a mudança da saudação:

1. Altere somente `nome` de Ana em `server/data/usuarios.json`, por exemplo para `Mariana Costa`, e salve.
2. Recarregue a página do portal. Não é necessário reiniciar o backend: cada requisição relê os JSONs.
3. Navegue por Início, Agenda, Atividades, lista da matéria, detalhes, Avisos e Notas. Todos os cabeçalhos devem exibir `Olá, Mariana!`.
4. Restaure `Ana Oliveira` quando terminar.

Também existe o usuário `pedro` para demonstrar a separação de notas por ID. Troque `usuarioAtualId` em `config.json` para selecioná-lo e recarregue o portal. Ele tem uma nota de Matemática no primeiro bimestre; as demais aparecem como não lançadas.

Atividades são relacionadas às matérias por `materiaId`; as matérias do usuário são definidas por `materiaIds`. As notas usam `usuarioId`, `materiaId` e `bimestre`. Cada atividade é cadastrada uma única vez: a Agenda usa `prazo` para determinar o dia; lista e detalhes utilizam o mesmo `id`. As contagens dos cards são calculadas a partir dos registros retornados pela API.

Datas são armazenadas como `aaaa-mm-dd` e exibidas como `dd/mm/aaaa`, sem conversão UTC que possa deslocar o dia. A Agenda começa em outubro de 2026, selecionando o dia 14. Existem três atividades em 14/10 e **Exercícios de frações** em **16/10/2026**.

## Endpoints REST

| Método e rota | Resultado |
| --- | --- |
| `GET /api/me` | Perfil atual configurado no backend |
| `GET /api/materias` | Matérias vinculadas ao usuário atual |
| `GET /api/atividades` | Atividades das matérias do usuário, ordenadas por prazo |
| `GET /api/atividades?materiaId=matematica` | Atividades de uma matéria |
| `GET /api/atividades?data=2026-10-16` | Atividades com prazo naquela data |
| `GET /api/atividades/:id` | Detalhes, matéria, professor e link do anexo |
| `GET /api/atividades/:id/anexo` | Download do anexo local com `Content-Disposition: attachment` |
| `GET /api/avisos?categoria=Todos` | Mural; também aceita Geral, Acadêmicos, Eventos e Reuniões |
| `GET /api/notas?bimestre=1` | Notas do usuário atual, uma linha por matéria, com `null` quando ausentes |

Use URL encoding para parâmetros acentuados. Categorias e bimestres inválidos retornam 400, recursos desconhecidos retornam 404 e falhas na leitura dos dados retornam 500 com mensagem JSON. Os dados da API têm `Cache-Control: no-store`. Os anexos são restritos a arquivos da pasta `server/files/`.

## Verificação

```sh
npm test
npm run build
```

Os testes de API utilizam uma cópia temporária dos JSONs, iniciam um Express real em uma porta livre e verificam os vínculos, datas, filtros, quatro bimestres, isolamento por usuário, PDF, erros e atualização do nome sem reiniciar o servidor. Os testes React simulam a navegação, o download, os filtros, o calendário, os bimestres, a saudação compartilhada e a recuperação após falha da API.

Roteiro manual:

1. **Entrar → Agenda → 16/10/2026 → Exercícios de frações → Baixar PDF**. Confira Bruno Fontes, publicação em 10/10/2026 e prazo em 16/10/2026.
2. Na Agenda, navegue entre meses, selecione 14/10 e uma data sem atividade.
3. Em Atividades, entre em Matemática e confira a mesma atividade e a contagem de três registros.
4. Em Avisos, experimente os cinco filtros e confira o selo Urgente em Alteração de horário.
5. Em Notas, alterne os quatro bimestres; no quarto, algumas matérias ainda não têm nota.
6. Altere o nome conforme o procedimento acima, recarregue e percorra todas as telas internas.
7. Confira a navegação e os cards em telas estreitas. Pare a API e recarregue para conferir o feedback de erro; reinicie e escolha Tentar novamente.

O PDF de exemplo já está pronto e não exige Python para executar o portal. Para regenerá-lo opcionalmente: instale `reportlab` e execute `python server/create-demo-pdf.py`.

## Referência visual e limites da demonstração

A estrutura de navegação, os textos, as telas e a atividade de frações foram baseados no [protótipo do Canva](https://www.canva.com/design/DAHZM97IPik/Beap8-5k1eskoMm0Jhvv7A/edit), cujo conteúdo pôde ser lido pelo conector. A página visual exigiu login e as miniaturas disponíveis estavam em branco, portanto não foi possível verificar fidelidade exata de cores, fontes e posicionamento. A implementação adota tons verdes suaves, cards arredondados e navegação responsiva. As ilustrações são vetoriais locais; as fontes DM Sans e Manrope são opcionais via Google Fonts, com fallback para fontes do sistema caso a rede esteja indisponível.

O exemplo não implementa autenticação, autorização de produção ou edição de notas. Mantenha-o como demonstração local com dados fictícios. Nenhuma chave ou serviço pago é necessário.
