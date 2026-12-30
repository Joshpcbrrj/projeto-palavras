# PROMPT 11a — Cifras visuais e diagramas de acordes

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

A pessoa escreve a letra, põe os acordes sobre as sílabas e desenha os próprios acordes, sem aprender uma notação. No livro, a música sai pronta para tocar.

## Pré-condições e dependências

Depende dos Prompts 10 e 11, com a [questão 14](../decisoes/14-musica.md) respondida nos pontos da cifra e dos tipos. Demos aprovadas antes do código.

## Decisões

Valem 37, 41, 69(c), 80(e), 81(b), 101 e 114. A Decisão 114 revê a 69(c): a cifra deixa de ser só Markdown.

## Escopo e exclusões

**Entra:** o editor Música por blocos (texto, título, seção, letra com cifra, sequência de acordes, diagrama, separador), a edição dos acordes, a transposição e os diagramas.

**Fica para outro prompt:** tablatura e partitura (11b), som (11c), prática (11d), campos criados pela pessoa (12).

## Partes

1. **Cifra.** O bloco, a edição visual, a transposição, o PDF, o EPUB e a recuperação.
2. **Diagramas.** O desenho do acorde, a reutilização e a lista no fim da música.

## Requisitos

### Editor

- **Decidido:** é o editor geral com o contrato de blocos do Prompt 10. Não nasce um segundo sistema de edição.
- **Decidido:** inserir pela barra e pelo "/"; mover, duplicar e excluir também pelo teclado; desfazer e refazer.
- **Decidido:** as seções têm nome (Introdução, Verso, Refrão, Ponte, Solo…) que a pessoa pode trocar.

### Cifra

- **Decidido:** o acorde fica preso à sílaba, e não a uma quantidade de espaços. Mudar a letra, a fonte ou a largura não o desloca.
- **Decidido:** acrescentar, mover, trocar e apagar um acorde por toque e por teclado; acordes sem letra embaixo; ver só os acordes.
- **Decidido:** tom, capotraste, afinação, instrumento, andamento e compasso são opcionais.
- **Decidido:** a transposição muda todos os acordes, com escolha entre sustenidos e bemóis, e volta ao original sem perda.
- **Decidido:** uma Letra já salva abre com o mesmo texto. Transformar as linhas de acordes alinhadas por espaços em acordes presos é uma ação que a pessoa pede, com prévia e "Desfazer".
- **Analisar:** o que fazer com um acorde que o app não reconhece. Recomendado: manter como texto, sem transpor.

### Diagramas

- **Decidido:** cordas, afinação, casas visíveis, casa inicial, dedos, pestana, corda solta e abafada, nome e variações, para destros e canhotos.
- **Decidido:** o acorde desenhado é reutilizado na mesma música e continua editável depois de salvar e reabrir.
- **Decidido:** os diagramas usados podem aparecer no fim, sem repetição, com ordem, variação e inclusão de outros à escolha da pessoa.
- **Analisar:** uma lista própria de acordes básicos, escrita para o projeto. Nenhuma base de terceiros sem licença conferida.

### Parar e perguntar

Biblioteca nova, tipo novo no catálogo e campo que não caiba como opcional na v1.

## Contratos e fluxos

- A cifra é guardada como texto portável, legível sem o app. O diagrama guarda posições, não uma imagem.
- PDF e EPUB no mesmo PR: acorde sobre a sílaba, seção que não se separa do primeiro verso na quebra de página e diagramas no fim.
- A recuperação traz a cifra e os diagramas de volta, ou registra a perda em `LOSSES`.

## Privacidade e acessibilidade

O leitor de tela lê o acorde junto da palavra e o diagrama como texto ("corda 5, casa 3, dedo 3"). Nada depende só de arrastar nem de cor. 320 px e 8 idiomas.

## Testes e aceite

- Criar uma cifra só pelo teclado e só pelo toque, sem digitar sintaxe.
- Editar a letra antes, dentro e depois de um acorde: ele fica na sílaba certa.
- Transpor doze vezes volta ao começo; acorde desconhecido fica intacto.
- Criar um diagrama com pestana, salvar em `.shn` e em JSON, reabrir e editar.
- Letra anterior igual, campo a campo. PDF, EPUB e recuperação com uma linha longa em página estreita. `npm run epubcheck`.
- Ponta a ponta com axe, no computador e no celular.

## Documentação

Página nova em `docs/funcionalidades/`, [tipos](../../docs/funcionalidades/notebook-types.md), [criar conteúdo](../../docs/funcionalidades/content-create.md), os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 114. Critério da revisão de qualidade (Decisão 94): exemplo estreito, quebra de página e representação textual, herdados do 11.

## Encerramento

Branches `feat/chord-sheets` e `feat/chord-diagrams`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11b.
