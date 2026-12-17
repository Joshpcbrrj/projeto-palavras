# Fase 1 — Reconstruir a continuidade

Leia primeiro o [contrato mestre](00-auditoria-mestre.md). Execute somente esta fase, em modo de leitura. Use o [modelo de relatório](modelo-relatorio.md).

1. Compare `AGENTS.md` e `CLAUDE.md`. Leia README, CONTRIBUTING, CHANGELOG, o contrato e a Ordem em `prompts/README.md`, o README do planejamento, o diário do PLANO-EVOLUCAO e o índice temático de DECISOES. Leia integralmente as decisões pertinentes a cada área antes de julgá-la.
2. Confronte o histórico local, os PRs e a CI disponíveis com os relatórios em `prompts/planejamento/saidas/`. Consulte as fontes do registro privado pelo mínimo necessário. No Notion, compare a fila, a lista de conferência, as decisões e os fluxos. Separe a memória de outros projetos. No histórico do Claude, verifique os últimos pedidos, ações efetivamente concluídas, resultados de ferramentas e interrupções. Não confunda tentativa com sucesso.
3. Reconstrua o ponto de parada. Para a E13, se ainda aberta, confronte o prompt, a Decisão 74g, a demo aprovada, o PR da parte 1, o diff completo e os testes. Inclua arquivos novos fora do diff. Verifique a escolha com zero, um ou vários Cadernos, atalhos por tipo, cancelamento e foco, abertura de vários arquivos, edição e Gerenciar. Confira versões, traduções, cache, documentação e testes de ponta a ponta. Revalide a divergência de link e botão em `e2e/home.spec.js`.
4. Entregue uma linha do tempo curta, um inventário das fontes com data e limitação, e a matriz requisito → evidência → falta → risco. Explique como preservar o trabalho interrompido. Não avance a fila.

## Encerramento

Conclua quando a linha do tempo separar trabalho integrado, local e ainda incerto, com as fontes e os requisitos conferidos. A próxima fase é a auditoria técnica.

```text
Execute o prompt prompts/planejamento/auditoria/02-auditoria-tecnica.md
```
