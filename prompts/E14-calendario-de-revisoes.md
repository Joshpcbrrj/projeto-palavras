# PROMPT E14 — Calendário de revisões: o que revisar hoje e nos próximos dias

- [ ] Feito

```txt
Escopo: um calendário das revisões dos Cadernos abertos na visita, numa tela própria, com o atalho na tela inicial (a faixa "Calendário de revisões" da demo da E13, logo abaixo dos três cartões) e no card "Cadernos abertos" da tela Revisar. Mostra o que revisar hoje (com as atrasadas) e nos dias seguintes, e leva da lição no calendário à revisão dela. Fica para depois: a fila do dia com tempo estimado, limite e meta (Prompt 81); o arquivo .ics para o calendário do sistema (Prompt 58); avisos com o app fechado (Prompts 58 e 61); adiar lições e modo férias (Prompt 83); o jardim (Prompt 74).

Contexto: Projeto SkillHNotes, etapa E14 da série E (Decisão 48). Decisão 74 (b) (pedido do dono do projeto durante a E12, 12/12/2026). O app já sabe a próxima revisão de cada lição (`dataRevisao`, calculada por `nextReviewByMode`, js/study/review-mode.js) e a fila de hoje de um Caderno (`lessonQueue`, js/study/lesson-review-flow.js); o card "Cadernos abertos" mostra a próxima data de cada Caderno (`openNotebookSummary`, js/study/open-notebooks.js). Falta ver tudo junto, dia a dia. Decisões 9, 44 (vários Cadernos), 50, 53 (só as lições marcadas "Estudar esta lição", de Cadernos com modo de revisão, entram na revisão, na fila e no jardim) e a regra "Dados do usuário" do CLAUDE.md: o calendário é calculado dos Cadernos abertos na visita, e nada é guardado no navegador. Ler o relatório do PR da E13.
Origem: pedido do dono do projeto, 12/12/2026: "Na tela de abertura do caderno, eu quero que tenha um atalho para o calendário do app, para que o usuário tenha uma visão do que precisa revisar no dia e nos dias seguintes também." Depende da E13.

Tarefa: Dar à pessoa uma visão do que revisar hoje e nos próximos dias, em todos os Cadernos abertos, a um clique da tela inicial.

## 1. Pré-condições
- A E13 e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Abrir a demo da E13 (prompts/planejamento/saidas/E13-tela-inicial-demo.png), com a faixa do calendário. Antes de codificar a tela do calendário, gerar uma demo dela (imagem, como a da E13) e parar para a aprovação do dono do projeto.
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão.

## 2. Levantamento antes de editar
- js/study/review-mode.js (`reviewMode`, `inReview`, `reviewLessons`, `isKeepsake`, `nextReviewByMode`), js/study/lesson-review-flow.js (`lessonQueue`, `lessonStudyParams`), js/study/lesson-review.js e js/config.js (`REVIEW_STEPS`).
- js/study/open-notebooks.js (o estado dos Cadernos abertos, `openNotebookSummary`) e js/ui/openNotebooks.js (onde esse estado vive durante a visita e como o card abre a revisão de uma lição).
- O módulo da tela inicial da E13 (js/screens/MenuScreen.js e o módulo puro dela em js/study/), js/core/nav.js (`ROUTES`) e o roteador.
- Como o app trata o dia local (a data de hoje sem fuso, as funções de data que o `lessonQueue` e o PDF usam, `formatLongDate`), para o calendário usar a mesma regra.
- Prompts 58, 74, 81 e 83: o que cada um vai acrescentar, para a E14 não fazer o trabalho deles e deixar o módulo pronto para eles usarem.
- Regra 68(d): o cálculo (as lições de cada dia) num módulo puro novo (por exemplo, js/study/review-calendar.js), e a tela em js/screens/ com as partes em js/ui/, sem aumentar o js/ui/openNotebooks.js.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. O que muda (Decisão 74b)
### 3.1 O cálculo (módulo puro)
- **Decidido:** entram só as lições em revisão (`inReview`: marcadas "Estudar esta lição", de Cadernos com modo de revisão); Cadernos de recordação (`isKeepsake`) e lições fora da revisão não aparecem.
- **Decidido:** cada lição aparece no dia da `dataRevisao`. As atrasadas (data antes de hoje) aparecem em "Hoje", marcadas como atrasadas, com os dias de atraso.
- **Decidido:** o resultado é por dia e, dentro do dia, por Caderno (título, tipo e formato do arquivo aberto) e por lição (número, título e tipo). Uma função dá também o resumo (hoje, atrasadas, amanhã, próximos 7 dias) para a faixa da tela inicial.
- **Decidido:** depois de revisar uma lição na visita, o calendário mostra a data nova sem recarregar (é calculado do estado aberto, não de uma cópia).
- O módulo não depende do DOM e recebe "hoje" como parâmetro, como o `lessonQueue`, para os testes.

### 3.2 A faixa na tela inicial
- **Decidido:** como na demo: ícone, "Calendário de revisões", o resumo ("Hoje: 3 lições (1 atrasada) · Amanhã: 2 · Próximos 7 dias: 9"), os 7 dias com o número de cada um (hoje destacado, sem depender só da cor: borda e o texto "Hoje") e "Abrir calendário →". Cada dia é um botão que abre o calendário nesse dia.
- **Decidido:** sem nenhum Caderno aberto, a faixa diz "Abra seus Cadernos para ver as revisões" e leva ao "Abrir Caderno" da E13; com Cadernos abertos sem nada para revisar, diz que não há revisões nos próximos 7 dias e mostra a próxima data, se houver.

### 3.3 A tela do calendário
- **Decidido:** rota nova (por exemplo, `#/calendario`), com "Voltar ao início".
- **Decidido:** duas vistas: "Próximos dias" (lista de hoje, com as atrasadas no alto, e dos dias seguintes) e "Mês" (grade do mês com o número de lições em cada dia, navegável por mês, e a lista do dia escolhido embaixo). A primeira é a padrão no celular.
- **Decidido:** cada lição tem "Revisar" (só hoje e nas atrasadas), que abre a revisão da lição como o card "Cadernos abertos" já faz; nos dias futuros, a lição aparece só para consulta.
- **Decidido:** filtro por Caderno (todos ou um), quando há mais de um aberto.
- **Decidido:** os nomes dos dias e dos meses seguem o idioma da interface (`Intl.DateTimeFormat`), e a semana começa no dia do idioma, quando o navegador informar; senão, no domingo.
- **Analisar e propor no plano:** se a grade do mês mostra os pontos por Caderno (cor e letra), e o limite de lições listadas por dia antes de "mais N".

