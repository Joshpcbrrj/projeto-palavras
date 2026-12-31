# PROMPT 11a — Cifras visuais

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78).

## Objetivo

A pessoa escreve a letra e põe os acordes sobre as sílabas, sem aprender uma notação. No livro, a música sai pronta para tocar.

## Pré-condições e dependências

Depende dos Prompts 10 e 11, com a [questão 14](../decisoes/14-musica.md) respondida nos pontos da cifra e dos tipos. Demos aprovadas antes do código.

## Decisões

Valem 37, 41, 69(c), 80(e), 81(b), 101, 113, 114 e 115. A Decisão 114 revê a 69(c): a cifra deixa de ser só Markdown.

## Escopo e exclusões

**Entra:** o editor Música por blocos (texto, título, seção, letra com cifra, sequência de acordes, separador), a edição dos acordes e a transposição.

**Fica para outro prompt:** o instrumento e os diagramas (11g), tablatura e partitura (11b), som (11c), prática (11d), campos criados pela pessoa (12).

## Requisitos

### Editor

- **Decidido:** é o editor geral com o contrato de blocos do Prompt 10. Não nasce um segundo sistema de edição.
- **Decidido (M12):** a teoria é escrita na Documentação, que o Caderno de Música passa a aceitar. Ali, o mesmo editor mostra os blocos de música além dos de Markdown. Nos outros Cadernos, a Documentação continua sem eles.
- **Decidido:** inserir pela barra e pelo "/"; mover, duplicar e excluir também pelo teclado; desfazer e refazer.
- **Decidido:** as seções têm nome (Introdução, Verso, Refrão, Ponte, Solo…) que a pessoa pode trocar.

### Cifra

- **Decidido:** o acorde fica preso à sílaba, e não a uma quantidade de espaços. Mudar a letra, a fonte ou a largura não o desloca.
- **Decidido:** acrescentar, mover, trocar e apagar um acorde por toque e por teclado; acordes sem letra embaixo; ver só os acordes.
- **Decidido:** tom, andamento e compasso são opcionais. O instrumento, a afinação e o capotraste entram no 11g.
- **Decidido (pedido do dono, 31/12/2026):** título da música, artista e tom ficam visíveis no card do conteúdo e no topo da música, na tela, no PDF e no EPUB. Só aparece o que foi preenchido, sem rótulo vazio. Título da música e artista usam os campos que a Letra já tem (`musica` e `artista`); o tom é o campo opcional do item acima.
- **Analisar:** em que cards os três aparecem (hoje, o card do Caderno aberto não lista cada conteúdo) e o que fazer quando o título do conteúdo e o da música são iguais. Mostrar numa demo só, com e sem os três campos, inclusive em 320 px.
- **Analisar:** se o tom mostrado muda com a transposição. Recomendado: mostrar o tom transposto e guardar o original.
- **Decidido:** a transposição muda todos os acordes, com escolha entre sustenidos e bemóis, e volta ao original sem perda.
- **Decidido:** uma Letra já salva abre com o mesmo texto. Transformar as linhas de acordes alinhadas por espaços em acordes presos é uma ação que a pessoa pede, com prévia e "Desfazer".
- **Analisar:** o que fazer com um acorde que o app não reconhece. Recomendado: manter como texto, sem transpor.
- **Analisar:** aproximar o acorde do verso no PDF. Desde a 3.57.1, a Letra com acordes sai em largura fixa (`js/text/verse.js`), com a distância comum entre as linhas, porque a recuperação as reconhece por ela.

### Parar e perguntar

Biblioteca nova, tipo novo no catálogo e campo que não caiba como opcional na v1.

## Contratos e fluxos

- A cifra é guardada como texto portável, legível sem o app.
- PDF e EPUB no mesmo PR: acorde sobre a sílaba, seção que não se separa do primeiro verso na quebra de página.
- A recuperação traz a cifra de volta, ou registra a perda em `LOSSES`.

## Privacidade e acessibilidade

O leitor de tela lê o acorde junto da palavra. Nada depende só de arrastar nem de cor. 320 px e 8 idiomas.

## Testes e aceite

- Criar uma cifra só pelo teclado e só pelo toque, sem digitar sintaxe.
- Editar a letra antes, dentro e depois de um acorde: ele fica na sílaba certa.
- Card e topo da música com os três campos, só com alguns e sem nenhum; nomes longos em 320 px; os mesmos dados na tela, no PDF e no EPUB.
- Transpor doze vezes volta ao começo; acorde desconhecido fica intacto.
- Salvar em `.shn` e em JSON, reabrir e editar.
- Uma Documentação no Caderno de Música, com texto, tabela e cifra, sem a marca de Misto; num Caderno de Documentação, os blocos de música não aparecem.
- Letra anterior igual, campo a campo. PDF, EPUB e recuperação com uma linha longa em página estreita. `npm run epubcheck`.
- Ponta a ponta com axe, no computador e no celular.

## Documentação

Página nova em `docs/funcionalidades/`, [tipos](../../docs/funcionalidades/notebook-types.md), [criar conteúdo](../../docs/funcionalidades/content-create.md), os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 114. Critério da revisão de qualidade (Decisão 94): exemplo estreito, quebra de página e representação textual, herdados do 11. Os diagramas passaram para o 11g (Decisão 115).

## Encerramento

Branch `feat/chord-sheets`; commit `feat: add visual chord sheets`. Depois do merge, o ciclo 05 e o Prompt 11g.
