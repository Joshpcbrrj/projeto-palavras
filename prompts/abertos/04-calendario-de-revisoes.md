# PROMPT 4 — Calendário de revisões: o que revisar hoje e nos próximos dias

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é deste prompt.

## Objetivo

Da tela inicial, a pessoa vê quantos conteúdos tem para revisar hoje e nos próximos dias, em todos os Cadernos abertos, e chega à revisão de cada um. Pedido do dono (12/12/2026): "um atalho para o calendário do app, para que o usuário tenha uma visão do que precisa revisar no dia e nos dias seguintes também".

## Estado atual

- Cada conteúdo guarda `dataRevisao`, calculada por `nextReviewByMode` (`js/study/review-mode.js`). A elegibilidade está em `inReview`, `reviewLessons` e `isKeepsake`.
- `classifyReview` e `reviewSummary` (`js/study/notebook-study.js`) já classificam uma data como atrasada, de hoje ou futura. `lessonQueue` e `lessonStudyParams` (`js/study/lesson-review-flow.js`) dão a fila de hoje de um Caderno e abrem a revisão.
- O card "Cadernos abertos" mostra a próxima data de cada Caderno (`openNotebookSummary`, `js/study/open-notebooks.js`).
- `js/screens/MenuScreen.js` já reserva `[data-home-calendar]` em "Continuar". `js/ui/notebookCalendar.js` desenha o calendário de dias estudados, e `FIRST_WEEKDAY` já existe.
- Falta ver tudo junto, dia a dia.

## Pré-condições e dependências

- Depende dos Prompts 3a e 3b mesclados e do ciclo 05 do Prompt 3.
- **Demo:** partir da [demo da Decisão 80](../planejamento/saidas/fluxo-por-conteudo-demo.png), com o calendário em "Continuar". Gerar a demo da tela do calendário em `prompts/planejamento/saidas/telas/` e parar para a aprovação do dono antes do código.

## Decisões

Valem 9, 44, 50, 53, 74(b), 79, 80(c), 81(c), 100(k, p) e 102. Abertas, para o quadro do plano:

- se a grade do mês mostra pontos por Caderno (cor e letra);
- o limite de conteúdos listados por dia antes de "mais N".

## Leitura específica

[Revisar um conteúdo](../../docs/funcionalidades/notebook-review.md), [modo de revisão](../../docs/funcionalidades/review-mode.md), [tela inicial](../../docs/funcionalidades/home-screen.md), `js/core/nav.js` (`ROUTES`), `js/study/home-actions.js` e as funções de dia local que o `lessonQueue` e o PDF usam (`js/study/notebook-dates.js`, `formatLongDate`). Dos Prompts 4b, 44, 59, 66 e 68, só o que cada um vai acrescentar.

## Escopo e exclusões

**Entra:** o módulo puro, a faixa em "Continuar", a tela do calendário e o atalho no card "Cadernos abertos".

**Fica para outro prompt:** a fila do dia com ordem e limite (4b); tempo estimado e meta (66); o arquivo .ics (44); avisos com o app fechado (44 e 47); adiar e modo férias (68); o jardim (59).

## Requisitos

### Cálculo (módulo puro novo, por exemplo `js/study/review-calendar.js`)

- **Decidido (79):** a elegibilidade de cada conteúdo sai de um ponto só, `inReview`, sem filtro prévio por Caderno de recordação. O Prompt 7 vai permitir um conteúdo ativo mesmo com o padrão "nenhum".
- **Decidido:** cada conteúdo aparece no dia da `dataRevisao`. Os atrasados aparecem em "Hoje", marcados, com os dias de atraso.
- **Decidido:** o resultado vem por dia e, no dia, por Caderno (título, tipo e formato do arquivo aberto) e por conteúdo (número, título e tipo).
- **Decidido:** outra função dá o resumo: hoje, atrasados, amanhã e próximos 7 dias.
- **Decidido (100p):** o vencimento conta por dia, no fuso do aparelho. Um conteúdo revisado hoje não volta hoje por virada de data ou de fuso.
- **Decidido:** o módulo não usa o DOM, recebe "hoje" por parâmetro e não cria outra regra de vencimento. A fila do dia (4b e 66), o .ics (44) e o adiar (68) usam a mesma função.

### Faixa em "Continuar"

- **Decidido:** ícone, "Calendário de revisões", o resumo ("Hoje: 3 conteúdos (1 atrasado) · Amanhã: 2 · Próximos 7 dias: 9"), os 7 dias com o número de cada um (hoje com borda e o texto "Hoje") e "Abrir calendário →". Cada dia é um botão que abre o calendário naquele dia.
- **Decidido (80c):** sem Caderno aberto, a faixa não aparece. Com Cadernos abertos e nada nos próximos 7 dias, ela diz isso e mostra a próxima data, se houver.

