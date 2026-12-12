# PROMPT E12 — "Editar Caderno": tipo restrito, "Tornar Misto" e "Desfazer"

- [x] Feito

```txt
Escopo: o "Editar Caderno" no card da tela Revisar (e, se o plano mostrar que vale, no Gerenciar), que reúne o que muda no Caderno inteiro (título, tipo e o que o plano propuser); o aviso de que o tipo do Caderno é restrito quando a pessoa escolhe um tipo de lição que ele não aceita, com a opção "Tornar Misto"; o "Desfazer", que volta ao tipo anterior e mantém as lições de outros tipos que já existem. Fica para depois: o Caderno sem nenhuma lição (v2 do formato, Prompt 46), o visual definitivo (Prompt 43), os campos criados pela pessoa (E09).

Contexto: Projeto SkillHNotes, etapa E12 da série E (Decisão 48). Decisão 73 (pedido do dono do projeto durante a E11, 12/12/2026). A E11 (Decisão 71) definiu o que cada tipo de Caderno aceita (regra B: o Idiomas aceita Palavras, Frases e Texto; o Misto, tudo; os outros tipos, os sugeridos, a Anotação e as lições de estudo da língua), numa função única (`acceptedLessonTypes`, em js/study/notebook-types.js), e a regra recusa nas operações (`tipoRecusado`) e nas telas; o validador não recusa, e a marca " · Misto" (`isMixed`) mostra as lições fora da regra. A E11 não fez a troca do tipo do Caderno: ela fica aqui, no "Editar Caderno". Decisões 55 (a: trocar o tipo do Caderno), 22 (idioma-base do Idiomas), 64 (idioma por lição fora de Idiomas), 69 (Misto), 70 (Renomear), 53 (modo de revisão) e a regra "Dados do usuário" do CLAUDE.md. Ler o relatório do PR da E11 e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto, 12/12/2026: "Independente do tipo do caderno, o usuário pode adicionar outros tipos. Mas o sistema deve avisar que o tipo do caderno escolhido é restrito, em seguida dar a opção de tornar misto. Também quero que tenha a opção de desfazer, mas desfazendo o sistema passa a não aceitar novos tipos de lição, mas mantém as diferentes que já existem. Isso deve ser feito na opção de editar caderno, que também deve aparecer na tela." Depende da E11.

Tarefa: Deixar a pessoa sair da regra do tipo do Caderno sem perder nada: avisar que o tipo é restrito, oferecer "Tornar Misto" e permitir desfazer, a partir de um "Editar Caderno" visível na tela.

## 1. Pré-condições
- A E11 e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão.

## 2. Levantamento antes de editar
- js/study/notebook-types.js (`acceptedLessonTypes`, `acceptsLessonType`, `refusedLessons`, `isMixed`), js/study/lesson-details.js (`lessonTypeOptions`, `applyLessonDetails`), js/study/notebook.js (`newLesson`, `tipoRecusado`) e js/study/written-lesson.js.
- js/ui/openNotebooks.js (o card: "Renomear", "Nova lição", selo "Editado", `origin` e `pendingDownload`), js/study/open-notebooks.js (`appendOpenLesson`, `applyOpenEdit`, `showsEditedBadge`, `downloadVersion`), js/study/notebook-name.js (`applyOpenRename`), js/ui/notebookRename.js, js/ui/writtenLesson.js, js/ui/lessonDetailsForm.js, js/ui/notebookActions.js (`openAppendLesson`, "Incrementar ao Caderno") e js/ui/notebookEdit.js (troca do tipo da lição).
- O Gerenciar (js/screens/ManageNotebookScreen.js, js/study/manage-session.js, js/study/notebook-manage.js: `renameNotebook`, `setReviewMode`, "Desfazer" da sessão).
- js/screens/MenuScreen.js (o "Criar Caderno" da tela inicial abre `openCreateWrittenNotebook`, de js/ui/writtenLesson.js).
- e2e/create-notebook.spec.js e e2e/notebook.spec.js.
- Regra 68(d): a lógica nova (tipo restrito, "Tornar Misto", "Desfazer", troca do tipo) fica num módulo puro de js/study/, e o diálogo do "Editar Caderno" num arquivo próprio de js/ui/ (como js/ui/notebookRename.js), sem aumentar o js/ui/openNotebooks.js (791 linhas no ciclo 05 da E11), que a E07 vai dividir.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. O que muda (Decisão 73)
- **Decidido:** a pessoa pode acrescentar uma lição de qualquer tipo em qualquer Caderno. Quando o tipo da lição não é aceito pelo tipo do Caderno, o app avisa que o tipo do Caderno é restrito e oferece "Tornar Misto"; com a escolha, o Caderno passa a ser Misto e a lição entra. Sem a escolha, nada muda.
- **Decidido:** "Desfazer" volta o Caderno ao tipo anterior. Daí em diante, o app volta a não aceitar tipos de lição novos fora da regra, mas as lições de outros tipos que já existem ficam (com a marca " · Misto" calculada, como hoje num arquivo de outra versão).
- **Decidido:** isso fica no "Editar Caderno", que aparece na tela (no card da tela Revisar).
- **Analisar e propor no plano:**
  - Onde o aviso e o "Tornar Misto" aparecem: no "Nova lição", no "Criar Caderno" da tela inicial, no "Incrementar ao Caderno", no "Editar lição" (troca do tipo) e no Gerenciar. Propor se a escolha do tipo da lição mostra todos os tipos, com os não aceitos marcados (sem depender só da cor), ou só os aceitos e um link "Outros tipos".
  - O que o "Editar Caderno" reúne: título (o "Renomear" da E10 passa para dentro dele ou continua ao lado), tipo, criador, idioma padrão das lições, modo de revisão (hoje no Gerenciar). Propor também se ele entra no Gerenciar (PDF e EPUB).
  - Trocar o tipo para outro tipo fixo pelo "Editar Caderno" (não só desfazer o Misto): com lições fora da regra, recusar com a lista das lições, ou aceitar e manter as lições, como o "Desfazer". Para Idiomas, a regra do idioma-base (Decisão 22) continua no validador.
  - O "Desfazer": só na visita (em memória, como o "Desfazer" do Gerenciar) ou também depois de baixar e reabrir. No segundo caso, o Caderno precisa lembrar o tipo anterior: um campo opcional novo do Caderno v1 (por exemplo, `tipoAnterior`), que passa pela regra dos formatos (só campos opcionais) e pelo docs/FORMATO-CADERNO.md. Parar e perguntar antes de criar o campo.
  - Versão e dia de estudo: trocar o tipo não conta como dia de estudo e gera a versão nova uma vez por download (`newNotebookVersion`), como o "Renomear". "Tornar Misto" junto com uma lição nova: a lição conta o dia, a troca não.

## 4. Estilo e acessibilidade
- Estilos com os tokens de css/base.css, sem depender só da cor; o visual definitivo é do Prompt 43. Diálogos por `openDialog` (ou `confirmar`). Acessível pelo teclado, com rótulos, e o foco volta para quem abriu.

## 5. Textos nos 8 idiomas
O botão "Editar Caderno", o aviso de tipo restrito, "Tornar Misto", "Desfazer" e as mensagens, com o teste de paridade.

## 6. Testes (os dois lados de cada condição)
- Lição de tipo não aceito: com "Tornar Misto", o Caderno vira Misto e a lição entra; sem, nada muda.
- "Desfazer": o tipo anterior volta, as lições de outros tipos ficam e a marca " · Misto" aparece; uma lição nova fora da regra volta a pedir o aviso.
- Versão nova uma vez por download e nenhum dia de estudo pela troca; a lição nova conta o dia.
- Ida e volta: o Caderno com o tipo trocado e desfeito passa por JSON → PDF/EPUB → reabrir com o JSON idêntico (e com o campo novo, se o dono do projeto aprovar).
- Teste de ponta a ponta com o axe: num Caderno de Música, escrever uma Receita, ver o aviso, "Tornar Misto", desfazer, conferir que a Receita ficou e que uma Receita nova pede o aviso de novo; baixar e reabrir. A cobertura não cai.

## 7. Critérios de aceitação
- A pessoa acrescenta qualquer tipo de lição em qualquer Caderno, com o aviso e a escolha de "Tornar Misto".
- O "Desfazer" volta ao tipo anterior sem apagar nenhuma lição.
- O "Editar Caderno" aparece na tela, e as regras são as mesmas em toda parte (a função única da E11).

## 8. Parar e perguntar
- Os itens "Analisar e propor no plano" do item 3.
- Qualquer campo novo ou mudança em campo existente do Caderno.
- Mudança no fluxo de estudo por tipo (princípio 3).
- Ideias novas vão para o relatório.

## 9. Documentação
docs/ARQUITETURA.md, docs/FORMATO-CADERNO.md (o que cada tipo aceita, o "Tornar Misto" e o "Desfazer"), README.md e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a etapa mexe com `--project=webkit --repeat-each=5` (o "Desfazer" do Gerenciar teve uma corrida que só o WebKit da CI mostrou, na E11). superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): acrescentar lições de outros tipos num Caderno de cada tipo fixo, "Tornar Misto", desfazer, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/editar-caderno-tipo-misto`.
- Commit: `feat: edit the notebook and turn it mixed when a lesson needs another type`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
O "Editar Caderno" (o que reúne e onde aparece), o aviso e o "Tornar Misto", o "Desfazer" (na visita ou com o campo novo), testes (com números), cobertura e o que muda para o Prompt 43 e para a E09.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
