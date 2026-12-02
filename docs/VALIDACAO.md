# Validação da entrega

Verificações executadas em 17/11/2026.

## Compilação e testes automatizados

- `npm run build`: frontend e backend compilados com sucesso.
- `npm test`: 1 teste de integração da API e 6 testes de interface passaram.
- O teste de API verificou vínculos por IDs, filtros, quatro bimestres, isolamento de notas, respostas 400/404/500, PDF real e releitura do JSON sem reiniciar o servidor.
- Os testes React cobriram o fluxo de entrada ao download, categorias de avisos, bimestres, navegação mensal, dia vazio, saudação em sete telas e recuperação de erro.

## Navegador com API real

- Entrar → Agenda → 16/10/2026 → Exercícios de frações → Baixar PDF: concluído. O navegador confirmou o arquivo `Exercícios_frações.pdf` em Downloads.
- Detalhes confirmados: Bruno Fontes, publicação em 10/10/2026 e prazo em 16/10/2026.
- Filtros: Geral (2), Acadêmicos (2), Eventos (1), Reuniões (1), Todos (6).
- Notas: os quatro bimestres exibiram seus valores correspondentes. O quarto mostrou cinco matérias com “Nota ainda não lançada”.
- Nome alterado no JSON real de Ana Oliveira para Mariana Costa, página recarregada e saudação conferida em Início, Avisos, Agenda, Atividades, Notas, lista de Matemática e detalhes de frações. Nome original restaurado ao final.
- Telas de boas-vindas, painel, detalhes e Agenda inspecionadas visualmente. Agenda e detalhes também conferidos em viewport de 390 × 844; calendário sem transbordamento horizontal.
- PDF renderizado em PNG e inspecionado: conteúdo legível, uma página, sem cortes.

## Limitação da referência

O conector permitiu ler o conteúdo do Canva, mas a página visual exigiu login e as miniaturas retornaram em branco. A navegação e os conteúdos foram aproveitados; a identidade visual é uma interpretação, sem confirmação de reprodução exata.
