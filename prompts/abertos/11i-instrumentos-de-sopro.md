# PROMPT 11i — Instrumentos de sopro: flauta, ocarina e gaita

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

Quem toca sopro tem a própria trilha na música, com o dedilhado de cada nota, e estuda ao lado de quem toca corda, teclado ou percussão.

## Pré-condições e dependências

Depende dos Prompts 11g (instrumentos e trilhas), 11b, 11c e 11d. É o primeiro da música depois do 1.0 (M15, respondida). Demos aprovadas antes do código de cada parte.

## Decisões

Valem 37, 41, 97, 114 e 115.

## Escopo e exclusões

**Entra:** a família de sopro, com flauta doce, flauta transversal, ocarina e gaita.

**Fica para outro prompt:** saxofone, clarinete, metais e outros sopros, que só entram com pedido próprio; percussão (11j); escalas (11h).

## Partes

1. **Furos e chaves.** Flauta doce, flauta transversal e ocarina.
2. **Gaita.** Os números dos furos, soprar e puxar.

## Requisitos

- **Decidido:** é uma família nova nas trilhas do 11g. As existentes não mudam.
- **Decidido:** o diagrama mostra furo ou chave aberta, fechada e meio aberta, com o nome da nota e a oitava. A pessoa pode mudar o dedilhado e dar nome ao dela.
- **Decidido:** a gaita mostra o furo e a direção do ar em cada nota. O tom da gaita é uma escolha da pessoa.
- **Decidido:** a pessoa pode escrever a melodia pela nota ou pelo dedilhado, e a partitura do 11b continua disponível.
- **Analisar:** os modelos. Proposta: flauta doce soprano e contralto, com dedilhado germânico e barroco; ocarina de 12 furos e de 4 a 6; gaita diatônica de 10 furos e cromática. Conferir cada tabela numa fonte e registrar o endereço e a data.
- **Analisar:** instrumentos em que a nota escrita não é a que soa, e as notas dobradas (bends) da gaita.
- **Parar e perguntar:** tabela com licença, biblioteca nova e campo que não caiba como opcional no formato do 1.0.

## Contratos e fluxos

- O arquivo guarda a nota e o dedilhado, e nunca uma imagem. O 1.0 abre um arquivo com essas trilhas sem perder dados, pelo lugar reservado no [Prompt 31](31-contrato-dos-formatos-json-schema-e-arquivos.md).
- PDF e EPUB no mesmo PR. A recuperação traz a trilha de volta, ou registra a perda em `LOSSES`.

## Privacidade e acessibilidade

O leitor de tela lê o dedilhado como texto ("furos 1, 2 e 3 fechados"; "furo 4, puxar"). A direção do ar e o meio furo não dependem só da cor. 320 px, teclado e 8 idiomas.

## Testes e aceite

- A nota de cada dedilhado da lista, na lógica pura, em cada modelo.
- Uma melodia de oito compassos na flauta, na ocarina e na gaita, salva, reaberta, tocada e praticada.
- Dedilhado próprio com nome próprio, em `.shn` e em JSON.
- PDF, EPUB e recuperação. `npm run epubcheck`. Ponta a ponta com axe.

## Documentação

A página de música em `docs/funcionalidades/`, os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 115. Critério da revisão de qualidade (Decisão 94): cada tabela com fonte, e a família nova sem mudança nas antigas.

## Encerramento

Branches `feat/wind-fingerings` e `feat/harmonica`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11j.
