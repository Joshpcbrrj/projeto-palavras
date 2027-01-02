# Editar um conteúdo e "Novo conteúdo"

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Conteúdos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Acesso   | Botão "Editar" de cada conteúdo no card "Cadernos abertos"; "Editar Caderno" → "Editar um conteúdo" na tela inicial; botão "Novo conteúdo" do card                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Módulos  | [`ui/moreOptions.js`](../../js/ui/moreOptions.js), [`study/content-edit.js`](../../js/study/content-edit.js), [`study/notebook-edit.js`](../../js/study/notebook-edit.js), [`study/notebook-items.js`](../../js/study/notebook-items.js), [`ui/notebookEdit.js`](../../js/ui/notebookEdit.js), [`ui/newLessonType.js`](../../js/ui/newLessonType.js), [`ui/writtenLesson.js`](../../js/ui/writtenLesson.js), [`screens/ContentEditorScreen.js`](../../js/screens/ContentEditorScreen.js)                                                                                                                                                                                   |
| Testes   | [`more-options.test.js`](../../tests/more-options.test.js), [`content-edit.test.js`](../../tests/content-edit.test.js), [`content-edit-screen.test.js`](../../tests/content-edit-screen.test.js), [`notebook-edit.test.js`](../../tests/notebook-edit.test.js), [`notebook-items.test.js`](../../tests/notebook-items.test.js), [`lesson-details-screen.test.js`](../../tests/lesson-details-screen.test.js), [`written-lesson-card.test.js`](../../tests/written-lesson-card.test.js), [`content-note-screen.test.js`](../../tests/content-note-screen.test.js), [`e2e/content.spec.js`](../../e2e/content.spec.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js) |
| Formatos | [FORMATO-CADERNO, "Editar um conteúdo" e "Campos por item"](../FORMATO-CADERNO.md#editar-um-conteúdo-p5d-e-p5e)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Decisões | 83 (editor geral e o de Idiomas), 85 (volta ao card, tradução, "Novo conteúdo"), 55d (campos guardados na troca de tipo), 101 (Nota de cada conteúdo)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Origem   | [Prompt 13 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/13-editar-licoes-do-caderno.md), [Estabilização 01](https://github.com/Joshpcbrrj/projeto-palavras/blob/a6b1f84b71d605fcb245e9a3a1f67c4315630e26/prompts/estabilizacao/feitos/01-integridade-do-editor.md) · [Prompt 3 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)                                                                                                                                                           |

## Objetivo

Corrigir ou ampliar um conteúdo que já está num Caderno, e acrescentar conteúdos novos escritos no app.

## Fluxo normal

- **Tipos do editor geral** (todos menos Palavras, Frases e Texto de Idiomas): "Editar" abre o editor geral com o conteúdo, o Caderno e "Conteúdo N". "Salvar no Caderno" aplica e volta ao card ("Conteúdo editado.").
- **Palavras e Frases:** o diálogo "Editar conteúdo" edita significado, nota e contexto (só Palavras), remove itens (com confirmação) e acrescenta itens, um por linha (entram sem progresso). Depois vêm a Nota e "Mais opções", recolhida, com a variante, o tipo, os campos e as etiquetas (Decisão 124c).
- **Texto de Idiomas:** o mesmo diálogo acrescenta parágrafos no fim. As marcações "Revisar" e a tradução alinhada dos trechos antigos continuam valendo. Com tradução alinhada, cada trecho novo pede a sua tradução, uma por linha.
- **Texto com tradução:** abre no editor geral, com o texto, a tradução de cada trecho e o idioma dela editáveis ([como funciona](content-create.md#texto-com-tradução)). O trecho sem tradução não impede de salvar.
- **Corpo com tradução nos outros tipos do editor geral:** o trecho que não mudou fica com a tradução e a marcação "Revisar", mesmo em outro lugar. O trecho novo ou alterado pede a tradução.
- **Nota do conteúdo:** no editor geral, o campo "Nota (opcional)"; no diálogo de Idiomas, "Nota do conteúdo (opcional)", abaixo dos itens ou dos parágrafos, com a mesma barra. Apagar o texto tira a Nota. O campo "Nota" de cada item continua separado.
- **Variante:** nos idiomas com mais de uma variante, dá para trocar a variante sem perder o progresso, dentro do idioma-base do Caderno. Fora do tipo Idiomas, o conteúdo pode passar para qualquer idioma.
- **"Novo conteúdo":** primeiro a escolha do tipo, entre os que o Caderno aceita. Os tipos do editor geral abrem o editor com este Caderno já escolhido; os de Idiomas, o diálogo, com o tipo, o idioma, o título e o texto à vista e as etiquetas em "Mais opções".

## Alternativas e cancelamento

- Trechos sem tradução: "Completar" ou "Salvar sem a tradução alinhada" (a tradução de todos os trechos sai).
- Se o Caderno fechar durante a edição: "Este Caderno não está mais aberto. Abra o arquivo dele de novo para editar."
- Sair do editor com mudanças pergunta antes.

## Regras

- Editar não é revisar: a etapa e a data de revisão do conteúdo não mudam.
- Editar o corpo conta como dia de estudo (Decisão 9). Editar só tipo, campos, etiquetas e a Nota não conta. Nos dois casos, a versão nova sai uma vez por download.
- Um item que já está no conteúdo não entra de novo ("Essa palavra já está neste conteúdo."). Salvar sem nenhuma mudança é recusado.
- O Caderno leve aberto sozinho ("Aguardando o Caderno") não mostra a lista nem o botão "Editar".
- Trocar o tipo guarda os campos que o tipo novo não usa.

## Acessibilidade e idiomas

Diálogos por `openDialog`. O foco volta ao card do conteúdo. Textos nos 8 idiomas.

## Evolução

Escolha da tradução embaixo ou ao final por conteúdo: [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md).
