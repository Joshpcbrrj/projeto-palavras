# PROMPT 10 — Editor Markdown completo, no estilo do Joplin: notas, Nota, Documentação e Diário

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em partes, uma por PR.

## Objetivo

A pessoa formata sem saber a sintaxe do Markdown, pela barra, pelo teclado ou pelo "/", e quem já sabe digita direto. O resultado é o mesmo no app, no PDF e no EPUB.

## Estado atual

- O renderizador próprio está em `js/core/markdown.js` (`parseMarkdown`, `toMarkdown`, `markdownHtml`), com o Markdown simples da E02.
- As notas gerais e a Nota de cada conteúdo já usam esse Markdown. O corpo de Documentação, Diário e Conteúdo livre é texto simples.
- A barra está em `js/ui/noteToolbar.js`. O desenho das notas no PDF está em `js/pdf/notes.js`, e a recuperação registra as perdas em `LOSSES`.

## Pré-condições e dependências

Depende dos Prompts 4c, 9 e 9a, com o ciclo 05 do 9, que prepara o contrato Markdown. Demo aprovada dos editores Documentação e Diário antes do código.

## Decisões

Valem 13, 41, 54, 57, 65, 66, 80(e), 81(d, f), 88, 98(a, e, f), 100(e, p) e 101. Abertas, para o quadro da parte 1:

- o Markdown aceito, elemento por elemento, e o que fica de fora do Joplin (por exemplo, a lista de tarefas);
- o nome e o formato do modo `markdown` no JSON;
- a biblioteca do Mermaid: versão fixa com hash, Content-Security-Policy, tamanho e carregamento só quando usada, contra o princípio 10 do [PLANO-EVOLUCAO](../../docs/plans/PLANO-EVOLUCAO.md);
- se o bloco de código e o Mermaid viram uma quarta parte (recomendado) ou entram na terceira.

## Escopo e exclusões

**Entra:**

