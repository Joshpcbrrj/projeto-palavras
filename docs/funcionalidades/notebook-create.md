# Criar Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Acesso   | Tela inicial, botão "Criar Caderno" (`#/`); subpágina Idiomas, com o tipo Idiomas já escolhido (`#/idiomas`)                                                                                                                                                                                                                                                                                                                                                                                                 |
| Módulos  | [`ui/moreOptions.js`](../../js/ui/moreOptions.js), [`study/written-lesson.js`](../../js/study/written-lesson.js), [`study/notebook.js`](../../js/study/notebook.js), [`study/lesson-details.js`](../../js/study/lesson-details.js), [`ui/writtenLesson.js`](../../js/ui/writtenLesson.js), [`ui/lessonDetailsForm.js`](../../js/ui/lessonDetailsForm.js), [`ui/homeActions.js`](../../js/ui/homeActions.js)                                                                                                  |
| Testes   | [`more-options.test.js`](../../tests/more-options.test.js), [`written-lesson.test.js`](../../tests/written-lesson.test.js), [`written-lesson-screen.test.js`](../../tests/written-lesson-screen.test.js), [`notebook-create.test.js`](../../tests/notebook-create.test.js), [`e2e/create-notebook.spec.js`](../../e2e/create-notebook.spec.js)                                                                                                                                                               |
| Formatos | [FORMATO-CADERNO, "Estrutura" e "Tipos de Caderno e de conteúdo"](../FORMATO-CADERNO.md#estrutura-versão-1)                                                                                                                                                                                                                                                                                                                                                                                                  |
| Decisões | 71 (Caderno na tela inicial), 53 (modo de revisão), 55, 64 e 69 (tipos), 73 (tipo restrito)                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Origem   | [Prompt 12 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/12-criar-converter-e-incrementar-o-caderno.md), [E03 2/2](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E03-tipos-de-caderno-e-de-licao-2-2-telas.md), [E11](https://github.com/Joshpcbrrj/projeto-palavras/blob/3b15fc7f9e2430b7ee3dd9983415eecb73aaf720/prompts/feitos/E11-criar-caderno-na-tela-inicial.md) |

## Objetivo

Começar um Caderno sem precisar de um material antes. O Caderno nasce com o primeiro conteúdo, escrito no próprio app.

## Fluxo normal

1. "Criar Caderno" abre o diálogo com o essencial: título, tipo e idioma do Caderno (o idioma-base no tipo Idiomas, fixo depois; nos outros tipos, o idioma padrão dos conteúdos) e o primeiro conteúdo (tipo, título e texto). O criador, o modo de revisão, os campos do tipo e as etiquetas ficam em "Mais opções", recolhida, que mostra os valores atuais e abre sozinha quando há um erro num campo dela (Decisão 124c). Sem mexer nas opções, nasce um Caderno de Idiomas com a escada.
2. Palavras e Frases levam um item por linha (linhas vazias, espaços das pontas e repetições saem). Os tipos de texto levam o texto inteiro.
3. Sem título do conteúdo, vale a primeira linha do texto, até 80 caracteres (`WRITTEN_TITLE_LENGTH`).
4. O Caderno criado abre na tela Revisar, no card "Cadernos abertos", com o nome `caderno_<título>.shn`, e ainda não está em nenhum arquivo. O estado do salvamento diz isso até a pessoa usar "Salvar meu Caderno", que baixa o `.shn` ([Salvar meu Caderno](notebook-save.md)).

## Alternativas e cancelamento

- Na subpágina Idiomas, o diálogo já vem com o tipo Idiomas.
- Com "Texto com tradução" no primeiro conteúdo, o diálogo mostra o idioma da tradução e um campo para cada trecho; dá para deixar algum para depois.
- Um tipo de conteúdo que o tipo do Caderno não aceita mostra o aviso de tipo restrito, com "Tornar Misto" ([Editar Caderno](notebook-edit.md)).
- Fechar ou cancelar o diálogo não cria nada.

## Regras e limites

- Os tipos oferecidos são os que o tipo do Caderno aceita ([Tipos](notebook-types.md)): Idiomas aceita Palavras, Frases, Texto e Texto com tradução; o Misto aceita todos. "Este Caderno recebe:" os mostra no diálogo.
- O modo de revisão padrão é a escada `REVIEW_STEPS` ([Modo de revisão](review-mode.md)).
- Título e criador: até 200 caracteres. Campos de texto curto: até 200. Etiquetas: até 20, de até 40 caracteres.
- O primeiro conteúdo vazio é recusado ("Escreva o texto do conteúdo.").
- Um Caderno tem até 500 conteúdos (`MAX_LESSONS`, mensagem "O Caderno chegou ao limite de 500 conteúdos.").
- Com "Tornar Misto" no aviso de tipo restrito, o Caderno nasce Misto e guarda o tipo escolhido na visita, para o "Desfazer".

## Privacidade

O Caderno fica só na memória da página até o download. Recarregar sem baixar perde o Caderno, e o app pergunta antes de sair ([Privacidade](privacy.md)).

## Acessibilidade e idiomas

O diálogo abre por `openDialog` (foco preso, Esc fecha e o foco volta ao botão). Textos nos 8 idiomas da interface.

## Evolução

- Etiquetas de revisão e limite escolhido por conteúdo (Decisão 75): [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md).
- Campos criados pela pessoa: [Prompt 12](../../prompts/abertos/12-campos-personalizados-do-caderno.md).
