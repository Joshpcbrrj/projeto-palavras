# Calendário de revisões

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                     |
| Acesso   | Faixa em "Continuar", na tela inicial; "📅 Calendário de revisões" no card "Cadernos abertos"; `#/calendario`                                                                                                                                                                                                                  |
| Módulos  | [`study/review-calendar.js`](../../js/study/review-calendar.js), [`study/review-calendar-texts.js`](../../js/study/review-calendar-texts.js), [`ui/reviewCalendar.js`](../../js/ui/reviewCalendar.js), [`screens/CalendarScreen.js`](../../js/screens/CalendarScreen.js), [`ui/backLink.js`](../../js/ui/backLink.js)          |
| Testes   | [`review-calendar.test.js`](../../tests/review-calendar.test.js), [`review-calendar-screen.test.js`](../../tests/review-calendar-screen.test.js), [`back-link.test.js`](../../tests/back-link.test.js), [`e2e/calendar.spec.js`](../../e2e/calendar.spec.js), [`e2e/narrow-screens.spec.js`](../../e2e/narrow-screens.spec.js) |
| Decisões | 106 (escolhas da tela), 74b e 80c (lugar), 53 e 79 (quem entra na revisão), 100p (atrasados; revisado hoje não volta)                                                                                                                                                                                                          |
| Origem   | [Prompt 4 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/552790efcfb02afabb1ff065a02b97e9108df71b/prompts/abertos/04-calendario-de-revisoes.md)                                                                                                                                                                  |

## Objetivo

Mostrar o que revisar hoje e nos próximos dias, em todos os Cadernos abertos, para a pessoa planejar a semana. O calendário das 12 semanas estudadas é outro: [Painel de estudo](notebook-dashboard.md).

## Fluxo

1. Com um Caderno aberto, a tela inicial mostra a faixa: hoje (com os atrasados), amanhã e os próximos 7 dias. Tocar num dia ou em "Abrir calendário" leva à tela. Com algo para hoje, "Revisar a fila do dia" abre a [Fila do dia](daily-queue.md).
2. A tela tem duas vistas: "Próximos dias" (a inicial no celular) e "Mês" (a inicial no computador). Com mais de um Caderno em revisão, o filtro deixa um só. O atalho do card já abre com o Caderno dele escolhido.
3. No dia de hoje, "Revisar" abre a [revisão do conteúdo](notebook-review.md). Ao concluir, a pessoa volta aos "Cadernos abertos". O dia de hoje também tem "Revisar a fila do dia", que some quando o filtro escolhe um entre vários Cadernos, porque a fila é de todos. Sem nada para hoje, mas com itens marcados "Revisar", aparece no lugar "Sessão de erros", que abre a mesma tela na [sessão](error-session.md).
4. O link do topo volta para a tela de onde a pessoa veio, a inicial ou "Cadernos abertos", com o foco no botão usado. Uma revisão aberta pelo calendário também volta para ele. O "voltar" do navegador faz o mesmo. Pelo endereço direto, a volta é para o início.

## Regras e limites

- `reviewCalendar` é a única função do vencimento por dia. A fila do dia, o `.ics`, o jardim e o adiar partem dela.
- Só entram os conteúdos em revisão (`inReview`), um por um. Caderno de recordação não aparece nos dias nem no filtro, e não tem o atalho no card. Só com Cadernos de recordação abertos, o calendário aparece sem revisões.
- Os atrasados contam no dia de hoje, com há quantos dias. O dia é o do aparelho, e a tela se refaz quando ele muda.
- Um conteúdo revisado hoje não volta hoje, nem se o fuso do aparelho mudar durante a visita: conta em amanhã ([regra completa](notebook-review.md#regras)).
- "Próximos 7 dias" conta hoje.
- Cada dia mostra 5 conteúdos, os mais atrasados primeiro. "Mostrar mais" abre o resto no lugar.
- A grade do mês mostra só a quantidade. A semana começa pelo dia do idioma da interface.
- "Revisar" só existe em hoje. Se o conteúdo saiu da revisão enquanto a tela estava aberta, um aviso explica.
- Cadernos com duas cópias em conflito, ou à espera do `.shn` ou do JSON, ficam fora: um aviso diz quantos são e leva a eles.

## Acessibilidade e idiomas

Na grade do mês, as setas do teclado andam pelos dias, e cada dia diz a data e a quantidade por extenso. Os atrasados levam texto, não só cor. Em 320 px de largura, nada passa da tela, em nenhum mês nem idioma, e o dia, o total e os atrasados de dois dígitos não se sobrepõem. Testado com axe. Textos nos 8 idiomas.

## Privacidade

Tudo é calculado na hora a partir dos Cadernos abertos. Nada é salvo no navegador nem no arquivo, e o formato do Caderno não muda.

## Evolução

Arquivo `.ics` ([Prompt 44](../../prompts/abertos/44-base-comum-calendario-ics-e-privacidade.md)) e adiar revisões ([Prompt 68](../../prompts/abertos/68-adiar-licoes-e-modo-ferias.md)).
