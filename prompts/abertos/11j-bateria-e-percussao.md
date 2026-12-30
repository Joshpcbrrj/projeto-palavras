# PROMPT 11j — Bateria e percussão: grade de ritmo

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

O baterista e o percussionista escrevem a batida marcando quadradinhos, ouvem o que escreveram e treinam com o metrônomo, sem precisar ler partitura.

## Pré-condições e dependências

Depende dos Prompts 11g (trilhas), 11c (linha do tempo e som) e 11d (prática). Vem depois do 11i, após o 1.0 (M17, respondida). Demo da grade aprovada antes do código.

## Decisões

Valem 37, 41, 97, 114 e 115.

## Escopo e exclusões

**Entra:** a família de percussão, a grade de ritmo, os kits, a pauta de percussão e os exercícios.

**Fica para outro prompt:** ouvir e corrigir quem toca (11f, só como pesquisa) e tocar por bateria eletrônica ligada ao aparelho.

## Partes

1. **Grade.** O kit, a grade, o som e a prática.
2. **Detalhes e pauta.** As mãos, as viradas, os exercícios e a pauta de percussão.

## Requisitos

### Kit

- **Decidido:** cada linha é uma peça. A pessoa acrescenta, renomeia, reordena e apaga peças, e guarda o próprio kit.
- **Analisar:** os kits prontos. Proposta: bateria (bumbo, caixa, chimbal, tons, surdo, pratos), cajón, pandeiro e uma base de samba (surdo, caixa, tamborim, agogô). Conferir os nomes em cada idioma.

### Grade

- **Decidido:** cada coluna é uma divisão do tempo, e a grade segue o compasso da música. Subdivisões em 2, 3 e 4.
- **Decidido:** cada marca pode ser normal, com acento ou fraca, e pode dizer a mão (direita ou esquerda).
- **Decidido:** um compasso pode se repetir, com viradas no meio. Mudar a repetição não reescreve as viradas.
- **Decidido:** usa a linha do tempo do 11c. A grade e o metrônomo tocam juntos, e o metrônomo pode ser desligado.
- **Decidido:** um exercício pode ficar sozinho, sem letra nem cifra.
- **Analisar:** toques diferentes na mesma peça, como o chimbal aberto e fechado ou o tapa do cajón, e as notas de enfeite.

### Parar e perguntar

Banco de sons, biblioteca nova e campo que não caiba como opcional no formato do 1.0.

## Contratos e fluxos

- O arquivo guarda a grade em texto legível, como `Caixa . . x . . . x .`, e o 1.0 abre o arquivo sem perder dados.
- PDF e EPUB no mesmo PR, com a legenda das peças. Um compasso não se parte entre duas páginas. A recuperação traz a grade de volta, ou registra a perda em `LOSSES`.

## Privacidade e acessibilidade

A grade funciona por teclado: setas para andar e espaço para marcar. O leitor de tela diz a peça, o compasso e o tempo. Acento e nota fraca usam forma, além da cor. Em 320 px, a grade rola dentro do bloco, com o nome da peça sempre à vista. 8 idiomas.

## Testes e aceite

- Uma batida de dois compassos com virada, em 4/4, 3/4 e 6/8, tocada no tempo certo com o relógio simulado.
- Criar um kit, renomear e apagar uma peça, com "Desfazer".
- Trilha de percussão junto de violão, baixo e teclado na mesma música.
- Salvar em `.shn` e em JSON e reabrir idêntica. PDF, EPUB e recuperação. `npm run epubcheck`.
- Ponta a ponta com axe: escrever uma batida só pelo teclado e praticar.

## Documentação

A página de música em `docs/funcionalidades/`, os `FORMATO-*`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 115. Critério da revisão de qualidade (Decisão 94): a grade como regra pura sobre a linha do tempo, com teclado completo.

## Encerramento

Branches `feat/rhythm-grid` e `feat/percussion-details`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11h.
