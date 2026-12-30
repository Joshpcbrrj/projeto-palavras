# PROMPT 11g — Instrumentos e diagramas de acordes

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em três partes, uma por PR.

## Objetivo

A pessoa diz qual instrumento toca, e a música se adapta a ele: a afinação, os diagramas, a tablatura, o som e a prática. O violão não é o padrão de todo mundo.

## Pré-condições e dependências

Depende dos Prompts 11 e 11a. Vem antes do [11b](11b-tablaturas-e-partituras.md), porque a tablatura usa as cordas e a afinação. As questões M10 e M11 da [14](../decisoes/14-musica.md) respondidas. Demos aprovadas antes do código de cada parte.

## Decisões

Valem 37, 41, 81(b), 101, 114 e 115.

## Escopo e exclusões

**Entra:** a escolha do instrumento, a lista de instrumentos com as afinações, os instrumentos criados pela pessoa e os diagramas de corda e de teclado.

**Fica para outro prompt:** a tablatura e a pauta (11b), o som de cada instrumento (11c), a prática (11d), as escalas e os outros desenhos de teoria (11h).

## Partes

1. **Instrumento.** A lista, a afinação, o capotraste e a escolha em cada música.
2. **Diagramas de corda.** O desenho do acorde no braço, a reutilização e a lista no fim da música.
3. **Diagramas de teclado.** O acorde nas teclas, com as duas mãos.

## Requisitos

### Instrumento

- **Decidido:** duas famílias, com regras próprias: **cordas com trastes** e **teclado**. Uma família nova entra sem mudar as existentes.
- **Decidido (pedido do dono, 30/12/2026):** violão, guitarra, baixo, cavaquinho, ukulele, outros de corda e teclado.
- **Decidido:** o instrumento é opcional. Uma cifra sem instrumento continua válida.
- **Decidido:** cada corda guarda a nota com a oitava, da mais grave à mais aguda no desenho, e não na altura do som. O ukulele costuma ter a quarta corda mais aguda que a terceira, e supor a ordem daria o som errado.
- **Decidido:** afinação pronta ou escrita pela pessoa, quantidade de cordas, cordas duplas e capotraste. No teclado, nenhum desses campos aparece.
- **Decidido:** a pessoa cria o próprio instrumento de corda com nome, cordas e afinação. Ele viaja no arquivo.
- **Analisar:** a lista inicial. Proposta: violão e guitarra (6 e 7 cordas), baixo (4 e 5), cavaquinho, ukulele, bandolim, banjo, viola caipira e teclado. Conferir cada afinação numa fonte e registrar o endereço e a data.
- **Decidido:** trocar o instrumento não apaga nada. Os acordes da cifra continuam, porque o nome deles serve a todos. Os diagramas do instrumento anterior ficam guardados com ele e voltam se a pessoa voltar.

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

Branches `feat/music-instruments`, `feat/string-chord-diagrams` e `feat/keyboard-chord-diagrams`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11b.