### 3.4 Atalho no card "Cadernos abertos"
- **Decidido:** o card "Cadernos abertos" da tela Revisar ganha "Calendário de revisões" ao lado das ações do Caderno, que abre o calendário filtrado por aquele Caderno.

## 4. Estilo e acessibilidade
- Tokens de css/base.css (claro e escuro); o visual definitivo é do Prompt 43.
- A grade do mês é uma tabela com cabeçalho dos dias da semana; cada dia diz por extenso a data e o número de lições para o leitor de tela ("12 de dezembro, 3 lições, 1 atrasada"); navegação pelo teclado entre os dias (setas) e foco visível; o dia de hoje tem `aria-current="date"`.
- No celular, a faixa da tela inicial mostra o resumo e os 7 dias com rolagem horizontal, sem cortar texto em 320 px.

## 5. Textos nos 8 idiomas
A faixa, a tela, as vistas, os estados vazios, "atrasada", "Revisar" e o filtro, com o teste de paridade. Plural certo em cada idioma ("1 lição", "3 lições").

## 6. Testes (os dois lados de cada condição)
- Módulo: lição em revisão entra, fora da revisão não; Caderno de recordação não entra; atrasada vai para hoje com os dias de atraso; dias sem lição; vários Cadernos no mesmo dia; troca de mês e de ano; o resumo de 7 dias; a data nova depois de revisar; o "hoje" passado por parâmetro (fuso e virada do dia).
- Faixa: sem Caderno aberto, sem revisão nos 7 dias e com revisões; o clique num dia abre o calendário nesse dia.
- Tela: as duas vistas, o filtro, "Revisar" só hoje e nas atrasadas, o "Voltar".
- Card: o atalho abre o calendário filtrado pelo Caderno.
- Ponta a ponta com o axe, no computador e no celular: abrir dois Cadernos com revisões em dias diferentes, ver a faixa na tela inicial, abrir o calendário, trocar de vista e de mês, revisar uma lição de hoje e ver a data nova no calendário. A cobertura não cai.

## 7. Critérios de aceitação
- Da tela inicial, a pessoa vê quantas lições tem hoje e nos próximos dias e chega ao calendário com um clique.
- O calendário mostra só as lições em revisão dos Cadernos abertos, e as mesmas regras de toda parte (Decisão 53).
- Nada é guardado no navegador: fechar a aba apaga o calendário junto com os Cadernos abertos.

## 8. Parar e perguntar
- A demo da tela do calendário, antes de codificar.
- Os itens "Analisar e propor no plano" do item 3.
- Qualquer campo novo no Caderno ou no progresso (a E14 não muda formato).
- Qualquer coisa guardada no navegador, notificação ou aviso com o app fechado.
- Ideias novas vão para o relatório (por exemplo, o .ics do Prompt 58 a partir da mesma função).

## 9. Documentação
README.md (o calendário), docs/ARQUITETURA.md (módulo e rota novos), o "Ajuste" nos Prompts 58, 74, 81 e 83 (o módulo do calendário já existe e eles o reaproveitam) e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a etapa mexe com `--project=webkit --repeat-each=5`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): abrir Cadernos em PDF, EPUB e JSON com revisões em dias diferentes, um de recordação e um sem Caderno aberto; conferir a faixa, as duas vistas e a revisão de uma lição.

## Git
- Branch: `feat/calendario-de-revisoes`.
- Commit: `feat: review calendar for the open notebooks, with a shortcut on the home screen`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
A faixa e a tela (capturas), as escolhas do item 3, testes (com números), cobertura e o que muda para os Prompts 58, 74, 81 e 83 e para a E15 e a E16.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