- os elementos novos: riscado, destaque, código em linha e em bloco, citação, tabela com alinhamento, listas aninhadas, linha horizontal, notas de rodapé e títulos de 4 a 6;
- os três destinos: notas gerais, Nota e corpo de Documentação, Diário e Conteúdo livre;
- a barra, os atalhos, os comandos "/" e as ajudas de digitação;
- a Documentação por blocos, no fluxo do [AFFiNE](https://github.com/toeverything/affine), com o bloco de código e o Mermaid com edição e prévia (100e).

**Fica para outro prompt:** a comparação por linhas ([complemento](../estabilizacao/abertos/comparacao-por-linhas.md)), a música (11 a 11j), a barra do Conteúdo livre (13), o "/mapa" (13c), os slides e o linktree (13d).

**Fora:** imagens e anexos, LaTeX, links externos clicáveis, páginas dentro de páginas e um editor visual no Diário, nas notas e na Nota.

## Partes

1. **Contrato e Markdown completo.** Os elementos novos nos três destinos, com prévia, PDF, EPUB e recuperação. Avaliar a prova de blocos da Estabilização 07.
2. **Barra e atalhos.** O menu do topo, os atalhos e o desfazer.
3. **Comandos "/" e ajudas,** com a validação completa de acessibilidade.
4. **A confirmar no quadro:** o bloco de código com edição própria e o Mermaid na Documentação.

Cada parte mantém a paridade entre os formatos, o teclado e a ida e volta. O ciclo 05 vem só depois da última.

## Requisitos

### Markdown

- **Decidido:** o mesmo modelo neutro para todos os destinos, com `toMarkdown` fazendo a ida e volta de cada elemento.
- **Decidido:** HTML escrito pela pessoa continua como texto.
- **Decidido (81f):** o corpo em texto simples continua com o mesmo texto e ganha a formatação.
- **Decidido (114):** o contrato de blocos aceita tipos novos sem mudar os existentes. Cada bloco tem nome, fonte em texto, desenho no app, no PDF e no EPUB e volta na recuperação. Um bloco que o app não conhece continua no arquivo como texto. A música (11a e 11b) usa esse contrato; nada de música entra aqui.
- **Analisar:** se o renderizador próprio ainda basta. Biblioteca nova é parada.

### Editores

- **Decidido (80e, 98a):** Diário, notas e Nota seguem o Joplin: texto com prévia. A Documentação opera por blocos, e o cartão dela abre esse editor no avulso.
- **Decidido:** prévia ao lado em tela larga, com a rolagem acompanhando; no celular, alternando entre editar e ver.

### Barra e atalhos

- **Decidido:** cada elemento tem botão com rótulo e a dica do atalho. Com texto selecionado, o comando envolve a seleção; repetido, desfaz. Sem seleção, o cursor fica no meio dos marcadores.
- **Decidido:** nenhum atalho rouba os do navegador ou do leitor de tela (Ctrl+F, P, T, W e L).
- **Decidido:** Ctrl+Z desfaz cada inserção, venha ela da barra, do atalho ou do "/", sem apagar o resto. Desfazer e refazer ficam em memória.

### Comandos "/"

- **Decidido:** "/" abre no início da linha ou depois de espaço. Não abre em `17/12`, `1/2`, `https://` nem dentro de código.
- **Decidido:** o filtro ignora maiúsculas e acentos e aceita o nome no idioma da interface, o nome em português e o símbolo (`/h2`, `/tabela`, `/>`).
- **Decidido:** ↑ e ↓ andam, Enter ou Tab escolhem, Esc fecha e deixa o "/" como texto, e espaço sem resultado fecha. A escolha troca o comando pela sintaxe, com o cursor no lugar de escrever.
- **Decidido:** padrão de combobox do WAI-ARIA, com a quantidade de resultados anunciada e o foco no campo.
- **Decidido:** nada abre nem troca durante uma composição (`isComposing`). No celular, o menu funciona pelo evento de entrada e cabe em 320 px, acima do teclado virtual.

### Ajudas

- **Decidido:** Enter continua a lista e, num item vazio, encerra. Tab e Shift+Tab mudam o recuo só dentro da lista; fora dela, Tab sai do campo.
- **Decidido:** nada muda o texto sem a pessoa pedir.

### Mermaid e código

- **Decidido (100p):** não carregam nada de fora nem rodam conteúdo ativo, na prévia e na exportação. Um diagrama inválido mostra o erro e mantém o texto.

### Parar e perguntar

Biblioteca de Markdown, de realce ou do Mermaid; elemento fora da lista; campo ou modo novo no JSON.

## Contratos e fluxos

- Nas notas gerais, o texto fica no campo `markdown` que já existe. No corpo, o modo `markdown` é um acréscimo opcional da v1.
- Os limites atuais, como os 10.000 caracteres da Nota, continuam.
- Cada elemento volta na recuperação ou entra em `LOSSES`.
- Sair com texto não salvo segue o aviso de perda do editor geral.

## Privacidade e acessibilidade

Nada guardado no navegador nem enviado. Tudo pelo teclado, prévia com títulos e tabelas semânticos, anúncios sem repetição, 320 px, 8 idiomas.

## Testes e aceite

- **Contrato de blocos:** um bloco de teste, registrado só nos testes, passa por app, PDF, EPUB e recuperação; o mesmo bloco sem registro volta como texto, sem perda.
- **Markdown:** cada elemento, combinações, aninhamento, texto que parece Markdown e não é, `<script>` como texto, ida e volta.
- **Comandos:** cada regra de abrir e não abrir, filtro, teclas, composição e desfazer, na lógica pura e na tela.
- **PDF e EPUB:** cada elemento, escrita não latina com a forma latina em cima, `npm run epubcheck`, tempo de geração comparado com o anterior.
- **Ponta a ponta com axe:** criar uma Documentação só pelo teclado, baixar, reabrir e recuperar. WebKit com `--repeat-each=5`.
- **Aceite:** uma nota da E02 e uma Documentação do Prompt 3 têm o mesmo texto antes e depois. Cada elemento pode ser criado sem digitar a sintaxe. Tabela, código, citação, lista aninhada e riscado aparecem iguais nos três destinos e nos três lugares.

## Documentação

[notebook-notes](../../docs/funcionalidades/notebook-notes.md), [content-create](../../docs/funcionalidades/content-create.md), os `FORMATO-*` com o Markdown aceito, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID 10 da matriz. Critério da revisão de qualidade (Decisão 94): entregar por capacidades completas, do Markdown nos três destinos aos comandos. Incorporados: o ajuste da Decisão 98, a 100(e) e o 12.5 (desfazer).

## Encerramento

- Branches `feat/markdown-elements`, `feat/markdown-toolbar`, `feat/markdown-slash` e, se aprovada, `feat/documentation-code-mermaid`; commits `feat: …` com o mesmo assunto.
- No relatório, a comparação com o Joplin e o AFFiNE e o tempo medido.
- Depois do merge da última parte, o ciclo 05 e o [complemento de comparação por linhas](../estabilizacao/abertos/comparacao-por-linhas.md), antes do Prompt 11.
