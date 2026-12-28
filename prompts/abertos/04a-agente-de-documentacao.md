# PROMPT 4a — Piloto do agente de documentação

- [ ] Feito

Segue o [contrato](../CONTRATO.md). PR de ferramenta, sem ciclo 05 depois.

## Objetivo

Saber, com medida, se um agente do Claude faz bem o passo mecânico de documentação do fim de cada PR, e se um modelo mais barato basta para isso.

## Estado atual

O passo é feito na conversa principal: `npm run docs:impact`, as páginas de `docs/funcionalidades/`, o CHANGELOG e o texto do Notion para o dono aprovar. O repositório não tem agente próprio.

## Pré-condições e dependências

Depende do Prompt 4, cujo PR é a linha de base sem o agente.

## Decisões

Valem 34, 96, 100(g, n) e 102. Abertas, para o quadro, todas fixadas **antes** da primeira medição:

- a medida principal, o ganho mínimo e os limites das outras;
- os modelos comparados e como as traduções nos 8 idiomas são conferidas;
- o que o repositório guarda do agente e se o Codex precisa de equivalente (a recomendação é não: ele segue as instruções comuns).

## Requisitos

- **Decidido (100n):** o agente aponta para as fontes normativas, sem copiar as regras, e liga cada afirmação sobre o app ao código, ao teste ou à decisão.
- **Decidido (100n):** ele só propõe mudanças na branch do PR. Não marca "Feito", não muda documento normativo (DECISOES, instruções, CONTRATO e `FORMATO-*`), não revisa sozinho, não faz push nem toca no Notion. Quem abre o PR confere.
- **Decidido (102):** o piloto registra também o modelo usado e compara o principal com um mais barato em traduções e conferências mecânicas. O modelo principal revisa antes do PR.
- **Decidido:** a medição usa os dois prompts seguintes da fila, 4b e 4c, pelos critérios da 100(g):
  - desistência, falha e tarefa incompleta contam como derrota da ferramenta;
  - o gasto soma preparo, uso, revisão e correções, na mesma unidade;
  - resultado inconclusivo conta como não adotado.
- **Decidido:** reprovam na hora a perda de requisito, a afirmação sobre o app sem prova, a mudança em documento normativo e qualquer ação externa.

## Testes e aceite

- Neste PR: o agente, o protocolo e os critérios aprovados. `npm run check` passa sem depender dele.
- Depois do 4b e do 4c: uma tabela por PR, com o que o agente acertou, errou e omitiu, e a decisão do dono entre adotar, ajustar e retirar.
- Sem o agente, o passo continua como hoje.

## Documentação

[CONTRIBUTING](../../CONTRIBUTING.md#fluxo-de-trabalho) (quando usar e os limites) e CHANGELOG em "Não lançado". Os resultados vão para `prompts/planejamento/saidas/`.

## Rastreabilidade

ID novo das Decisões 100(n) e [102](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): critérios escritos antes da medida e caminho de rejeição preservado.

## Encerramento

Branch `chore/docs-agent-pilot`; commit `chore: add the documentation agent pilot`. Depois do merge, o Prompt 4b.
