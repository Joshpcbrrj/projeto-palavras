# PROMPT 10 — Editor Markdown completo, no estilo do Joplin: notas, Nota, Documentação e Diário

**Critério da revisão de qualidade (Decisão 94)** — Entregar por capacidades completas. Começar com Markdown simples nos três destinos, depois barra e atalhos, depois comandos e ajudas. Após o ciclo 05, concluir o [complemento obrigatório](../estabilizacao/abertos/comparacao-por-linhas.md) antes do 11.

- [ ] Feito

> **Ajuste de 20/12/2026 (Decisão 98):** o editor da Documentação passa a operar como o [AFFiNE](https://github.com/toeverything/affine), e não mais como o Joplin: Markdown por blocos com os comandos "/" do AFFiNE e do Notion, bloco de código com edição própria, bloco de Mermaid com edição e visualização e bloco de linktree. O bloco de mapa mental ("/mapa") chega no 13c, e os slides da Documentação, com o modo de apresentação, depois do 13b. O cartão "Documentação" abre esse editor no avulso. O Diário, as notas e a Nota continuam no estilo do Joplin (Decisão 80e). O ciclo 05 antes deste prompt fixa a divisão em partes (o prompt já passa de 2.000 palavras) e leva ao quadro, como paradas: a biblioteca do Mermaid (CDN com versão fixa e hash e a Content-Security-Policy, contra o princípio 10), os links externos do linktree (que o escopo abaixo ainda deixa para depois) e os nomes no JSON.

```txt
Escopo: ampliar o Markdown (Decisão 66) e levá-lo, além das notas gerais, ao corpo dos conteúdos de Documentação, Diário e Conteúdo livre (o modo `markdown`, Decisão 81f) e à Nota de cada conteúdo (Decisão 81d), com riscado, destaque, código em linha e em bloco, citações, tabelas, listas aninhadas, linha horizontal, notas de rodapé e títulos até o nível 6; a barra de formatação completa, o menu de atalhos no topo e os comandos com "/" (como no Notion, Decisão 80e), os atalhos de teclado e a rolagem da prévia acompanhando o editor; os editores Documentação e Diário (no estilo do Joplin); o desenho de cada elemento no app, no PDF e no EPUB; a recuperação. Fica para depois: imagens e anexos (Decisão 61b), fórmulas em LaTeX (Decisão 60), links externos clicáveis e links a partir das lições (não decididos), blocos e páginas dentro de páginas (horizonte, Decisão 49d); os blocos de música (Prompt 11); a barra no estilo dos editores de texto do Conteúdo livre (Prompt 13). O HTML escrito na nota continua aparecendo como texto.

Contexto: Projeto SkillHNotes, Prompt 10 (a antiga etapa E05 da série E, Decisão 48). Decisão 66 (editor completo), Decisões 57 e 65 (notas e notas como páginas), princípio 10 do PLANO-EVOLUCAO.md (renderizador próprio, sem biblioteca sem necessidade), regra do HTML seguro (`html` de js/core/dom.js), Decisões 80 (e) e 81 (d) e (f). Decisão 13 e regra do CLAUDE.md: nas notas gerais, o Markdown fica no campo `markdown` que já existe (elemento novo não muda o formato); no corpo dos conteúdos, o modo `markdown` é um modo novo (campo opcional da v1). A etapa base (Prompt 3) criou os tipos Documentação, Diário e Conteúdo livre com o corpo em texto simples e a Nota com o Markdown simples. Ler o que a E02 e o Prompt 3 registraram no "Diário de aprendizado" do PLANO-EVOLUCAO.md, principalmente o tempo de geração do PDF e o desenho do Markdown nele.
Origem: pedido do dono do projeto durante a E02 (11/12/2026): as mesmas opções do Joplin e a visualização ao lado da edição. E na Decisão 80 (e) (17/12/2026): Documentação no estilo do Joplin, com um menu no topo para criar os elementos por atalho e comandos com "/" como no Notion; Diário no mesmo estilo. E em 17/12/2026, ao revisar este prompt: os atalhos com "/" para facilitar a edição (item 4.2).

Tarefa: Dar às notas, à Nota e aos conteúdos de texto as opções de formatação do Joplin que fazem sentido no app, iguais no app, no PDF e no EPUB.

## 1. Pré-condições
- O Prompt 9 (as duas partes) e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Demo em imagem dos editores Documentação e Diário (prompts/planejamento/saidas/telas/), aprovada antes do código. Nomes em inglês (prompts/nomes.md).
- Três PRs em sequência. Primeiro, contrato e Markdown simples com apresentação, PDF, EPUB e recuperação, avaliando a prova de blocos da Estabilização 07. Segundo, barra e atalhos. Terceiro, comandos com barra, ajudas e validação completa de acessibilidade. Cada parte mantém paridade, teclado e testes de ida e volta. Retomar desfazer e refazer em memória.

## 2. Levantamento antes de editar
- js/core/markdown.js (modelo, `parseMarkdown`, `toMarkdown`, `markdownHtml`), o desenho das notas no PDF e no EPUB, o painel de notas (barra e prévia) e os leitores da recuperação.
- Comparar com o Joplin a lista de elementos e de atalhos, e trazer para o plano a lista do que entra, do que fica de fora e por quê.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Markdown
- Elementos novos no mesmo modelo neutro: riscado (`~~`), destaque (`==`), código em linha e em bloco (com cercas), citação (`>`), tabela (cabeçalho, alinhamento), listas aninhadas (com recuo), linha horizontal (`---`), notas de rodapé (`[^1]`) e títulos de 4 a 6.
- Medir se continua dando para manter o renderizador próprio (princípio 10). Se algum elemento exigir biblioteca, parar e perguntar.
- `toMarkdown` faz a ida e volta de cada elemento.

## 4. Editor no app
Objetivo (pedido do dono, 17/12/2026): a pessoa formata sem saber a sintaxe do Markdown, pela barra, pelo teclado ou pelo "/", como no Notion, e quem já sabe digita a sintaxe direto. As três formas inserem o mesmo texto Markdown; a lógica (o que cada comando insere, o filtro da lista, a continuação de listas) fica em js/study/ ou js/core/, pura e testável sem DOM, e a tela só liga os eventos.

### 4.1 Barra, menu do topo e atalhos de teclado
- Barra completa, com os elementos novos, e menu no topo para criar cada elemento (Decisão 80e). Cada botão com rótulo, dica com o atalho, alcançável pelo teclado.
- Atalhos de teclado comparados com os do Joplin no levantamento (pelo menos negrito, itálico, link, código em linha e título), listados na ajuda do painel, sem roubar atalhos do navegador ou do leitor de tela que a pessoa espera (Ctrl+F, Ctrl+P, Ctrl+T, Ctrl+W, Ctrl+L).
- Com texto selecionado, o comando envolve a seleção (`**texto**`); repetido, desfaz. Sem seleção, insere os marcadores com o cursor no meio.
- Toda inserção, pela barra, pelo atalho ou pelo "/", entra no Desfazer do navegador: Ctrl+Z volta um passo e não apaga a nota. Trocar o `value` do campo direto quebra o Desfazer; escolher no levantamento o meio que o preserva nos três navegadores e testar.

### 4.2 Comandos com "/" (como no Notion)
- **Quando abre:** "/" digitado no início da linha ou depois de um espaço. Não abre no meio de uma palavra nem em datas, frações e endereços (`17/12`, `1/2`, `https://`), nem dentro de um bloco de código.
- **Lista:** os elementos da seção 3 (Título 1 a 6, lista, lista numerada, citação, código em bloco, tabela, linha horizontal, nota de rodapé, destaque, riscado, link interno da E02), cada um com o nome no idioma da interface e uma prévia curta da sintaxe. O filtro pega o que vem depois do "/", sem diferenciar maiúsculas e acentos, e aceita também o nome em português e o símbolo (`/h2`, `/tabela`, `/>`).
- **Teclado:** ↑ e ↓ andam pela lista, Enter ou Tab escolhem, Esc fecha e deixa o "/" como texto, e espaço sem resultado fecha. Ao escolher, o "/comando" digitado é trocado pela sintaxe, com o cursor no lugar de escrever (na tabela, na primeira célula).
- **Leitor de tela:** padrão de combobox do WAI-ARIA (`aria-expanded`, `aria-controls`, `aria-activedescendant`, lista com `role="listbox"`), com a quantidade de resultados anunciada; o foco continua no campo de texto.
- **Digitação composta e celular:** nada abre ou troca enquanto uma composição está aberta (`isComposing`, no japonês, no chinês, no coreano e nos acentos por tecla morta), e no celular o menu funciona pelo evento de entrada, porque o teclado virtual do Android costuma não informar a tecla. A lista cabe na tela de 320 px, acima do teclado virtual.

### 4.3 Ajudas na digitação (dentro do Markdown, sem modo novo)
- Enter num item de lista continua a lista (com o número seguinte na numerada); Enter num item vazio encerra a lista.
- Tab e Shift+Tab recuam e avançam o item de lista (listas aninhadas). Fora de lista, Tab sai do campo, como em qualquer campo, para não prender o foco; a ajuda do painel explica isso.
- Nada muda o texto sem a pessoa pedir: digitar `# ` ou `- ` continua sendo texto Markdown comum, e a prévia mostra o resultado (o editor é de texto com prévia, como o Joplin, não um editor visual).

### 4.4 Prévia, estilos e acessibilidade
- Prévia ao lado do editor em tela larga, com a rolagem acompanhando; no celular, alternando entre editar e ver (como na E02).
- Estilos com os tokens de css/settings/tokens.css (tema escuro), letra de largura fixa no código, acessível pelo teclado e com rótulos.

## 4b. Corpo dos conteúdos e Nota (Decisões 81d e 81f)
- **Decidido:** o corpo dos conteúdos de Documentação, Diário e Conteúdo livre passa ao modo `markdown`, com o mesmo editor; os conteúdos escritos antes, em texto simples, continuam com o mesmo texto e ganham a formatação. A Nota de cada conteúdo usa o mesmo editor.
- **Decidido:** os cartões Documentação e Diário da tela inicial abrem os editores novos, e a ajuda deles passa a citar o editor (Decisão 81b).
- **Parar e perguntar:** o nome e o formato do modo novo no JSON, antes de criá-lo.

## 5. PDF e EPUB (juntos, montagem única)
- Cada elemento novo desenhado no PDF (jsPDF; escrita não latina pelo caminho de js/pdf/raster.js, com a forma latina em cima e o link nela, Decisão 41) e no EPUB (XHTML válido no EPUBCheck).
- Medir o tempo de geração com um Caderno grande, comparado com a E02.

## 6. Recuperação
- Ler de volta cada elemento ou registrar em `PERDAS`, com teste (por exemplo, o destaque e o riscado no PDF).

## 7. Textos nos 8 idiomas
Barra, atalhos, ajuda e as entradas de `PERDAS`, com o teste de paridade.

## 8. Testes (os dois lados de cada condição)
- Markdown: cada elemento, combinações, aninhamento, texto que parece Markdown mas não é, HTML e `<script>` como texto, ida e volta.
- App: barra, atalhos, prévia ao lado e alternada no celular (teste de ponta a ponta com o axe).
- Comandos com "/" (unitários na lógica pura e de ponta a ponta): abre no início da linha e depois de espaço; não abre em `17/12`, `1/2`, `https://` nem dentro de código; filtro com e sem acento e pelo símbolo; ↑, ↓, Enter, Tab e Esc; troca do "/comando" pela sintaxe com o cursor no lugar; nada durante a composição; Ctrl+Z depois de cada inserção; continuação e fim de lista; Tab dentro e fora de lista. No WebKit, `--repeat-each=5` do arquivo novo.
- PDF e EPUB: cada elemento, escrita não latina, EPUBCheck sem erros; recuperação com e sem perda.
- Textos nos 8 idiomas. A cobertura não cai.

## 9. Critérios de aceitação
- Uma nota da E02 e um conteúdo de Documentação escrito no Prompt 3 aparecem com o mesmo texto antes e depois.
- Uma nota, uma Nota e um conteúdo de Documentação com tabela, código, citação, lista aninhada e riscado aparecem iguais no app, no PDF e no EPUB.
- Cada elemento da seção 3 pode ser criado sem digitar a sintaxe, pela barra e pelo "/", só com o teclado e com o leitor de tela; Ctrl+Z desfaz cada inserção.

## 10. Parar e perguntar
- Biblioteca de Markdown ou de realce de código pela CDN.
- Imagens, anexos, fórmulas ou links externos clicáveis.
- Elemento do Joplin que não está na seção 3 (por exemplo, a lista de tarefas `- [ ]`, que o "/" do Notion também oferece): trazer ao plano com a recomendação, porque muda o que o PDF, o EPUB e a recuperação desenham.
- Editor visual (o texto formatado no próprio campo, sem a sintaxe à vista), como o editor de texto rico do Joplin: fica fora deste prompt.
- Ideias novas vão para o relatório.

## 11. Documentação
docs/FORMATO-CADERNO.md (subconjunto do Markdown), docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md e o CHANGELOG.

## Validação
`npm run check`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): escrever uma nota com cada elemento pela barra e pelos atalhos, conferir a prévia ao lado, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/editor-markdown-completo`.
- Commit: `feat: extend note markdown with the full editor`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Elementos que entraram e os que ficaram de fora, comparação com o Joplin, como o PDF desenha cada elemento, tempo de geração medido, recuperação, perdas, testes (com números) e cobertura.

Após o merge da última parte, pedir o ciclo 05 e encaminhar obrigatoriamente o complemento de comparação por linhas antes do Prompt 11.
```
