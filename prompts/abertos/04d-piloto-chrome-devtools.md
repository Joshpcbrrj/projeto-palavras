# PROMPT 4d — Piloto do Chrome DevTools MCP

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Só medição e relatório, sem ciclo 05 depois.

## Objetivo

Decidir, com critérios escritos antes, se o Chrome DevTools MCP ajuda a achar defeitos de tela e de desempenho o bastante para entrar no trabalho do projeto.

## Estado atual

As telas são conferidas com o Playwright (`npm run test:e2e`, com axe), capturas e o navegador. O visualizador de arquivos (Prompt 5) vai exigir medir abertura e rolagem de arquivos grandes.

## Pré-condições e dependências

Depende do Prompt 4c, com o ciclo 05 dele e a correção das letras no PDF e no EPUB (Decisão 113) mesclados. O plano precisa da aprovação do dono antes de instalar qualquer coisa.

## Decisões

Valem 54, 89, 100(g) e 102. O plano aprovado fixa, antes de começar:

- a hipótese e a medida principal, com o ganho mínimo;
- os limites das outras medidas: tempo, tentativas, defeitos achados e introduzidos;
- a lista completa de tarefas independentes, com o número mínimo e o motivo da escolha, incluindo tipos em que a ferramenta pode atrapalhar;
- o gasto, com a unidade e tudo o que entra: preparo, uso, revisão e correções;
- a ordem alternada com e sem a ferramenta, ou execuções independentes, sem reaproveitar a solução de uma na outra.

## Requisitos

- **Decidido (100g):** perfil isolado do navegador, dados fictícios, coleta de uso e consultas externas desligadas. O piloto só começa depois de conferidos o isolamento, os dados e os destinos de rede permitidos.
- **Conferido em 30/12/2026** no registro do npm (`chrome-devtools-mcp` 1.17.0): a coleta de uso vem ligada, as ferramentas de desempenho podem consultar o CrUX, do Google, e o servidor procura atualizações. Usar versão fixa, nunca `@latest`, com `--isolated`, `--no-usage-statistics`, `--no-performance-crux` e `CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS`. Conferir de novo na versão instalada e observar a rede antes da primeira tarefa.
- **Do piloto 4a:** fixar os critérios num commit anterior à primeira medição, guardar os resultados fora do `/tmp` e contar a revisão no gasto.
- **Decidido (100g):** desistência, falha e tarefa incompleta contam como derrota da ferramenta e nunca ficam fora da conta.
- **Decidido (100g):** reprovam na hora a perda de dados, um dado da pessoa fora do permitido e uma regressão grave. Um envio fora das condições interrompe o piloto e fica registrado.
- **Decidido (100g):** resultado inconclusivo conta como não adotada.
- **Decidido:** a configuração do piloto não entra no repositório. Defeito achado no app vira PR `fix/` próprio.

## Testes e aceite

- Relatório em `prompts/planejamento/saidas/` com o plano aprovado, cada tarefa nas duas condições, as falhas e o gasto.
- A regra fixada antes decide. O dono confirma a adoção ou a recusa, registrada no DECISOES.
- `npm run check` passa, e nenhum arquivo publicado muda.

## Documentação

O relatório e o CHANGELOG em "Não lançado". Se adotada, o [CONTRIBUTING](../../CONTRIBUTING.md) diz quando e como usar.

## Rastreabilidade

ID novo das Decisões 100(g) e [102](../../DECISOES.md). O piloto do Context7 vem antes do Prompt 10. Critério da revisão de qualidade (Decisão 94): comparação justa e caminho de rejeição preservado.

## Encerramento

Branch `docs/devtools-pilot`; commit `docs: record the Chrome DevTools pilot`. Depois do merge, o Prompt 5.
