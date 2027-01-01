# PROMPT 6 — Subtelas da tela inicial: cada caminho com a mesma organização

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é deste prompt.

## Objetivo

Cada tela aberta a partir da tela inicial fala a mesma língua dela: a pessoa sabe onde está, como voltar e o que fazer primeiro, sem perder nenhuma função. Pedido do dono (12/12/2026): "Quero cuidar também das subtelas que abrem a partir da tela principal."

## Estado atual

A E13 organizou a tela inicial pelo Caderno, e o Prompt 3 (feito) trocou a parte de baixo por "Criar conteúdo" e "Continuar". As telas do calendário (4), da fila do dia e da sessão de erros (4b), do `.shn` e do "Verificar arquivo" (4c) e o visualizador (5) já nasceram depois disso. As mais antigas ainda têm a organização anterior:

- Revisar, com as áreas PDF, EPUB e Cadernos abertos.
- Gerenciar, separado por formato.
- Textos, Frases e Palavras, pensadas como a entrada do app.
- Diálogos que cresceram etapa a etapa.

## Pré-condições e dependências

- Prompt 5 (feito) e o ciclo 05 dele mesclados na `main`.
- Demos aprovadas antes de qualquer código.

## Decisões

- **Em vigor:** 8, 50, 53, 67, 68, 71, 73, 74c, 80, 81, 94, 102n e 119. Os nomes "Marcador com imagens" e "Marcador sem imagens" só mudam no 28 (119e).
- **Respondidas com as demos:** as quatro propostas de "Analisar e propor no plano" e o "Adicionar ao caderno" do fim do estudo ([Decisão 124](../../DECISOES.md)).

## Leitura específica

