# PROMPT 4 — Calendário de revisões: o que revisar hoje e nos próximos dias

**Critério da revisão de qualidade (Decisão 94)** — Conferir virada de dia local e Caderno sem revisão. Preservar a mesma função de datas para 44 e 66.

- [ ] Feito

```txt
Escopo: um calendário das revisões dos Cadernos abertos na visita, numa tela própria, com a faixa em "Continuar", na tela inicial (Decisão 80c: aparece quando há Caderno aberto), e o atalho no card "Cadernos abertos" da tela Revisar. Mostra o que revisar hoje (com os atrasados) e nos dias seguintes, e leva do conteúdo no calendário à revisão dele. Fica para depois: a fila do dia com tempo estimado, limite e meta (Prompt 66); o arquivo .ics para o calendário do sistema (Prompt 44); avisos com o app fechado (Prompts 44 e 47); adiar lições e modo férias (Prompt 68); o jardim (Prompt 59).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 4 (a antiga etapa E14 da série E, Decisão 48). Decisão 74 (b) (pedido do dono do projeto durante a E12, 12/12/2026). O app já sabe a próxima revisão de cada lição (`dataRevisao`, calculada por `nextReviewByMode`, js/study/review-mode.js) e a fila de hoje de um Caderno (`lessonQueue`, js/study/lesson-review-flow.js); o card "Cadernos abertos" mostra a próxima data de cada Caderno (`openNotebookSummary`, js/study/open-notebooks.js). Falta ver tudo junto, dia a dia. Decisões 9, 44 (vários Cadernos), 50, 80 (c), 81, 53 (só as lições marcadas "Estudar esta lição", de Cadernos com modo de revisão, entram na revisão, na fila e no jardim) e a regra "Dados do usuário" do CLAUDE.md: o calendário é calculado dos Cadernos abertos na visita, e nada é guardado no navegador.
Origem: pedido do dono do projeto, 12/12/2026: "Na tela de abertura do caderno, eu quero que tenha um atalho para o calendário do app, para que o usuário tenha uma visão do que precisa revisar no dia e nos dias seguintes também." Depende da E13 completa, do Prompt 1, do Prompt 2, da etapa base da Decisão 80 (Prompt 3) e dos respectivos ciclos 05. Desde o Prompt 3, a interface diz "conteúdo" (Decisão 81c).

Tarefa: Dar à pessoa uma visão do que revisar hoje e nos próximos dias, em todos os Cadernos abertos, a um clique da tela inicial.

## 1. Pré-condições
- Abrir a demo aprovada da Decisão 80 (prompts/planejamento/saidas/fluxo-por-conteudo-demo.png), com o calendário em "Continuar", e a da E13 (E13-tela-inicial-demo.png), com a faixa de antes. Antes de codificar a tela do calendário, gerar uma demo dela (imagem, como a da E13) e parar para a aprovação do dono do projeto.

## 2. Levantamento antes de editar
- js/study/review-mode.js (`reviewMode`, `inReview`, `reviewLessons`, `isKeepsake`, `nextReviewByMode`), js/study/lesson-review-flow.js (`lessonQueue`, `lessonStudyParams`), js/study/lesson-review.js e js/config.js (`REVIEW_STEPS`).
- js/study/open-notebooks.js (o estado dos Cadernos abertos, `openNotebookSummary`) e js/ui/openNotebooks.js (onde esse estado vive durante a visita e como o card abre a revisão de uma lição). A E13 (2/2) tirou o `notebookCalendarHtml` para js/ui/notebookCalendar.js: conferir o que dá para reaproveitar.
- O módulo da tela inicial (E13 e Prompt 3: js/screens/MenuScreen.js e js/study/home-actions.js, com o lugar `[data-home-calendar]` em "Continuar"), js/core/nav.js (`ROUTES`) e o roteador.
- Como o app trata o dia local (a data de hoje sem fuso, as funções de data que o `lessonQueue` e o PDF usam, `formatLongDate`), para o calendário usar a mesma regra.
- Prompts 44, 59, 66 e 68: o que cada um vai acrescentar, para o Prompt 4 não fazer o trabalho deles e deixar o módulo pronto para eles usarem.
- O cálculo (as lições de cada dia) vai num módulo puro novo (por exemplo, js/study/review-calendar.js).

## 3. O que muda (Decisão 74b)
### 3.1 O cálculo (módulo puro)
- **Decidido (79):** usar a elegibilidade por lição em um único ponto. Até Prompt 7, aplicar inReview vigente. Evitar filtro prévio por Caderno de recordação. O Prompt 7 permitirá lição ativa mesmo com padrão nenhum.
- **Decidido:** cada lição aparece no dia da `dataRevisao`. As atrasadas (data antes de hoje) aparecem em "Hoje", marcadas como atrasadas, com os dias de atraso.
- **Decidido:** o resultado é por dia e, dentro do dia, por Caderno (título, tipo e formato do arquivo aberto) e por lição (número, título e tipo). Uma função dá também o resumo (hoje, atrasadas, amanhã, próximos 7 dias) para a faixa da tela inicial.
- **Decidido:** depois de revisar uma lição na visita, o calendário mostra a data nova sem recarregar (é calculado do estado aberto, não de uma cópia).
- O módulo não depende do DOM e recebe "hoje" como parâmetro, como o `lessonQueue`, para os testes.

### 3.2 A faixa em "Continuar"
- **Decidido:** como na demo: ícone, "Calendário de revisões", o resumo ("Hoje: 3 conteúdos (1 atrasado) · Amanhã: 2 · Próximos 7 dias: 9"), os 7 dias com o número de cada um (hoje destacado com borda e o texto "Hoje") e "Abrir calendário →". Cada dia é um botão que abre o calendário nesse dia.
- **Decidido (Decisão 80c):** a faixa aparece em "Continuar" quando há Caderno aberto; sem nenhum, ela não aparece (o "Abrir Caderno" continua no topo da tela). Com Cadernos abertos sem nada para revisar, diz que não há revisões nos próximos 7 dias e mostra a próxima data, se houver.

### 3.3 A tela do calendário
- **Decidido:** rota nova (por exemplo, `#/calendario`), com "Voltar ao início".
- **Decidido:** duas vistas: "Próximos dias" (lista de hoje, com as atrasadas no alto, e dos dias seguintes) e "Mês" (grade do mês com o número de lições em cada dia, navegável por mês, e a lista do dia escolhido embaixo). A primeira é a padrão no celular.
- **Decidido:** cada lição tem "Revisar" (só hoje e nas atrasadas), que abre a revisão da lição como o card "Cadernos abertos" já faz; nos dias futuros, a lição aparece só para consulta.
- **Decidido:** filtro por Caderno (todos ou um), quando há mais de um aberto.
- **Decidido:** os nomes dos dias e dos meses seguem o idioma da interface (`Intl.DateTimeFormat`), e a semana começa no dia do idioma, quando o navegador informar; senão, no domingo.
- **Analisar e propor no plano:** se a grade do mês mostra os pontos por Caderno (cor e letra), e o limite de lições listadas por dia antes de "mais N".