### Tela do calendário

- **Decidido:** rota nova (por exemplo, `#/calendario`), com "Voltar ao início".
- **Decidido:** duas vistas. "Próximos dias": hoje, com os atrasados no alto, e os dias seguintes; é a padrão no celular. "Mês": a grade com o número de conteúdos por dia, navegável por mês, e a lista do dia escolhido embaixo.
- **Decidido:** "Revisar" só em hoje e nos atrasados, abrindo a revisão como o card "Cadernos abertos". Dias futuros são só consulta.
- **Decidido:** filtro por Caderno (todos ou um) quando há mais de um aberto.
- **Decidido:** nomes de dias e meses pelo idioma da interface (`Intl.DateTimeFormat`). A semana começa no dia do idioma quando o navegador informar; senão, no domingo.

### Card "Cadernos abertos"

- **Decidido:** ganha "Calendário de revisões", que abre o calendário filtrado por aquele Caderno.

### Parar e perguntar

A demo da tela; qualquer aviso com o app fechado; qualquer campo novo nos arquivos.

## Contratos e fluxos

- Nenhum formato muda. O calendário é calculado do estado aberto, nunca de uma cópia: depois de revisar um conteúdo, a data nova aparece sem recarregar.
- Fechar um Caderno com o calendário aberto tira os conteúdos dele. Se era o do filtro, o filtro volta a "todos".
- Um conteúdo removido ou editado entre abrir o calendário e tocar em "Revisar" não abre uma revisão errada: a tela confere se ele ainda existe.

## Privacidade e acessibilidade

- Nada é guardado no navegador: fechar a aba apaga o calendário junto com os Cadernos abertos.
- A grade do mês é uma tabela com o cabeçalho dos dias da semana. Cada dia diz por extenso a data e a quantidade ("12 de dezembro, 3 conteúdos, 1 atrasado"). As setas andam entre os dias, e hoje tem `aria-current="date"`.
- Em 320 px, os 7 dias da faixa rolam na horizontal dentro dela, sem cortar texto nem alargar a página.
- Textos nos 8 idiomas, com o plural certo de cada um.

## Testes e aceite

- **Módulo:** conteúdo em revisão entra e fora da revisão não; padrão "nenhum" sem conteúdo ativo não entra; elegibilidade individual sem veto do Caderno; atrasado em hoje com os dias de atraso; dia sem conteúdo; vários Cadernos no mesmo dia; troca de mês e de ano; resumo de 7 dias; data nova depois de revisar; "hoje" por parâmetro, com virada do dia local e outro fuso.
- **Faixa:** sem Caderno (não aparece), sem revisão nos 7 dias, com revisões, e o clique num dia.
- **Tela:** as duas vistas, o filtro, "Revisar" só em hoje e nos atrasados, "Voltar", Caderno fechado durante a visita.
- **Card:** o atalho abre o calendário filtrado.
- **Ponta a ponta com axe:** abrir dois Cadernos com revisões em dias diferentes, ver a faixa, abrir o calendário, trocar de vista e de mês, revisar um conteúdo de hoje e ver a data nova.
- **Aceite:** da tela inicial ao calendário com um clique; só conteúdos em revisão, pelas mesmas regras do resto do app; nada gravado no navegador.
- **Roteiro manual:** Cadernos em PDF, EPUB e JSON com revisões em dias diferentes, um de recordação e nenhum aberto; claro, escuro e celular.

## Documentação

Página nova em `docs/funcionalidades/` e linha em [FUNCIONALIDADES](../../docs/FUNCIONALIDADES.md), [ARQUITETURA](../../docs/ARQUITETURA.md) (módulo e rota), README, CHANGELOG e, nos Prompts 4b, 44, 59, 66 e 68, o nome final da função que eles reaproveitam.

## Rastreabilidade

- ID 4, a antiga E14. Critério da revisão de qualidade (Decisão 94): "Conferir virada de dia local e Caderno sem revisão. Preservar a mesma função de datas para 44 e 66." Virou requisito do cálculo e caso de teste.
- Reescrito no ciclo 05 do Prompt 3 (27/12/2026), a partir das Decisões 79, 100(k, p) e 102.

## Encerramento

- Branch `feat/calendario-de-revisoes`; commit `feat: review calendar for the open notebooks`.
- No relatório: as escolhas do quadro e o que muda para os Prompts 4b, 5, 6, 44, 59, 66 e 68. O PR deste prompt é a linha de base, sem o agente, da medição do 4a.
- Depois do merge, o ciclo 05 e o Prompt 4a.
