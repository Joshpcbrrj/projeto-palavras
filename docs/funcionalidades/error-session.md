# Sessão de erros

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                        |
| Acesso   | "Começar a sessão", na [Fila do dia](daily-queue.md); com hoje vazio e itens marcados, "Sessão de erros" no dia de hoje do [Calendário de revisões](review-calendar.md) leva à fila; `#/erros`                                                                                                    |
| Módulos  | [`study/error-session.js`](../../js/study/error-session.js), [`study/error-session-texts.js`](../../js/study/error-session-texts.js), [`screens/ErrorSessionScreen.js`](../../js/screens/ErrorSessionScreen.js), `applyItemMark` em [`study/open-notebooks.js`](../../js/study/open-notebooks.js) |
| Testes   | [`error-session.test.js`](../../tests/error-session.test.js), [`error-session-screen.test.js`](../../tests/error-session-screen.test.js), [`e2e/error-session.spec.js`](../../e2e/error-session.spec.js)                                                                                          |
| Decisões | 108 (marca, mistura, já sabidos e Texto), 100k e 100p (mesma elegibilidade, limite fixado antes, sem mudar datas), 9 (não conta como dia de estudo), 53 (recordação)                                                                                                                              |
| Origem   | [Prompt 4b, parte 2 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/1c424ee953e3e63f438e4977cab1feb4d63e2429/prompts/abertos/04b-fila-do-dia-basica.md)                                                                                                                              |

## Objetivo

Praticar em poucos minutos o que mais precisa de atenção, de todos os Cadernos abertos, com um fim claro e sem mexer no calendário.

## Fluxo normal

1. Na Fila do dia, a pessoa escolhe 5, 10 ou 20 itens (começa em 10) e vê a mistura da sessão.
2. A sessão mostra um item por vez, com o motivo de ele estar ali, o Caderno e o conteúdo. "Mostrar resposta" revela a tradução, o significado, o contexto e a nota que existirem.
3. "Entendi" ou "Revisar" grava a marca no Caderno aberto e passa ao próximo item.
4. No fim, o resumo traz as quantidades, os itens que ficaram em "Revisar" e os Cadernos a baixar.

## Alternativas e cancelamento

- "Encerrar" e sair da tela terminam a sessão. As marcas já feitas continuam nos Cadernos abertos. Antes da primeira marca, "Encerrar" volta à fila.
- "Outra sessão" sorteia de novo, com a mesma quantidade.
- "Ouvir" fala o item no idioma dele, só quando a pessoa toca, com a [escolha de voz](voice-consent.md) de sempre.

## Regras e limites

- **Mistura:** metade de itens marcados "Revisar", 30% de conteúdos vencidos e 20% já sabidos. Em 5 itens, são 3, 1 e 1. As vagas que sobram vão para "Revisar", depois para os vencidos e por fim para os sabidos. Exemplo: em 10, com 2 marcados e 1 sabido, entram 2, 7 e 1.
- **Já sabido:** item de conteúdo em dia que está marcado "Entendi" ou, na escada de revisão, cujo conteúdo passou da primeira etapa. No intervalo fixo, só "Entendi".
- **Vencido:** o conteúdo está na fila de hoje. Não há outra regra de vencimento.
- **Texto:** entram só os trechos marcados "Revisar", com a tradução alinhada, se houver; o "…" de um trecho ainda sem tradução não conta como resposta. "Entendi" desmarca o trecho.
- Cada item aparece uma vez, em ordem sorteada. A mesma palavra em dois conteúdos conta como dois itens.
- Só a marca muda: a etapa, as datas (do conteúdo e do item) e os dias de estudo ficam como estavam. A versão do Caderno sobe uma vez no download.
- Só com itens já sabidos, não há sessão. Caderno de recordação, conteúdo fora do estudo, Caderno em conflito ou à espera do `.shn` ou do JSON não entram.

## Erros e recuperação

- Se o item saiu da revisão ou o Caderno foi fechado, um aviso explica, e a sessão segue sem ele.
- Sem nada para praticar, a tela diz como marcar um item.
- Sem voz para o idioma, um aviso aparece, e a sessão continua sem áudio.

## Privacidade

Nada é guardado no navegador, e o formato do Caderno não muda. As marcas só ficam guardadas no arquivo que a pessoa baixa. Fechar ou recarregar a página com marcas não baixadas pede confirmação.

## Acessibilidade e idiomas

O foco vai para cada item novo, para "Entendi" ao mostrar a resposta e para o título do resumo. A resposta é anunciada, e o item leva o idioma dele para o leitor de tela. O motivo e o andamento são texto. Em 320 px de largura, nada passa da tela. Testado com axe. Textos nos 8 idiomas.

## Evolução

Rodada curta por tempo ([Prompt 70](../../prompts/abertos/70-estudo-rapido-e-continuar-de-onde-parei.md)).