- PRs da E13 (#97 e #99), com a tabela "Sem perder caminhos" e a lista das subtelas deixadas para este prompt, do Prompt 3, do 4 e do 5 (#206, #208 e #210).
- Telas em `js/screens/`: `ReviewScreen.js`, `ManageNotebookScreen.js` (com as vistas em `manage/pdf-view.js` e `manage/epub-view.js`), `TextScreen.js`, `StudyScreen.js`, `LanguagesScreen.js`, `SupportScreen.js`, `CalendarScreen.js`, `DailyQueueScreen.js`, `ErrorSessionScreen.js`, `FileViewerScreen.js` e `ContentEditorScreen.js`.
- Diálogos e partes em `js/ui/`: `writtenLesson.js`, `editNotebook.js`, `restrictedType.js`, `notebookEdit.js`, `lessonDetailsForm.js`, `notebookActions.js`, `notebookDownload.js`, `notebookNotes.js`, `chooseNotebook.js`, `fileCheck.js`, `rebuildNotebook.js`, `exportActions.js`, `homeActions.js` e `openNotebooks.js` (as ações do card "Cadernos abertos" e a ordem delas).
- `css/screens/`, `e2e/` e a página de cada tela em [docs/funcionalidades/](../../docs/FUNCIONALIDADES.md).

## Escopo e exclusões

Entra a organização: título, volta, ação principal, agrupamento das secundárias e nomes. Ficam fora:

- Funcionalidade nova em qualquer tela, menos a da Decisão 124 (e): no fim do estudo, "Adicionar ao caderno" lista os Cadernos abertos, e "Criar Caderno" deixa o novo entre eles. Entra na parte 3/3, com testes próprios.
- O visual definitivo e os ícones (28) e o nome SkillHNotes (32).
- Os dois níveis do "Editar caderno" (7). O inventário só registra onde eles vão entrar.
- O estudo avulso em `.shn` ([27c](27c-estudo-avulso-em-shn.md)). O inventário registra onde o "Salvar marcador" fica.

## Partes

1. **Inventário e demos (feito em 31/12/2026)**, só documentação, com parada para a aprovação. Na mesma sessão saem as demos do [Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md), cada uma aprovada antes do código do seu prompt (102n).
2. **Código**, com o plano feito a partir das demos aprovadas, cada parte num PR com a própria versão. Sugestão:
   - 1/3: Revisar e Cadernos abertos (feito na 3.61.0).
   - 2/3: Gerenciar e os diálogos do Caderno e do conteúdo (feito na 3.62.0 e na 3.63.0).
   - 3/3: Idiomas e as telas de estudo, em dois PRs: a organização (feito na 3.64.0) e os Cadernos abertos no fim do estudo (questão 4).

## Requisitos

**Decidido, em todas as subtelas:**

- Um título que diz onde a pessoa está ("Cadernos abertos", "Gerenciar Caderno", "Idiomas · Palavras") e o caminho de volta, para a tela de onde veio ou para o início.
- Uma ação principal em destaque e as outras agrupadas por assunto: estudar, editar, baixar.
- O formato do arquivo deixa de ser o primeiro nível: a pessoa escolhe o Caderno e o que quer fazer, e o formato aparece onde importa, ao abrir e ao baixar.
- Os mesmos nomes da tela inicial em toda parte: "Criar Caderno", "Abrir Caderno", "Editar caderno", "Criar conteúdo", "Editar conteúdo", "Salvar avulso", "Adicionar ao caderno" e "Calendário de revisões". Os termos da revisão continuam "Entendi", "Revisar", "Lembrei" e "Preciso rever".
- O atalho do calendário aparece onde a pessoa decide o que revisar: no card "Cadernos abertos" e no fim de uma revisão.

**Inventário:** uma tabela com cada subtela, como se chega nela, o que ela faz, a ação principal e as secundárias, o que está fora do lugar e a proposta. Uma demo por subtela que muda (imagem com o HTML ao lado, em `prompts/planejamento/saidas/`), com o tema escuro e o celular nas telas principais.

**Analisar e propor no plano:**

- **Revisar:** se as áreas PDF e EPUB viram uma só, "Abrir arquivo", e se o card "Cadernos abertos" vira a tela principal do Caderno aberto (título, tipo, próxima revisão, conteúdos, notas e ações).
- **Gerenciar:** se PDF e EPUB viram uma tela só, que reconhece o formato pelo arquivo.
- **Diálogos:** a ordem dos campos, o que fica em "Mais opções" e se algum diálogo grande vira tela.
- **Idiomas e estudo:** o caminho Idiomas → modo → estudo → exportação, e onde "Criar Caderno de Idiomas", "Incrementar ao Caderno" e "Adicionar ao caderno" aparecem no fim do estudo.

**Parar e perguntar:** as demos, o plano de cada parte e qualquer funcionalidade nova.

## Contratos e fluxos

- Em cada parte, uma tabela com cada ação antes e depois, no plano e no PR. Nada some.
- Os endereços antigos continuam abrindo a mesma tela.
- O Caderno, o progresso e os arquivos exportados não mudam.
- Ficam os contratos de escolha e de foco dos módulos separados nos Prompts 1 e 2 (feitos).

## Privacidade e acessibilidade

- Em cada subtela, o "Voltar" do app e o do navegador levam à tela de origem, e o foco volta ao que a abriu (foco da matriz, Decisão 94).
- Sair com algo não salvo continua perguntando antes.
- Textos novos ou mudados nos 8 idiomas.

## Testes e aceite

- Cada ação da tabela leva ao mesmo resultado de antes.
- Volta e foco de cada tela, entrando pela tela inicial e pelo endereço direto, inclusive pelos endereços antigos.
- Telas unificadas, se aprovadas, com um Caderno em PDF, EPUB, JSON e `.shn`.
- Ponta a ponta, com axe, de cada subtela que mudou, em 320 px, no claro e no escuro.
- Roteiro manual: comparar com as demos aprovadas e percorrer a tabela das ações.

## Documentação

README, ARQUITETURA (telas e rotas), a página de cada tela mudada, a nota no Prompt 28 sobre o que já foi organizado e o CHANGELOG em cada parte.

## Rastreabilidade

ID 6 da matriz. Critério da revisão de qualidade (Decisão 94): cobrir links antigos, Voltar e restauração de foco em cada subtela. Incorporado: o ajuste da Decisão 102.

## Pendências e retomada

A parte 1 está no [inventário](../planejamento/saidas/06-subtelas-inventario.md), com as demos aprovadas, a tabela de cada ação e onde o 7 e o 27c entram. A parte 1/3 do código (Revisar, Cadernos abertos e a volta do Calendário e da Fila do dia) saiu na 3.61.0. A parte 2/3 saiu em dois PRs: o Gerenciar Caderno numa tela só (3.62.0) e os diálogos do Caderno e do conteúdo (3.63.0). O primeiro PR da parte 3/3 (Idiomas, a volta das telas de estudo e "Guardar este estudo") saiu na 3.64.0. Próximo passo: o segundo PR, já aprovado, com a questão 4. "Incrementar ao Caderno" vira "Adicionar ao caderno", com a lista dos Cadernos abertos e "Abrir outro caderno…"; "Criar Caderno" deixa o novo em "Cadernos abertos"; "Caderno pronto para baixar" continua aparecendo nos dois casos. Esse PR conclui este prompt. Entre partes, retomar com `Execute o prompt prompts/abertos/06-subtelas-da-tela-inicial.md`.

## Encerramento

- Inventário e demos: branch `docs/subtelas-inventario`, commit `docs: inventory and demos of the screens opened from the home screen`, sem versão.
- Código: branches `feat/subtelas-N-de-M`, commits `feat: organize <grupo> like the home screen`.
- O relatório traz as tabelas, as demos aprovadas, capturas antes e depois e o que muda para o 28.
- Depois da última parte, o ciclo 05 revisa a navegação e a acessibilidade antes do Prompt 7 e decide se as skills `preparar-pr` e `conferir-merge` ficam (Decisão 123e).
