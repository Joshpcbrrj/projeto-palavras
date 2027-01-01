# Fila do dia

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                    |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                         |
| Acesso   | "Revisar a fila do dia", na faixa de "Continuar" da tela inicial e em hoje no [Calendário de revisões](review-calendar.md); `#/fila`                                                                                                               |
| Módulos  | [`study/daily-queue.js`](../../js/study/daily-queue.js), [`study/daily-queue-texts.js`](../../js/study/daily-queue-texts.js), [`screens/DailyQueueScreen.js`](../../js/screens/DailyQueueScreen.js), [`ui/backLink.js`](../../js/ui/backLink.js)   |
| Testes   | [`daily-queue.test.js`](../../tests/daily-queue.test.js), [`daily-queue-screen.test.js`](../../tests/daily-queue-screen.test.js), [`back-link.test.js`](../../tests/back-link.test.js), [`e2e/daily-queue.spec.js`](../../e2e/daily-queue.spec.js) |
| Decisões | 107 (ordem, limite e a divisão em duas partes), 100k e 100p (mesma regra do calendário; revisado hoje não volta hoje), 106 (Cadernos fora), 53 (recordação)                                                                                        |
| Origem   | [Prompt 4b, parte 1 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/1c424ee953e3e63f438e4977cab1feb4d63e2429/prompts/abertos/04b-fila-do-dia-basica.md)                                                                               |

## Objetivo

Ver numa lista só o que venceu em todos os Cadernos abertos e revisar um conteúdo depois do outro, até o limite que a pessoa escolher.

## Fluxo normal

1. A tela mostra o total, os atrasados e de quantos Cadernos eles vêm. Em "Quantos conteúdos revisar agora", a pessoa escolhe 2, 5, 10, 20 ou "Todos". O limite começa em 5.
2. "Agora" lista o que cabe no limite. Cada linha tem o número e o título do conteúdo, o Caderno, o tipo e o atraso ("Atrasado há 6 dias" ou "Para hoje"). O resto fica em "Para depois", sem botão "Revisar".
3. "Revisar" abre a [revisão do conteúdo](notebook-review.md) no Caderno dele, com "Lembrei" e "Preciso rever".
4. Ao concluir, a pessoa volta à fila, que mostra a revisão registrada, quantos conteúdos já foram e o próximo. "Revisar o próximo" segue. "Parar por aqui" leva aos "Cadernos abertos".
5. No fim do limite ou da fila, a tela lista os Cadernos revisados e ainda não baixados, e "Ir para os Cadernos abertos" leva ao download. Se sobrou algo em "Para depois", "Revisar mais N" começa outra rodada.

Abaixo da fila, a [Sessão de erros](error-session.md) oferece uma prática curta de itens, com ou sem conteúdo para hoje.

## Alternativas e cancelamento

- Durante a rodada, o resto do limite aparece em "Em seguida", e a pessoa pode escolher qualquer um da lista. O seletor do limite volta na rodada seguinte.
- Abandonar uma revisão no meio não registra nada, e o conteúdo continua na fila. "Voltar à Fila do dia", no topo da revisão, devolve o foco ao botão usado.
- O link do topo volta para a tela de onde a pessoa veio, a inicial ou o calendário, com o foco no botão usado, mesmo depois de revisar conteúdos.
- Sair da fila sem "Parar por aqui" não encerra a rodada: ao voltar na mesma visita, ela continua de onde estava.

## Regras e limites

- Entram os conteúdos atrasados e os de hoje, pela mesma função do [Calendário de revisões](review-calendar.md) (`reviewCalendar`). A contagem de hoje é igual nos dois.
- Ordem: os mais atrasados primeiro, misturando os Cadernos. No empate, vale a ordem dos Cadernos abertos e, em cada um, a dos conteúdos.
- Os concluídos na rodada contam no limite. "Para depois" não muda data nenhuma.
- Um conteúdo revisado hoje não volta à fila hoje, nem se o fuso do aparelho mudar durante a visita ([regra completa](notebook-review.md#regras)).
- Caderno de recordação e conteúdo fora do estudo não entram. Cadernos com duas cópias em conflito, ou à espera do `.shn` ou do JSON, ficam fora, com o mesmo aviso do calendário.
- Noutro dia, a rodada recomeça com o mesmo limite.

## Erros e recuperação

- Se o conteúdo saiu da revisão enquanto a tela estava aberta, um aviso explica, e a fila se refaz.
- Se um Caderno é fechado no meio da rodada, os conteúdos dele saem da lista, e a fila segue.
- Sem Caderno aberto, a tela pede para abrir um. Sem nada para hoje, ela diz isso.

## Privacidade

A fila é calculada na hora a partir dos Cadernos abertos. O limite e os concluídos ficam só na memória da visita, e o formato do Caderno não muda. As revisões só ficam guardadas no arquivo que a pessoa baixa: o que não for baixado não aparece como revisado na próxima vez, e a tela diz isso.

## Acessibilidade e idiomas

Ao concluir, o foco vai para o próximo conteúdo ou para o fim da rodada, e o registro é anunciado. Mudar o limite anuncia as quantidades e mantém o foco no seletor. "Atrasado" e "Para depois" são texto, não só cor. Em 320 px de largura, nada passa da tela. Testado com axe. Textos nos 8 idiomas.

## Evolução

Tempo estimado, meta e ordem escolhida pela pessoa ([Prompt 66](../../prompts/abertos/66-fila-do-dia-e-meta-escolhida-pela-pessoa.md)).
