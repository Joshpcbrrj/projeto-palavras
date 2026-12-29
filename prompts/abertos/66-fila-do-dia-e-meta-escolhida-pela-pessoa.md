# PROMPT 66 — Fila do dia nos Cadernos abertos e meta escolhida pela pessoa

- [ ] Feito

Segue o [contrato](../CONTRATO.md). É a parte avançada: a fila básica veio no Prompt 4b.

## Objetivo

A pessoa sabe quanto tempo a fila de hoje deve levar, organiza a ordem do jeito dela e, se quiser, combina consigo mesma uma meta por dia.

## Estado atual

O 4b entregou a [fila do dia](../../docs/funcionalidades/daily-queue.md) dos Cadernos abertos: a ordem, o limite por conteúdos e o "para depois" (`dailyQueue`, em `js/study/daily-queue.js`), sobre `reviewCalendar` (`js/study/review-calendar.js`). O limite e os concluídos ficam numa rodada da visita, que recomeça na virada do dia. A [sessão de erros](../../docs/funcionalidades/error-session.md) (`js/study/error-session.js`, Decisão 108) fica na mesma tela. O 52 trouxe o histórico, e o 53, as estatísticas. O app não mede tempo de estudo.

## Pré-condições e dependências

Depende dos Prompts 4b, 7, 31, 52 e 53. Com o FSRS integrado (55), a fila continua lendo só a próxima data. Demo aprovada da fila com tempo e meta.

## Decisões

Valem 9, 20, 33, 37, 44, 45, 50, 53, 75, 100(k, o, p) e 107. Abertas, para o quadro:

- como estimar o tempo sem medir a pessoa (recomendação: pela quantidade e pelo tipo dos itens, com valores fixos e escritos);
- o que "adaptação" da 100(k) quer dizer na prática e se entra aqui;
- a meta por Caderno com vários abertos: como somar e o que acontece quando um deles é fechado.

## Escopo e exclusões

**Entra:** tempo estimado, limite por minutos, ordem por Caderno, por duração e arrastando, a meta opcional e o andamento do dia.

**Fora:** outra regra de vencimento, notificações, pontos, rankings, cobrança e qualquer coisa guardada no navegador.

## Requisitos

- **Decidido (100k):** a lista vem do módulo do calendário e da fila que já existem. A contagem de hoje é a mesma nos três lugares.
- **Decidido:** o tempo aparece como estimativa ("cerca de 10 minutos"). Um limite menor que o primeiro conteúdo ainda oferece esse conteúdo.
- **Decidido:** a ordem e o limite valem só na visita. Arrastar tem equivalente pelo teclado. O que passa do limite fica em "para depois", sem mudar data.
- **Decidido (100o):** a meta é uma preferência do Caderno, em campo opcional: conteúdos ou minutos por dia. Vazia, nada aparece. Ela nunca passa de um Caderno a outro sozinha.
- **Decidido (37, 45):** o andamento usa um tom leve ("2 de 3 conteúdos hoje"), sem aviso de falha.
- **Decidido:** o PDF e o EPUB trazem a meta no painel de estudo, os dois no mesmo PR.
- **Decidido (53):** recordação e conteúdo fora da revisão não entram na fila nem contam na meta.
- **Parar e perguntar:** medir o tempo da pessoa; campo além da meta; mudança na contagem do dia de estudo.

## Contratos e fluxos

- Fechar um Caderno durante a fila tira os conteúdos dele e refaz a soma, sem apagar o que já foi concluído.
- Mudar a meta não conta como dia de estudo e gera a versão nova uma vez, no download.
- Na virada do dia, a fila e o andamento são refeitos, e um conteúdo já revisado não volta (100p).

## Privacidade e acessibilidade

Nada guardado no navegador. Ordem com botões de subir e descer anunciados, andamento em texto, 320 px, 8 idiomas com plural.

## Testes e aceite

- Cada ordem; limite por conteúdos e por minutos, menor, igual e maior que a fila; estimativa por tipo.
- Meta vazia, por conteúdos e por minutos; vários Cadernos com metas diferentes; fechar um deles; virada do dia.
- Caderno sem o campo; ida e volta do `.shn` e do JSON; schema e arquivo de referência; painel no PDF e no EPUB com `npm run epubcheck`.
- **Ponta a ponta com axe:** três Cadernos, limite de 10 minutos, reordenar pelo teclado, revisar, fechar um Caderno e baixar.
- **Aceite:** a contagem da fila, do calendário e do andamento é igual em todos os casos.
- **Pendência registrada no Prompt 49:** a fila e a meta na extensão.

## Documentação

A página da fila do dia (4b) e a do [painel do Caderno](../../docs/funcionalidades/notebook-dashboard.md), ou os destinos delas depois do 34, os formatos, a arquitetura, o guia de uso (fonte) e o CHANGELOG.

## Rastreabilidade

ID 66 da matriz. Critério da revisão de qualidade (Decisão 94): reutilizar a classificação do Prompt 4 e definir a meta quando um Caderno é fechado. Incorporados: os ajustes das Decisões 53 e 74 e a divisão da 100(k).

## Encerramento

Branch `feat/daily-queue-goal`; commit `feat: estimate the daily queue and add an optional goal`. Depois do merge, o Prompt 70.
