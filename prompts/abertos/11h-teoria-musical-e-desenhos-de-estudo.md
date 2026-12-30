# PROMPT 11h — Teoria musical: textos e desenhos de estudo

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

No mesmo Caderno das músicas, a pessoa escreve o que está aprendendo de teoria e ilustra com desenhos que ela monta: uma escala no braço do violão, um acorde no teclado, o ciclo das quintas.

## Estado atual

O Caderno de Música já aceita Letra, Anotação, Texto, Palavras e Frases (`acceptedLessonTypes`, em `js/study/notebook-types.js`). O 11a faz o Caderno de Música aceitar também a Documentação, com os blocos de música. Faltam os desenhos de teoria.

## Pré-condições e dependências

Depende dos Prompts 10 (texto com blocos), 11g (instrumentos), 11b (pauta), 11c (som), 11i (sopro) e 11j (percussão). Vem depois do 1.0 (M13, respondida). As questões M12 a M14 da [14](../decisoes/14-musica.md) estão respondidas. Demo de cada desenho aprovada antes do código.

## Decisões

Valem 37, 41, 69(b), 71, 81(b), 114 e 115.

## Escopo e exclusões

**Entra:** o texto de teoria no Caderno de Música e os blocos de desenho para estudo.

**Fica para outro prompt:** um curso pronto, exercícios com correção automática e treino de ouvido. O app dá as ferramentas, e o conteúdo é da pessoa.

## Partes

1. **Texto e desenhos no instrumento.** O braço, o teclado ou o dedilhado do sopro com escalas, intervalos e arpejos.
2. **Desenhos gerais.** O ciclo das quintas, o campo harmônico, a pauta comentada e as figuras de ritmo.

## Requisitos

### Texto

- **Decidido (pedido do dono, 30/12/2026):** o livro de Música recebe textos de estudo, com teoria e desenhos.
- **Decidido (M12):** é a Documentação, com o editor do Prompt 10 e os blocos de música do 11a, do 11g e do 11b. Os desenhos daqui são blocos a mais no mesmo editor.
- **Decidido:** texto e desenhos ficam na ordem que a pessoa escolher, e um conteúdo de teoria pode apontar para uma música do mesmo Caderno pelos links que já existem.
- **Decidido:** estudar com a revisão espaçada é escolha de cada conteúdo, como hoje.

### Desenhos

- **Decidido (M14):** há dois caminhos, e a pessoa passa de um para o outro. No primeiro, ela digita ou escolhe ("sol maior") e o app marca as notas. No segundo, começa do desenho vazio e marca à mão. Nos dois, muda, apaga, destaca e dá o nome que quiser.
- **Decidido:** a pessoa guarda no Caderno as próprias escalas, acordes e desenhos, com nome, e os reutiliza em outras músicas e textos. O app nunca corrige nem recusa uma criação dela.
- **Decidido:** cada nota pode mostrar o nome, o grau (1, 3, 5) ou o dedo.
- **Decidido:** o desenho segue o instrumento e a afinação do 11g. Trocar o instrumento refaz o cálculo e avisa antes de descartar uma edição feita à mão.
- **Decidido:** sustenido ou bemol conforme o tom. A escala de fá maior tem si bemol, e não lá sustenido.
- **Decidido:** tocar no desenho faz soar as notas, com o som do 11c.
- **Analisar:** a lista de escalas e acordes calculados. Proposta: maior, as três menores, pentatônicas, blues, os modos, tríades e tétrades.
- **Analisar:** os nomes das notas (dó, ré, mi ou C, D, E) conforme o idioma, com escolha da pessoa.

### Parar e perguntar

Tipo novo no catálogo, biblioteca nova e texto pronto de teoria dentro do app.

## Contratos e fluxos

- O arquivo guarda a receita do desenho (tipo, tom, instrumento e edições), legível sem o app, e nunca uma imagem.
- PDF e EPUB no mesmo PR, com o desenho e a descrição em texto. Um desenho não se parte entre duas páginas.
- A recuperação traz os desenhos de volta, ou registra a perda em `LOSSES`.

## Privacidade e acessibilidade

Todo desenho tem uma descrição em texto feita pelo app, que a pessoa pode completar. Graus e destaques usam forma ou texto, além da cor. 320 px, claro e escuro, teclado e 8 idiomas.

## Testes e aceite

- As notas de cada escala nos doze tons, com a grafia certa, na lógica pura.
- A mesma escala no violão, no baixo, no ukulele, no teclado e na flauta.
- Uma escala inventada, com nome próprio, guardada e reutilizada em outro conteúdo.
- Um conteúdo com texto, escala, acorde, pauta e ciclo das quintas passa por `.shn` e JSON e volta idêntico.
- Trocar o instrumento com e sem edição à mão.
- PDF, EPUB e recuperação. `npm run epubcheck`.
- Ponta a ponta com axe: escrever, inserir um desenho pelo teclado, baixar e reabrir.

## Documentação

A página de música e a dos [tipos](../../docs/funcionalidades/notebook-types.md), os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 115. Critério da revisão de qualidade (Decisão 94): o cálculo das notas testado sem tela e o desenho com representação textual.

## Encerramento

Branches `feat/music-theory-on-instrument` e `feat/music-theory-drawings`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11e.
