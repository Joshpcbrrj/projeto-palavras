# PROMPT 11b — Tablaturas e partituras no editor de Música

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78).

## Objetivo

A pessoa escreve uma tablatura ou uma partitura no mesmo conteúdo da letra e da cifra, vê o desenho enquanto edita e o leva para o livro.

## Pré-condições e dependências

Depende dos Prompts 11, 11a e 11g. A ferramenta foi escolhida pelo dono no 11. Demo aprovada antes do código.

## Decisões

Valem 41, 54, 69(c), 80(e), 81(b), 114 e 115.

## Escopo e exclusões

**Entra:** os blocos de tablatura, partitura e exercício, a prévia, o PDF, o EPUB, a recuperação e o destino "Tablatura ou partitura" no visualizador de arquivos (Prompt 5).

**Fica para outro prompt:** o som (11c) e a prática (11d). Abrir Guitar Pro ou MusicXML só entra se a questão 14 aprovar.

## Requisitos

- **Decidido:** a edição visual é o caminho principal. O texto da notação é a alternativa para quem já conhece.
- **Analisar:** até onde a edição visual vai com a ferramenta escolhida. Mínimo: pôr, mover e apagar notas e pausas, escolher a duração e, na tablatura, a corda e a casa. Se não couber num PR, propor a divisão entre tablatura e partitura.
- **Decidido:** a tablatura usa as cordas e a afinação do instrumento da música, de 4 cordas em diante. No teclado, não há tablatura: a partitura tem duas pautas, uma por mão.
- **Decidido (pedido do dono, 30/12/2026):** serve para estudar piano clássico: claves de sol e de fá, dedilhado, ligaduras, pedal, dinâmica (do _pp_ ao _ff_), articulações e mais de uma voz por pauta. Conferir na comparação do 11 se a ferramenta escolhida cobre tudo isso e registrar o que faltar.
- **Decidido:** ao trocar o instrumento, a tablatura existente não muda sozinha. O app avisa que ela foi escrita para outro.
- **Decidido:** a biblioteca carrega só quando um bloco desses aparece, com versão fixa, hash e Content-Security-Policy.
- **Decidido:** sem a biblioteca, ou com a notação inválida, aparece o texto-fonte com o motivo. Nada se perde.
- **Decidido:** a tablatura em texto que já existe num conteúdo continua igual.
- **Decidido:** PDF e EPUB levam o desenho e guardam o texto-fonte para a recuperação. Um sistema musical não se parte entre duas páginas.
- **Parar e perguntar:** outra biblioteca, rede obrigatória ou mudança na linha do tempo definida no 11.

## Privacidade e acessibilidade

O leitor de tela recebe uma descrição por compasso. Edição completa pelo teclado, rolagem só dentro do bloco em 320 px, claro e escuro, 8 idiomas.

## Testes e aceite

- Tablatura de baixo, de violão e de ukulele; um trecho de piano de domínio público com duas pautas, dedilhado, pedal e dinâmica.
- Bloco válido, inválido e vazio; biblioteca carregada e indisponível.
- Uma música com letra, cifra, tablatura e partitura passa por `.shn` e JSON e volta idêntica; o "Refazer o Caderno" traz os blocos ou lista a perda.
- PDF e EPUB com uma linha larga e quebra de página. `npm run epubcheck`.
- Peso e tempo do primeiro bloco medidos no computador e com o perfil de celular.
- Ponta a ponta com axe: escrever, ver a prévia, baixar e reabrir.

## Documentação

A página de música em `docs/funcionalidades/`, os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 114, com a segunda fase do Prompt 11 original. Critério da revisão de qualidade (Decisão 94): exemplo estreito, quebra de página e representação textual.

## Encerramento

Branch `feat/tablature-and-sheet-music`; commit `feat: add tablature and sheet music blocks`. Depois do merge, o ciclo 05 e o Prompt 11c.
