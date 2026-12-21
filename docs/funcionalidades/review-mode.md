# Modo de revisão e "Estudar este conteúdo"

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                         |
| Acesso   | Escolha ao criar o Caderno; troca no Gerenciar Caderno (PDF e EPUB)                                                                                                                                                                                                                                                                |
| Módulos  | [`study/review-mode.js`](../../js/study/review-mode.js), `setReviewMode` e `setLessonStudy` em [`study/notebook-manage.js`](../../js/study/notebook-manage.js), `REVIEW_STEPS`, `REVIEW_MODES` e `REVIEW_INTERVAL_DAYS` em [`config.js`](../../js/config.js)                                                                       |
| Testes   | [`review-mode.test.js`](../../tests/review-mode.test.js), [`review-mode-queue.test.js`](../../tests/review-mode-queue.test.js), [`review-mode-files.test.js`](../../tests/review-mode-files.test.js), [`review-mode-screen.test.js`](../../tests/review-mode-screen.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js) |
| Formatos | [FORMATO-CADERNO, "Modo de revisão e Estudar este conteúdo"](../FORMATO-CADERNO.md#modo-de-revisão-e-estudar-este-conteúdo-e01-decisão-53)                                                                                                                                                                                         |
| Decisões | 53 (modos e recordação), 50 (guardar sem revisão), 79 (independência a partir do Prompt 7)                                                                                                                                                                                                                                         |
| Origem   | [E01](https://github.com/Joshpcbrrj/projeto-palavras/blob/efbb1a1378f58657989ffc5f687d550cba21a016/prompts/feitos/E01-modo-de-revisao-do-caderno-e-estudar-esta-licao.md)                                                                                                                                                          |

## Objetivo

Deixar cada Caderno decidir se e como revisa: muitos Cadernos são de recordação, sem revisão.

## Modos

| Modo           | Valor no JSON                          | Próxima revisão                            |
| -------------- | -------------------------------------- | ------------------------------------------ |
| Escada         | sem o campo, ou `{ "modo": "escada" }` | 1, 3, 7, 14, 30 e 60 dias (`REVIEW_STEPS`) |
| Intervalo fixo | `{ "modo": "intervalo", "dias": N }`   | Sempre N dias, de 1 a 360, acerte ou erre  |
| Nenhum         | `{ "modo": "nenhum" }`                 | Sem revisão (Caderno de recordação)        |

"Estudar este conteúdo" (`estudar`): sem o campo, o conteúdo está no estudo; `false` tira o conteúdo da fila, das marcas, do status e dos avisos.

## Regras

- Só os conteúdos com o modo diferente de "nenhum" e `estudar` diferente de `false` entram na revisão, na fila e no calendário de pendências.
- **Caderno de recordação** (modo "nenhum" ou nenhum conteúdo no estudo): sem fila, sem "Próxima revisão", sem aviso de pendências. O status é "Caderno de recordação: sem revisões programadas". O calendário de estudo continua.
- Trocar o modo ou desmarcar o conteúdo não apaga `dataRevisao` nem `etapaRevisao`. Marcado de novo, o conteúdo volta de onde parou.
- Não existe outra escada além de `REVIEW_STEPS`.

## Erros

Modo desconhecido, `dias` fora de 1 a 360 ou não inteiro, ou `estudar` que não é booleano: o Caderno é recusado ("O Caderno está incompleto ou corrompido.").

## Formatos

A linha "Modo de revisão" no painel ("Escada", "A cada N dias" ou "Sem revisão") e a marca "Fora do estudo" no sumário, no app, no PDF e no EPUB. A recuperação lê os dois; sem eles, valem os padrões, e a lista de perdas avisa.

## Evolução

Modo por conteúdo, que herda o do Caderno e pode trocar (Decisões 75 e 79): [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md).
