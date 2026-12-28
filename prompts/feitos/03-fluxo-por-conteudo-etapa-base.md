# PROMPT 3 — Fluxo por conteúdo (etapa base): tela inicial, editor geral, conteúdo avulso, Nota e "Conteúdo"

**Critério da revisão de qualidade (Decisão 94)** — Após a Estabilização 14, executar somente a parte 2b (item 3.6 e requisitos da Nota). As partes 1a–1c e 2a são histórico e base de regressão. Confirmar nome, limite e recuperação ou perda declarada antes do código. Testar Nota vazia, no limite, acima dele e recuperada sem marcador. Avaliar blocos comuns da Estabilização 07. Só marcar Feito após 2b e então pedir o ciclo 05.

- [x] Feito

> **Andamento (18/12/2026):** partes 1a (PR #112, 3.43.0) e 1b (PR #113, 3.44.0) mescladas; parte 1c (3.45.0: edição no editor geral, "Nova lição" pela escolha do tipo e ícones de 32 px) (PR #114) mesclada, com as respostas na Decisão 85. Parte 2/2 dividida em duas (resposta do dono em 18/12/2026): 2a (3.46.0: "Lição" → "Conteúdo" na interface, no PDF, no EPUB e na recuperação, com "Entry" em inglês, "Запись" em russo e o corpo "Texto") feita. Parte 2b (3.50.0: a Nota de cada conteúdo, `notaConteudo`) feita em 27/12/2026, com as respostas na Decisão 101 e a demo em [nota-demo.png](../planejamento/saidas/telas/nota-demo.png).

## Parte 2b — feita na 3.50.0

Conferir o encerramento da [rodada](../estabilizacao/README.md), as Decisões 81d, 85, 87, 91 e 95 e as regras comuns. Preservar as paradas, as condições da demo do livro e os testes pertinentes do roteiro original.

- **Decidido:** um campo opcional do conteúdo (Caderno v1) e do conteúdo avulso para a Nota, editado em Markdown no editor do conteúdo (o Markdown simples das notas gerais, da E02; o Prompt 10 amplia).
- **Decidido:** no livro (app, PDF e EPUB), a Nota vem ao final do conteúdo, sob o título "Nota", no corpo normal do texto, com a formatação do Markdown, sem caixa nem cor de destaque. Sem Nota, nada aparece.
- **Decidido:** as notas gerais do Caderno (Decisão 65) continuam, separadas da Nota. O conteúdo Destaque (Prompts 8 e 9) usa este mesmo campo.
- **Antes do código (parada obrigatória):** o nome do campo, diferente do `nota` dos itens do pacote (por exemplo, `notaConteudo`), o limite de tamanho e a recuperação da Nota (ou a perda em `LOSSES`).

Exercitar criação, edição, retirada, rascunho, exportação lenta e reabertura no Caderno v1 e no avulso v3. Verificar Markdown, oito idiomas, acessibilidade e paridade entre tela, PDF e EPUB. Manter os testes de recuperação dos dois rótulos. Atualizar contratos, documentação individual, versão, CHANGELOG e relatório. Executar as verificações do projeto, inclusive WebKit e EPUBCheck.

<details>
<summary>Roteiro original e histórico das partes já mescladas</summary>

> **Ajuste de 18/12/2026 (Decisão 84d):** a parte 1c (3.45.0) também reduz os ícones dos cartões de "Criar conteúdo" (Idiomas, Documentação, Ler, Diário, Música, Conteúdo livre e "Mais tipos") de 44 para 32 px (`.content-card__icon`, em css/screens/home.css, com o tamanho da fonte do ícone acompanhando), abrindo espaço para os cartões Diagrama XML e Mapa mental dos Prompts 13b e 13c. Antes do código, gerar a demo da tela inicial (prompts/planejamento/saidas/telas/), no tema escuro e no celular, e parar para a aprovação (Decisão 74). Atualizar a referência de tests/stylesheets.test.js.

```txt
Escopo: a etapa base da Decisão 80, com as respostas da Decisão 81, em duas partes. 1/2: a parte de baixo da tela inicial ("Criar conteúdo" com um cartão por tipo e "Continuar"), o editor geral com rota e módulo próprios, os tipos Documentação, Diário e Conteúdo livre (com o corpo em texto simples), o conteúdo avulso ("Salvar avulso", "Abrir conteúdo salvo") e o "Adicionar ao caderno", e o nome "Marcador" para o progresso salvo (a antiga E20, Decisão 77). 2/2: a Nota de cada conteúdo e a troca de "Lição" por "Conteúdo" na interface, no PDF, no EPUB e na recuperação. Fica para depois: o calendário em "Continuar" (Prompt 4); o visualizador do cartão Ler (Prompt 5); as etiquetas de funcionalidade e o "Editar caderno" em dois níveis (Prompt 7); o corpo em Markdown e o editor no estilo do Joplin (Prompt 10); os blocos de música (Prompt 11); os campos próprios (Prompt 12); o editor do Conteúdo livre (Prompt 13); o visual definitivo (Prompt 28); o nome do campo `sessoes` no formato final (Prompt 32).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, etapa base da Decisão 80 (fluxo por conteúdo), com as respostas do dono do projeto registradas na Decisão 81 (a) a (f) e (k). A demo aprovada está em prompts/planejamento/saidas/fluxo-por-conteudo-demo.png (fonte em fluxo-por-conteudo-demo.html). As questões respondidas estão em prompts/decisoes/ (01, 02, 04, 05, 06 e 07) e a análise em prompts/planejamento/saidas/80-analise-da-fila.md. Hoje a parte de baixo da tela inicial tem os painéis "Lições" e "Abrir arquivo" e os atalhos por tipo (E13, js/study/home-actions.js: `LESSON_ACTIONS`, `FILE_KINDS`, `openFileTarget`, `SHORTCUT_HELP`, `VISIBLE_SHORTCUTS`); a lição só é escrita dentro de um Caderno (E11, js/ui/writtenLesson.js); o único formato avulso é o pacote v3 (js/contracts/package.js), que só conhece Palavras, Frases e Texto; o livro diz "LIÇÃO N · MODO" e a recuperação lê esse rótulo (js/study/notebook-recovery.js, js/pdf/notebook-recovery.js, js/epub/notebook-recovery.js). Decisões 10, 37, 50, 53, 65, 69, 71, 73, 74, 77, 80 e 81, as regras "Termo", "Formatos" (com as exceções da Decisão 81) e "Tela inicial" do CLAUDE.md. Ler as descrições dos PRs do Prompt 1 (#106) e do Prompt 2 (#108 e #109) e a seção "Telas" do docs/ARQUITETURA.md, onde o Prompt 2 registrou o lugar proposto para o editor geral (ainda não criado): a rota `#/conteudo/<tipo>` (`ROUTES.CONTENT`, em js/core/nav.js, registrada em js/main.js), a classe js/screens/ContentEditorScreen.js e as partes em js/screens/content/, com a lógica em js/study/. Desde o Prompt 2, as telas grandes têm o arquivo de entrada (que reexporta o que os outros importam) e uma pasta com as partes: js/screens/manage/, js/screens/review/ (com o estado da visita em `review/state.js`), js/ui/openNotebooks/ (o estado dos Cadernos abertos continua em `openNotebooks.js`; as ações recebem o objeto `visit`) e js/ui/notebookActions/.
Origem: pedido do dono do projeto depois da E13 (17/12/2026), com a demo aprovada (Decisão 80), e as respostas da Decisão 81. A antiga E20 ("Marcador") entra aqui (Decisão 81k), porque o "Abrir marcador" já fica em "Continuar". Depende do Prompt 2, do ciclo 05 dele e da correção 2a (prompts/feitos/02a-correcoes-do-estudo.md).

Tarefa: Trocar o "lição dentro de um Caderno" por "conteúdo que nasce avulso e pode ir para um Caderno", sem perder nenhum caminho de hoje.

## 1. Pré-condições e divisão
- Duas partes, cada uma um PR com a própria versão:
  - **1/2 Tela inicial, editor geral e avulso:** itens 3.1 a 3.5.
  - **2/2 Nota e "Conteúdo":** itens 3.6 e 3.7.
- Abrir a demo aprovada. Na 1/2, antes do código, gerar a demo do editor geral (uma tela em prompts/planejamento/saidas/telas/, com o HTML ao lado), no tema escuro e no celular, e parar para a aprovação. Na 2/2, a demo do conteúdo no livro (a Nota ao final e "CONTEÚDO N"), se o plano mudar o que a demo aprovada mostra.
- Se a 1/2 passar do tamanho de um PR revisável, propor a divisão (por exemplo, tela inicial e editor; avulso e "Adicionar ao caderno").

## 2. Levantamento antes de editar
- js/study/home-actions.js e js/screens/MenuScreen.js (a tela inicial da E13), js/core/nav.js (`ROUTES`) e o roteador; os módulos que o Prompt 2 separou.
- js/ui/writtenLesson.js e js/study/written-lesson.js (a lição escrita no app), js/ui/lessonDetailsForm.js e js/study/lesson-details.js (tipo, campos e etiquetas), js/ui/restrictedType.js e js/study/notebook-type-change.js (tipo restrito, "Tornar Misto"), a escolha do Caderno (E13 2/2), as ações dos Cadernos abertos (js/ui/openNotebooks/actions.js, "Nova lição" e "Editar lição") e js/ui/notebookActions/append.js ("Incrementar ao Caderno").
- js/config.js (`LESSON_TYPE_CATALOG`, `NOTEBOOK_TYPE_CATALOG`, `LESSON_FIELDS`, `FIELD_FORMATS`), js/study/notebook-types.js e o validador do Caderno (js/study/notebook.js).
- js/contracts/package.js (`createPackage`, `validatePackage`, `ITEM_FIELDS`), o PDF e o EPUB avulsos (js/pdf/exporter.js, js/epub/) e a leitura deles (js/pdf/importer.js, js/screens/review/files.js e js/screens/review/materials.js).
- O progresso salvo (`readProgressFile`, `PROGRESS_MESSAGES`, docs/FORMATO-PROGRESSO.md) e todos os textos que o chamam de "progresso salvo" ou "JSON".
- 2/2: as notas gerais da E02 (js/core/markdown.js, js/study/notebook-notes.js, js/pdf/notes.js), a montagem do livro (js/study/notebook-content.js, js/pdf/notebook.js, js/epub/notebook.js) e os rótulos da recuperação (os arquivos citados no Contexto e `LOSSES`); os textos com "Lição" e "lições" em js/i18n/ (cerca de 155 em cada idioma).
- A lógica nova (cartões, destinos, montar o conteúdo avulso, "Adicionar ao caderno") vai em js/study/; a tela, num módulo próprio em js/screens/; as partes, em js/ui/.

## 3. O que muda
### 3.1 Tela inicial (1/2; Decisões 80c e 81b)
- **Decidido:** a parte de cima fica como está (a faixa "Manual do app" e os cartões Criar, Abrir e Editar Caderno). Embaixo, "Criar conteúdo", com um cartão por tipo: Idiomas, Documentação, Ler, Diário, Música e Conteúdo livre (criação rápida, Decisão 81e), mais "Mais tipos" (os outros tipos do catálogo). Depois, "Continuar": "Abrir conteúdo salvo" e "Abrir marcador"; o calendário entra aqui no Prompt 4 (o lugar `[data-home-calendar]` muda para "Continuar"). O "Apoie" continua no rodapé.
- **Decidido:** todos os cartões aparecem desde já, cada um levando ao que já funciona, com a ajuda dizendo só o que existe (Decisão 81b): Idiomas abre a subpágina Idiomas (Texto, Frases e Palavras); Documentação, Diário, Conteúdo livre, Música e os tipos de "Mais tipos" abrem o editor geral com o tipo escolhido (corpo em texto simples; na Música, a Letra com cifra, como a ajuda de hoje); Ler abre o arquivo como o "Abrir arquivo" de hoje (`openFileTarget`), até o Prompt 5 trocar pelo visualizador. Cada etapa seguinte troca o destino e a ajuda do próprio cartão, num lugar único em js/study/home-actions.js.
- **Decidido:** os painéis "Lições" e "Abrir arquivo" saem. Criar vai para os cartões, editar para o "Editar Caderno", os arquivos para o Ler e o progresso para "Continuar". Nenhum caminho se perde (item 4).

### 3.2 Editor geral (1/2; Decisão 80e)
- **Decidido:** uma rota própria por tipo (por exemplo, `#/conteudo/diario`) e um módulo próprio em js/screens/, dentro do index.html (sem outro HTML). Layout geral: a barra com as ações, título, tipo, campos, o corpo e a prévia de como fica no livro; a Nota entra na 2/2.
- **Decidido:** os campos de cada tipo já vêm preenchidos ao criar (Decisão 81f): Documentação, título e corpo; Diário, título, corpo e a data (a de hoje, editável); os outros tipos, os campos do catálogo atual.
- **Decidido:** sair do editor com alterações não salvas pede confirmação (`confirmar`), porque nada fica guardado no navegador.
- **Analisar e propor no plano:** o nome da rota e do módulo (partir da proposta do docs/ARQUITETURA.md, seção "Telas"); como o editor geral se relaciona com o "Nova lição" e o "Editar lição" de hoje (substituir ou abrir o mesmo editor), sem perder o que eles fazem.

### 3.3 Tipos novos (1/2; Decisões 81e e 81f)
- **Decidido:** os tipos de conteúdo Documentação, Diário e Conteúdo livre entram no catálogo, com o corpo no modo `texto` (o modo `markdown` chega no Prompt 10), e os tipos de Caderno Documentação e Diário. O Diário tem um campo de data (formato de campo novo). O livro mostra "Tipo: Conteúdo livre", "Tipo: Documentação" e "Tipo: Diário".
- **Analisar e propor no plano (parada obrigatória):** os ids dos tipos, o nome e o formato do campo de data, que tipos de Caderno aceitam os tipos novos (a regra da Decisão 71e) e se o Conteúdo livre tem um tipo de Caderno próprio.

### 3.4 Conteúdo avulso e "Adicionar ao caderno" (1/2; Decisões 80d e 81a)
- **Decidido:** "Salvar avulso" baixa o conteúdo no pacote v3, com campos opcionais (o tipo, os campos e o corpo de texto livre; a Nota na 2/2), sem subir a versão do pacote, em JSON, PDF e EPUB. "Abrir conteúdo salvo" (em "Continuar") reabre o arquivo no editor. Os arquivos avulsos de Idiomas de antes abrem iguais.
- **Decidido:** "Adicionar ao caderno" escolhe um Caderno aberto, abre outro ou cria um novo, e escolhe onde o conteúdo entra ("Onde entra", no fim por padrão). O aviso de tipo restrito, o "Tornar Misto" e o limite de 500 valem como em toda parte. Em Idiomas, também "Estudar agora".
- **Antes do código:** apresentar os campos novos do pacote (nomes, formatos, o que o validador recusa) e o tamanho medido; PDF e EPUB juntos.

### 3.5 "Marcador" (1/2; a antiga E20, Decisão 77)
- **Decidido:** a interface passa a chamar de "Marcador" o arquivo do progresso salvo, em todas as telas, avisos e diálogos, nos 8 idiomas, com a palavra de "marcador de livro" de cada língua ("Bookmark", "Marcapáginas", "Marque-page", "Segnalibro", "しおり", "书签", "Закладка"). A primeira vez que o nome aparece em cada tela, a ajuda explica que o Marcador é o arquivo `.json` do progresso. O formato do progresso e a extensão não mudam; o JSON do Caderno continua com o nome de hoje.
- **Parar e perguntar:** a tabela das trocas (antes → depois, nos 8 idiomas), se o nome do arquivo baixado muda (`marcador_…json`) e qualquer texto em que fique ambíguo se o arquivo é do Caderno ou do progresso.

### 3.6 A Nota — ver contrato vigente acima.

### 3.7 "Lição" → "Conteúdo" (2/2; Decisões 80a e 81c)
- **Decidido:** a interface nos 8 idiomas, o PDF, o EPUB e o calendário passam a dizer "Conteúdo" e "conteúdos". No livro: "CONTEÚDO N" na etiqueta, "Conteúdo N" no sumário, nos avisos e nos rótulos dos links, e as linhas "Título: …" e "Tipo: …". Os nomes internos (`lesson`, `appendLesson`) e os termos da revisão ("Entendi", "Revisar", "Lembrei", "Preciso rever") não mudam.
- **Decidido (exceção à regra dos formatos, Decisão 81c):** a recuperação pelas páginas lê os rótulos novos e os antigos ("Lição"), nos 8 idiomas, até o Prompt 33. O JSON embutido e o marcador não mudam.
- **Decidido:** a regra "Termo" do CLAUDE.md passa a descrever o estado depois da troca (com `npm run instructions:sync`).

## 4. Sem perder caminhos
A tabela de cada ação da tela inicial antes e depois (criar lição, abrir arquivo, abrir progresso, editar, atalhos por tipo, subpágina Idiomas), no plano e no relatório. Os endereços antigos continuam abrindo a mesma tela.

## 5. Textos
1/2: os cartões e a ajuda de cada um, "Continuar", o editor geral, "Salvar avulso", "Abrir conteúdo salvo", "Adicionar ao caderno", "Onde entra", os tipos novos e o campo de data, e as trocas do Marcador. 2/2: a Nota e a troca de "Lição" por "Conteúdo" nos catálogos de js/i18n/, com o plural certo em cada idioma. Os textos que saem e não são usados em outro lugar saem também dos catálogos.

## 6. Testes
- 1/2: cada cartão leva a um destino que funciona, e a ajuda só cita o que existe (teste dos textos dos cartões); a tabela do item 4; o editor com cada tipo, os campos preenchidos ao criar e a data editável do Diário; a confirmação ao sair sem salvar; um conteúdo de cada tipo salvo avulso, reaberto e adicionado a um Caderno, com ida e volta idêntica (JSON, PDF e EPUB); um avulso de Idiomas antigo abre igual; o tipo restrito, o "Tornar Misto" e o limite no "Adicionar ao caderno"; um Caderno v1 sem os tipos novos abre igual; nenhum texto chama o progresso de "JSON", e um progresso salvo antes da troca abre igual.
- 2/2: um conteúdo com Nota e um sem Nota fazem a ida e volta idêntica (JSON, PDF e EPUB) e a recuperação traz a Nota de volta ou a registra em `LOSSES`; um PDF leve e um EPUB gerados antes da troca e outros gerados depois são recuperados com o mesmo resultado (fixtures em tests/fixtures/recuperar/); os rótulos nos 8 idiomas.
- Nas duas: nada guardado no navegador (teste que confere o armazenamento depois do fluxo).
- Ponta a ponta: (1/2) criar um Diário pelo cartão, salvar avulso, reabrir em "Abrir conteúdo salvo" e adicionar a um Caderno novo; abrir o Marcador em "Continuar"; (2/2) escrever uma Nota, baixar o PDF e o EPUB e ver "CONTEÚDO N" e a Nota ao final.

## 7. Critérios de aceitação
- 1/2: a tela inicial segue a demo aprovada, todo conteúdo nasce avulso e pode ir para um Caderno, e nenhum caminho de hoje se perde.
- 2/2: tela e livro dizem "Conteúdo", cada conteúdo pode ter uma Nota ao final, e os arquivos baixados antes continuam recuperáveis.
- O Caderno continua na v1, e o pacote, na v3, só com campos opcionais.

## 8. Parar e perguntar (além do padrão)
- A demo do editor geral, antes do código.
- Os campos novos do pacote e do Caderno (tipos, data, Nota), antes de criá-los.
- A tabela do Marcador e o nome do arquivo baixado.

## 9. Documentação
README.md, docs/ARQUITETURA.md (tela inicial, rota e módulo do editor, o caminho do avulso), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md (os campos do pacote, a Nota, os rótulos), docs/FORMATO-CADERNO.md (tipos novos, campo de data, Nota), docs/FORMATO-PROGRESSO.md (nota: "Marcador" na interface), o CLAUDE.md (regra "Termo", na 2/2) e o CHANGELOG em cada parte.

## Validação (roteiro manual)
As duas partes mexem no Caderno, no PDF e no EPUB: rodar o `npm run epubcheck`. No navegador (claro, escuro e celular, inclusive 320 px): percorrer a tabela do item 4; criar um conteúdo de cada cartão, salvar avulso, reabrir e adicionar a um Caderno; (2/2) baixar o livro com Notas e recuperar um PDF leve antigo.

## Git
- Branches: `feat/fluxo-por-conteudo-base` (1/2) e `feat/fluxo-por-conteudo-nota` (2/2).
- Commits: `feat: create content from the home screen and save it standalone` (1/2) e `feat: content note and the content label in the book` (2/2).
- Histórico da 1/2 — a instrução de incluir a revisão do Prompt 10 no commit daquela parte está encerrada (ver arquivo na revisão 9e70303, linha 102).

## Relatório final (além do padrão)
A tabela do item 4, os campos novos do pacote e do Caderno, a tabela do Marcador, a Nota no livro, os rótulos novos e antigos da recuperação e o que muda para o Prompt 4 (o calendário em "Continuar"), o Prompt 5 (o destino do cartão Ler e o "novo conteúdo" com o trecho), o Prompt 7 (etiquetas e "Editar caderno"), o Prompt 10 (o modo `markdown` do corpo e da Nota), o Prompt 32 (os campos no formato final) e o Prompt 33 (tirar a leitura do rótulo "Lição").
```

</details>
