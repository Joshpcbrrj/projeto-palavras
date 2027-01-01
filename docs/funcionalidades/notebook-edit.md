# Editar Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Acesso   | Tela inicial, "Editar Caderno" (escolhe um Caderno aberto ou "Abrir outro arquivo"); botão "Editar Caderno" do card "Cadernos abertos"; Gerenciar Caderno, em "Dados do Caderno"                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Módulos  | [`study/notebook-type-change.js`](../../js/study/notebook-type-change.js), [`study/notebook-manage.js`](../../js/study/notebook-manage.js) (`renameNotebook`), [`ui/editNotebook.js`](../../js/ui/editNotebook.js), [`ui/restrictedType.js`](../../js/ui/restrictedType.js), [`ui/chooseNotebook.js`](../../js/ui/chooseNotebook.js)                                                                                                                                                                                                                                                                                                                 |
| Testes   | [`notebook-type-change.test.js`](../../tests/notebook-type-change.test.js), [`open-notebooks-type.test.js`](../../tests/open-notebooks-type.test.js), [`choose-notebook.test.js`](../../tests/choose-notebook.test.js), [`edit-notebook-card.test.js`](../../tests/edit-notebook-card.test.js), [`edit-notebook-screen.test.js`](../../tests/edit-notebook-screen.test.js), [`restricted-type-screen.test.js`](../../tests/restricted-type-screen.test.js), [`home-notebook-choice.test.js`](../../tests/home-notebook-choice.test.js), [`e2e/edit-notebook.spec.js`](../../e2e/edit-notebook.spec.js), [`e2e/home.spec.js`](../../e2e/home.spec.js) |
| Formatos | [FORMATO-CADERNO, "O nome dos arquivos" ("Renomear")](../FORMATO-CADERNO.md#o-nome-dos-arquivos) e "Tipos de Caderno e de conteúdo"                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Decisões | 73 (Editar Caderno, tipo restrito, Tornar Misto, Desfazer), 70 (nome e Renomear), 74(g) (escolha na tela inicial), 83 (Editar um conteúdo)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Origem   | [E10](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E10-nome-do-caderno-e-dos-arquivos.md), [E12](https://github.com/Joshpcbrrj/projeto-palavras/blob/7cd9fc36dac0acfdc88ba200b67a355b753be545/prompts/feitos/E12-editar-caderno-tipo-restrito-e-misto.md)                                                                                                                                                                                                                                                                                                                             |

## Objetivo

Mudar os dados do Caderno inteiro: título, criador e tipo.

## Fluxo normal

1. Pela tela inicial, a pessoa escolhe o Caderno no diálogo "Escolha o Caderno" (os abertos nesta visita) ou usa "Abrir outro arquivo". Sem Caderno aberto, o seletor de arquivo abre direto.
2. O diálogo "Editar Caderno" mostra título, criador e tipo, com a validação no próprio diálogo.
3. No card, o Caderno ganha o selo "Editado nesta visita" até o `.shn` ou o JSON ser baixado. No Gerenciar, a mudança entra na lista de alterações e no "Desfazer".
4. Em "Conteúdos do Caderno", à parte dos dados, ficam "Editar um conteúdo" (pede o número e o título, [Editar um conteúdo](content-edit.md)) e "Gerenciar páginas e conteúdos", que abre o Gerenciar com o Caderno escolhido, sem pedir o arquivo de novo. O que mudou nos dados é salvo antes.

## Alternativas

- **Tipo que não aceita os conteúdos atuais:** a troca é aceita, e os conteúdos ficam, com a marca " · Misto". O diálogo diz quantos.
- **Tipo restrito ao acrescentar um conteúdo:** o aviso oferece "Tornar Misto" (`needsMixed`). O mesmo aviso aparece em "Novo conteúdo", "Criar Caderno", "Incrementar ao Caderno" e "Editar conteúdo".
- **Desfazer:** com o tipo anterior ao "Tornar Misto" guardado na visita, o botão "Desfazer" volta ao tipo anterior. Os conteúdos de outros tipos continuam no Caderno, mas os novos desse tipo são recusados.
- Cancelar ou Esc fecha sem mudar nada.

## Regras e limites

- Título vazio ou com mais de 200 caracteres é recusado.
- Editar o Caderno não conta como dia de estudo. A versão nova sai uma vez por download (`newNotebookVersion`).
- Depois de renomear, os downloads saem como `caderno_<título novo>`. Desfazer no Gerenciar volta ao nome do arquivo aberto.
- O tipo anterior do "Tornar Misto" existe só na visita: não há campo novo no JSON.
- Um Caderno em conflito de cópias é recusado, com a orientação de resolver antes ([Cópias](notebook-conflicts.md)).

## Acessibilidade e idiomas

Diálogos por `openDialog`, com o foco de volta em quem abriu, também depois de o card ser redesenhado: "Editar" do mesmo conteúdo ou "Editar Caderno". Textos nos 8 idiomas.

## Evolução

"Editar Caderno" em dois níveis (Decisão 81, questão 07): [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md).