### 3.4 Atalho no card "Cadernos abertos"
- **Decidido:** o card "Cadernos abertos" da tela Revisar ganha "Calendário de revisões" ao lado das ações do Caderno, que abre o calendário filtrado por aquele Caderno.

## 4. Acessibilidade (além do padrão)
- A grade do mês é uma tabela com cabeçalho dos dias da semana; cada dia diz por extenso a data e o número de lições para o leitor de tela ("12 de dezembro, 3 conteúdos, 1 atrasado"); navegação pelo teclado entre os dias (setas); o dia de hoje tem `aria-current="date"`.
- No celular, a faixa da tela inicial mostra o resumo e os 7 dias com rolagem horizontal, sem cortar texto em 320 px.

## 5. Textos
A faixa, a tela, as vistas, os estados vazios, "atrasada", "Revisar" e o filtro. Plural certo em cada idioma ("1 conteúdo", "3 conteúdos").

## 6. Testes
- Módulo: lição em revisão entra, fora da revisão não; padrão nenhum sem lições ativas não entra, testar também elegibilidade individual sem veto do Caderno; atrasada vai para hoje com os dias de atraso; dias sem lição; vários Cadernos no mesmo dia; troca de mês e de ano; o resumo de 7 dias; a data nova depois de revisar; o "hoje" passado por parâmetro (fuso e virada do dia).
- Faixa: sem Caderno aberto (não aparece), sem revisão nos 7 dias e com revisões; o clique num dia abre o calendário nesse dia.
- Tela: as duas vistas, o filtro, "Revisar" só hoje e nas atrasadas, o "Voltar".
- Card: o atalho abre o calendário filtrado pelo Caderno.
- Ponta a ponta: abrir dois Cadernos com revisões em dias diferentes, ver a faixa na tela inicial, abrir o calendário, trocar de vista e de mês, revisar uma lição de hoje e ver a data nova no calendário.

## 7. Critérios de aceitação
- Da tela inicial, a pessoa vê quantos conteúdos tem hoje e nos próximos dias e chega ao calendário com um clique.
- O calendário mostra só as lições em revisão dos Cadernos abertos, e as mesmas regras de toda parte (Decisão 53).
- Nada é guardado no navegador: fechar a aba apaga o calendário junto com os Cadernos abertos.

## 8. Parar e perguntar (além do padrão)
- A demo da tela do calendário, antes de codificar.
- Notificação ou aviso com o app fechado.
- Ideia para o relatório: o .ics do Prompt 44 a partir da mesma função.

## 9. Documentação
README.md (o calendário), docs/ARQUITETURA.md (módulo e rota novos), o "Ajuste" nos Prompts 44, 59, 66 e 68 (o módulo do calendário já existe e eles o reaproveitam) e o CHANGELOG.

## Validação (roteiro manual)
No navegador: abrir Cadernos em PDF, EPUB e JSON com revisões em dias diferentes, um de recordação e um sem Caderno aberto; conferir a faixa, as duas vistas e a revisão de uma lição.

## Git
- Branch: `feat/calendario-de-revisoes`.
- Commit: `feat: review calendar for the open notebooks, with a shortcut on the home screen`.

## Relatório final (além do padrão)
A faixa e a tela, as escolhas do item 3 e o que muda para os Prompts 44, 59, 66 e 68 e para o Prompt 5 e o Prompt 6.
```
