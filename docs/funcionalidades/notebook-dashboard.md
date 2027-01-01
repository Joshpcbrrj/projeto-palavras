# Painel de estudo e calendário

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                    |
| Acesso   | Card "Cadernos abertos"; o painel no início do PDF e do EPUB do Caderno                                                                                                                                                                                                                                                                                       |
| Módulos  | [`study/notebook-study.js`](../../js/study/notebook-study.js), [`study/notebook-dates.js`](../../js/study/notebook-dates.js), [`study/notebook-content.js`](../../js/study/notebook-content.js), [`ui/notebookCalendar.js`](../../js/ui/notebookCalendar.js)                                                                                                  |
| Testes   | [`notebook-study.test.js`](../../tests/notebook-study.test.js), [`notebook-dashboard.test.js`](../../tests/notebook-dashboard.test.js), [`notebook-calendar.test.js`](../../tests/notebook-calendar.test.js)                                                                                                                                                  |
| Formatos | [FORMATO-CADERNO, "Histórico de estudo" e "Cálculos"](../FORMATO-CADERNO.md#histórico-de-estudo-p9b)                                                                                                                                                                                                                                                          |
| Decisões | 9 (o que conta como dia de estudo), 53 (Caderno de recordação)                                                                                                                                                                                                                                                                                                |
| Origem   | [Prompt 8 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/08-painel-de-estudo-do-caderno-metadados-e.md), [Prompt 9 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/09-sumario-com-datas-e-calendario-de-estudo.md) |

## Objetivo

Mostrar a constância do estudo e o que há para revisar.

## Comportamento

- Sequência atual, maior sequência, total de dias de estudo, quando a sequência quebrou, revisões atrasadas, de hoje e a próxima revisão, e o status do Caderno.
- No card "Cadernos abertos", a situação da revisão fica à vista. O calendário começa recolhido, e a linha dele já mostra a sequência atual e o recorde.
- Calendário das últimas 12 semanas (`CALENDAR_WEEKS`), com a semana começando pelo dia do idioma da interface.
- No PDF e no EPUB, `hoje` é a data da geração.
- Caderno de recordação: sem fila nem "Próxima revisão". O status é "Caderno de recordação: sem revisões programadas", e o calendário continua.

## Regras e limites

- O histórico `diasEstudo` guarda até 3.650 dias. Passado o limite, o mais antigo sai, e o total e o recorde contam só os guardados.
- Contam como dia de estudo, uma vez por dia: a revisão concluída de um conteúdo, um conteúdo novo e a edição do corpo de um conteúdo (Decisão 9; editar só tipo, campos e etiquetas não conta, ver [Editar um conteúdo](content-edit.md)).
- Gerenciar, editar o Caderno e as notas não contam como dia de estudo.
- "Última revisão" é a última revisão concluída no app (`ultimaRevisao`). O PDF e o EPUB avisam que aberturas do arquivo fora do app não são registradas.

## Acessibilidade

- Cada dia do calendário tem rótulo com a data e "estudou" ou "não estudou".
- As marcas "Atrasada", "Para hoje" e "Pendente" do sumário levam texto, não só cor, também no PDF impresso e nos leitores de EPUB sem cor.

## Formatos

O calendário de 12 semanas é o limite do que a recuperação devolve: os dias anteriores se perdem ([Refazer o Caderno](notebook-recovery.md)).

## Evolução

O que revisar em cada dia, em todos os Cadernos abertos: [Calendário de revisões](review-calendar.md). Estatísticas: [Prompt 53](../../prompts/abertos/53-estatisticas-de-estudo-no-app-no-pdf.md).
