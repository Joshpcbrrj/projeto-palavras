# Revisar um conteúdo do Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Acesso   | Card "Cadernos abertos": "Revisar atrasadas e de hoje (N)" e o botão "Revisar" de cada conteúdo na revisão; "Revisar" no dia de hoje do [Calendário de revisões](review-calendar.md); [Fila do dia](daily-queue.md)                                                                                                                                                                                                                                                                                                                       |
| Módulos  | [`study/lesson-review.js`](../../js/study/lesson-review.js), [`study/lesson-review-flow.js`](../../js/study/lesson-review-flow.js), [`study/review-mode.js`](../../js/study/review-mode.js), [`study/study-result.js`](../../js/study/study-result.js), [`ui/lessonReview.js`](../../js/ui/lessonReview.js)                                                                                                                                                                                                                               |
| Testes   | [`lesson-review.test.js`](../../tests/lesson-review.test.js), [`lesson-review-flow.test.js`](../../tests/lesson-review-flow.test.js), [`notebook-lesson-review.test.js`](../../tests/notebook-lesson-review.test.js), [`notebook-review.test.js`](../../tests/notebook-review.test.js), [`daily-queue.test.js`](../../tests/daily-queue.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js)                                                                                                                                    |
| Formatos | [FORMATO-CADERNO, "Revisar um conteúdo" e "Revisão espaçada"](../FORMATO-CADERNO.md#revisar-um-conteúdo-prompt-20-feito-decisão-23)                                                                                                                                                                                                                                                                                                                                                                                                       |
| Decisões | 23 (revisão pelo conteúdo inteiro), 21 (versão nova), 53 (modo de revisão), 2, 9 e 100p (revisado hoje não volta hoje)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Origem   | [Prompt 4 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/04-modelo-de-dados-do-caderno-e-revisao.md), [Prompt 20 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/beaea8119085baea3a10d38c75d22380c711a1c9/prompts/feitos/20-revisao-do-caderno-regras-e-funcoes-puras.md), [Prompt 22 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/da47e6cad1a267218562b6950c7ce6e7f50b282b/prompts/feitos/22-revisao-do-caderno-estudar-a-licao-e.md) |

## Objetivo

Revisar cada conteúdo na data certa, estudando-o nos modos que já existem e respondendo pelo conteúdo inteiro.

## Fluxo normal

1. O conteúdo abre na tela do modo dele (Palavras e Frases na tela de estudo; Texto na tela Texto), com a voz da variante e a faixa "Revisando o Conteúdo N do Caderno <título>".
2. A pessoa marca "Entendi" ou "Revisar" nos itens (no Texto, os trechos "Revisar").
3. "Concluir revisão" pergunta "Como foi a revisão deste conteúdo?": **"Lembrei"**, **"Preciso rever"** ou "Continuar estudando". O app sugere uma resposta (80% ou mais de "Entendi" sugere "Lembrei"), mas quem decide é a pessoa.
4. De volta à tela Revisar, o Caderno aparece como "Revisado no app, ainda não baixado", com o resumo e "Revisar o próximo conteúdo" enquanto houver fila. A revisão começada na [Fila do dia](daily-queue.md) volta para ela, que mostra o registro e o próximo conteúdo.
5. "Salvar meu Caderno" baixa a versão nova; o arquivo enviado não muda.

## Alternativas e cancelamento

- Revisar antes da data: o botão "Revisar" existe também nos conteúdos futuros.
- O link do topo volta para a tela que abriu a revisão ("Cadernos abertos", Fila do dia ou Calendário), com o foco no botão usado.
- Sair no meio, com o estudo começado, pede confirmação, e nada é registrado nesse conteúdo.
- Durante a revisão, a tela esconde o seletor de idioma, o cartão "Guardar este estudo" e as ações que mudariam o conteúdo.

## Regras

- Na escada, "Lembrei" avança uma etapa e "Preciso rever" volta à etapa 0 (revisão em 1 dia). No intervalo fixo, as duas marcam hoje + N dias, sem mudar a etapa.
- Revisar registra o dia de estudo e a `ultimaRevisao`. Não muda a versão, o título, a variante nem as datas de criação.
- Só entram os conteúdos na revisão ([Modo de revisão](review-mode.md)). Caderno de recordação não tem fila.
- A fila do card, a do dia e o [calendário](review-calendar.md) partem da mesma função, `reviewCalendar`. A do card segue a ordem do Caderno.
- Um conteúdo revisado hoje não volta hoje, nem se o fuso do aparelho mudar durante a visita. Se a data nova chegar antes de acabar o dia no fuso da revisão, o conteúdo conta em amanhã no card, no calendário e na fila do dia. A regra vale só na visita e com o Caderno aberto: o arquivo guarda a data que a revisão marcou. "Limpar cadernos" e "Continuar só com B", num [conflito entre cópias](notebook-conflicts.md), apagam a anotação da revisão, e a troca de fuso pode trazer o conteúdo de volta.
- "Repetir só o que faltou" é treino: a sugestão e o progresso seguem as marcas da primeira passada, mesmo com "Concluir revisão" tocado no meio da rodada ([regras](study-sentences.md#repetir-só-o-que-faltou)).
- Termos: "Entendi" e "Revisar" nos itens; "Lembrei" e "Preciso rever" no conteúdo. Nunca "fácil" e "difícil".

## Erros

"Este conteúdo não está no Caderno.", "Este conteúdo não está na revisão." e "O resultado do estudo não corresponde a este conteúdo." (o estudo mudou os itens ou o texto).

## Privacidade

A revisão fica em memória até o download. Sair da tela Revisar com um Caderno revisado e não baixado pede confirmação. Sair da Fila do dia para outra tela não pergunta: as revisões continuam na visita, e fechar ou recarregar a página pede confirmação.

## Evolução

Etiquetas de revisão por conteúdo ([Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md)), histórico de revisões ([Prompt 52](../../prompts/abertos/52-historico-de-revisoes-por-licao-campo-opcional.md)) e FSRS ([Prompts 54](../../prompts/abertos/54-prova-de-conceito-do-fsrs-isolada.md) e [55](../../prompts/abertos/55-revisao-adaptativa-integrar-o-fsrs-como-opcao.md)).
