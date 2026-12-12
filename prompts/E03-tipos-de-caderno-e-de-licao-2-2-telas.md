# PROMPT E03 (2/2) — Tipos de Caderno e de lição: escolher o tipo, os campos e as etiquetas nas telas

- [ ] Feito

```txt
Escopo: escolher o tipo e o modo de revisão ao criar o Caderno, e o tipo, os campos e as etiquetas ao acrescentar e editar uma lição, com a troca de tipo que guarda os campos. O catálogo, o modelo, o validador, a regra de idioma, o card, o PDF, o EPUB e a recuperação já vieram na E03 (1/2). Fica para depois: tablaturas e partituras (blocos de música no editor, E08; as cifras já são escritas em Markdown e o tipo `cifra` fica reservado, Decisão 69c), a discografia (Decisão 56, horizonte), Matemática (Decisão 60), campos criados pela pessoa (E09, Decisão 69d), o nome do arquivo e o "Renomear" (E10, Decisão 70, já feita antes desta parte), ícones de cada tipo (43), revisão dos materiais com origem (34 a 36, no ciclo 05 depois desta parte).

Contexto: Projeto SkillHNotes, etapa E03 da série E (Decisão 48), segunda parte (divisão feita no ciclo 05 da E02, 11/12/2026). Decisão 55 (a) trocar o tipo da lição sem outro Caderno, (d) campos guardados ao trocar o tipo, (e) etiquetas; Decisão 53 (b) e (e): o modo de revisão escolhido ao criar e "Estudar" inicial pelo tipo; Decisão 64 (idioma por lição fora de Idiomas); Decisão 69 (Culinária e Misto no catálogo, campos e nomes da 1/2); Decisão 68 (d): a lógica das telas (tipos compatíveis, troca de tipo, etiquetas) vai para módulos puros de js/study/, e js/ui/notebookActions.js e js/ui/notebookEdit.js só montam e ligam, para não aumentar o que a E07 vai dividir. Ler o relatório do PR da E03 (1/2) e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: as mesmas da E03 (1/2). Depende da E03 (1/2) e da E10.

Tarefa: Permitir escolher o tipo do Caderno e o modo de revisão ao criar, e o tipo, os campos e as etiquetas de cada lição ao acrescentar e editar, sem mudar o fluxo de estudo.

## 1. Pré-condições
- A E03 (1/2) e a E10 estão mescladas na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).

## 2. Levantamento antes de editar
- O catálogo da E03 (1/2) em js/config.js (`NOTEBOOK_TYPE_CATALOG`, `LESSON_TYPE_CATALOG`, `LESSON_FIELDS`, reservados `discografia` e `cifra`), o módulo js/study/notebook-types.js e o que o relatório dela registrou (docs/FORMATO-CADERNO.md, "Tipos de Caderno e de lição").
- js/ui/notebookActions.js (`openCreateNotebook`, `openAppendLesson`, `CREATE_NOTEBOOK_TEXTS`), js/ui/notebookEdit.js (`openEditLesson`), js/study/notebook-edit.js (`editLesson`), js/study/notebook-material.js (`createNotebookFromMaterial`, `appendLessonFromMaterial`), js/study/review-mode.js (E01) e `newNotebookVersion` (js/study/lesson-review.js).
- js/ui/dialog.js (`openDialog`) e e2e/notebook.spec.js.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Criar Caderno
- Escolher o tipo (padrão Idiomas; os 9 tipos do catálogo, com Culinária e Misto; Discografia fora da lista) e o modo de revisão da E01 (padrão: escada; nos tipos fora de Idiomas, propor o padrão no plano). As lições criadas recebem "Estudar" pelo tipo (regra da 1/2).
- Nos tipos fora de Idiomas, o idioma do Caderno é só o padrão das lições novas (Decisão 64): o texto da tela diz isso.

## 4. Acrescentar e editar lição
- O tipo da lição (os sugeridos do Caderno primeiro, os outros depois, só os compatíveis com o corpo), os campos do tipo e as etiquetas.
- Trocar o tipo guarda os `campos` que o tipo novo não usa (Decisão 55d), sem mostrá-los no formulário; função pura em js/study/, com teste. A medição da 1/2 confirmou a regra (Decisão 69e).
- Etiquetas: acrescentar e tirar, com as regras do validador (sem repetição, limites), e as etiquetas já usadas no Caderno como sugestão.
- Editar o tipo, os campos ou as etiquetas não conta como dia de estudo; a versão nova sai uma vez por download (`newNotebookVersion`).

## 5. Estilo e acessibilidade
- Estilos com os tokens de css/base.css, sem depender só da cor; o visual definitivo é do Prompt 43. Diálogos por `openDialog`. Acessível pelo teclado, com rótulos.

## 6. Textos nos 8 idiomas
Opções da criação, rótulos do tipo, dos campos e das etiquetas, mensagens, com o teste de paridade.

## 7. Testes (os dois lados de cada condição)
- Criar com cada tipo e modo; padrão Idiomas e escada; "Estudar" inicial em Idiomas e em outro tipo.
- Acrescentar e editar com tipo, campos e etiquetas; tipo incompatível com o corpo fora da lista; trocar o tipo guarda os campos; etiquetas repetidas recusadas.
- Edição não conta como dia de estudo; versão nova uma vez por download.
- Teste de ponta a ponta (fluxo novo de tela, regra do CLAUDE.md) com o axe: criar um Caderno de Música, acrescentar uma letra em outro idioma com campos e etiquetas, trocar o tipo, baixar. A cobertura não cai.

## 8. Critérios de aceitação
- Um Caderno de Música criado no app, com letras em dois idiomas, campos e etiquetas, passa por JSON → PDF/EPUB → reabrir com o JSON idêntico, e as lições nascem sem "Estudar".
- Criar um Caderno sem mexer nas opções novas dá o mesmo Caderno de antes (Idiomas, escada).

## 9. Parar e perguntar
- Campo ou tipo que não está no catálogo da 1/2; mudança no fluxo de estudo por tipo (princípio 3).
- Qualquer mudança no pacote ou em campo existente do Caderno.
- Ideias novas (discografia, ícones) vão para o relatório; campos criados pela pessoa são da E09.

## 10. Documentação
docs/FORMATO-CADERNO.md (se a troca de tipo mudar algo do formato), docs/ARQUITETURA.md (telas e função de troca de tipo) e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): criar um Caderno de cada tipo, acrescentar lições de tipos diferentes, trocar o tipo de uma lição, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/caderno-tipos-telas`.
- Commit: `feat: choose notebook and lesson types, fields and tags in the app`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Telas, padrão do modo por tipo, troca de tipo, etiquetas, testes (com números), cobertura e o que os Prompts 34 a 36 precisam rever.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
