# PROMPT 11g — Instrumentos, trilhas e diagramas de acordes

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em quatro partes, uma por PR.

## Objetivo

A pessoa diz qual instrumento toca, e a música se adapta a ele: a afinação, os diagramas, a tablatura, o som e a prática. Numa banda, a mesma música tem uma trilha para cada instrumento, e cada estudante aprende a sua e pode ver a dos outros.

## Pré-condições e dependências

Depende dos Prompts 11 e 11a. Vem antes do [11b](11b-tablaturas-e-partituras.md), porque a tablatura usa as cordas e a afinação. As questões M10, M11 e M16 da [14](../decisoes/14-musica.md) estão respondidas. Demos aprovadas antes do código de cada parte.

## Decisões

Valem 37, 41, 81(b), 101, 114 e 115.

## Escopo e exclusões

**Entra:** a escolha do instrumento, as trilhas, a lista de instrumentos com as afinações, os instrumentos criados pela pessoa e os diagramas de corda e de teclado.

**Fica para outro prompt:** a tablatura e a pauta (11b), o som de cada instrumento (11c), a prática (11d), os sopros (11i), a percussão (11j), as escalas e os outros desenhos de teoria (11h).

## Partes

1. **Instrumento.** A lista, a afinação, o capotraste e a escolha em cada música.
2. **Trilhas.** Várias partes na mesma música, uma por instrumento.
3. **Diagramas de corda.** O desenho do acorde no braço, a reutilização e a lista no fim da música.
4. **Diagramas de teclado.** O acorde nas teclas, com as duas mãos.

## Requisitos

### Instrumento

- **Decidido:** duas famílias, com regras próprias: **cordas com trastes** e **teclado**. Uma família nova entra sem mudar as existentes: os sopros (11i) e a percussão (11j) já estão previstos.
- **Decidido (pedido do dono, 30/12/2026):** violão, guitarra, baixo, cavaquinho, ukulele, outros de corda e teclado.
- **Decidido (M10):** a escolha é em cada música, já com o último usado no Caderno.
- **Decidido:** o instrumento é opcional. Uma cifra sem instrumento continua válida.
- **Decidido:** cada corda guarda a nota com a oitava, da mais grave à mais aguda no desenho, e não na altura do som. O ukulele costuma ter a quarta corda mais aguda que a terceira, e supor a ordem daria o som errado.
- **Decidido:** afinação pronta ou escrita pela pessoa, quantidade de cordas, cordas duplas e capotraste. No teclado, nenhum desses campos aparece.
- **Decidido:** a pessoa cria o próprio instrumento de corda com nome, cordas e afinação. Ele viaja no arquivo.
- **Decidido (M11):** a lista inicial é violão, guitarra, baixo, cavaquinho, ukulele, bandolim, banjo, viola caipira e teclado (também para piano). **Analisar** as variações, como 7 cordas no violão e 5 no baixo. Conferir cada afinação numa fonte e registrar o endereço e a data.
- **Decidido:** trocar o instrumento não apaga nada. Os acordes da cifra continuam, porque o nome deles serve a todos. Os diagramas do instrumento anterior ficam guardados com ele e voltam se a pessoa voltar.

### Trilhas

- **Decidido (M16):** uma música tem uma ou mais trilhas, cada uma com nome e instrumento. Uma música de uma trilha só não mostra nada a mais na tela.
- **Decidido:** acrescentar, renomear, duplicar, reordenar e apagar. Apagar uma trilha com conteúdo pede confirmação e tem "Desfazer".
- **Decidido:** a letra, a cifra, as seções e a linha do tempo são da música. Os diagramas, a tablatura, a partitura e as observações são da trilha.
- **Decidido:** cada pessoa abre o arquivo, escolhe a trilha dela e pode ver as outras. A escolha vale durante a visita e não muda o arquivo.
- **Decidido:** a troca entre os colegas é por arquivo, sem conta nem servidor.
- **Decidido:** no download do PDF e do EPUB, a pessoa escolhe as trilhas que vão para o livro.
- **Analisar:** juntar a trilha que um colega editou, pela comparação de Cadernos que já existe. Até lá, a trilha pode ser copiada de uma música para outra.
- **Analisar:** o limite de trilhas, com o tamanho medido.

### Diagramas de corda

- **Decidido:** casas visíveis, casa inicial, dedos, pestana, corda solta e abafada, nome e variações, para destros e canhotos. O número de cordas vem do instrumento.
- **Decidido:** o acorde desenhado é reutilizado na mesma música e continua editável depois de salvar e reabrir.
- **Decidido:** os diagramas usados podem aparecer no fim, sem repetição, com ordem, variação e inclusão de outros à escolha da pessoa.
- **Analisar:** no baixo, o acorde inteiro é raro. Proposta: marcar as notas do acorde no braço, com a fundamental em destaque.
- **Analisar:** uma lista própria de acordes básicos por instrumento, escrita para o projeto. Nenhuma base de terceiros sem licença conferida.

### Diagramas de teclado

- **Decidido:** a pessoa marca as teclas, a mão e, se quiser, o dedo (1 a 5). A oitava importa.
- **Decidido:** as inversões são variações do mesmo acorde.
- **Analisar:** preencher as teclas a partir do nome do acorde, como sugestão que a pessoa confirma.

### Parar e perguntar

Biblioteca nova, instrumento sem trastes (violino, por exemplo) e campo que não caiba como opcional na v1.

## Contratos e fluxos

- O arquivo guarda o instrumento, a afinação e as posições, e nunca uma imagem.
- PDF e EPUB no mesmo PR, com os diagramas do instrumento escolhido. Um diagrama não se parte entre duas páginas.
- A recuperação traz o instrumento e os diagramas de volta, ou registra a perda em `LOSSES`.
- O instrumento é uma regra pura: recebe corda e casa, ou tecla, e devolve a nota. O 11b, o 11c, o 11d e o 11h usam a mesma.

## Privacidade e acessibilidade

O leitor de tela lê o diagrama como texto ("corda 5, casa 3, dedo 3"; "mão direita: dó, mi, sol"). Desenhar funciona por toque e por teclado. A fundamental e a mão não dependem só da cor. 320 px e 8 idiomas, com o nome de cada instrumento como se usa no idioma.

## Testes e aceite

- A nota certa em cada corda solta e na casa 12 de cada instrumento, com e sem capotraste; o ukulele com a quarta corda aguda.
- Uma música com violão, baixo e teclado: criar, reordenar, duplicar, apagar e desfazer; a letra e a cifra não mudam.
- Trocar de violão para teclado e voltar: a cifra e os diagramas dos dois continuam.
- Criar um instrumento de cinco cordas, desenhar um acorde com pestana, salvar em `.shn` e em JSON, reabrir e editar.
- Um acorde de teclado com as duas mãos e duas inversões.
- Música sem instrumento igual à de antes, campo a campo.
- PDF, EPUB e recuperação com diagramas de 4, 6 e 7 cordas e de teclado. `npm run epubcheck`.
- Ponta a ponta com axe, no computador e no celular.

## Documentação

A página de música em `docs/funcionalidades/`, os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 115; os diagramas de corda vieram do 11a. Critério da revisão de qualidade (Decisão 94): a regra da nota testada sem tela e a troca de instrumento sem perda.

## Encerramento

Branches `feat/music-instruments`, `feat/music-tracks`, `feat/string-chord-diagrams` e `feat/keyboard-chord-diagrams`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11b.
