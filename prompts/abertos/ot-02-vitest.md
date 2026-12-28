# PROMPT OT-02 — Medição e otimização do Vitest

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [plano da rodada](../planejamento/otimizacao-ambiente-desenvolvimento.md). Confira o merge de OT-01 na `main` antes de começar.

## Trabalho

Meça a configuração vigente antes de alterá-la. Compare o padrão e 3, 4 e 5 workers quando couberem nos recursos disponíveis. Evite repetir configurações equivalentes. Use a mesma revisão, cobertura, condições de carga e versões do Node. Execute uma medição por vez, registre aquecimento, repetições, mediana, variação, memória, CPU e falhas. Diferencie o tempo do Vitest do tempo total de `npm run check`.

Investigue o teste de reabertura do Caderno acima de 20 MB que excedeu cinco segundos sob carga. Preserve o isolamento, os pools `vmThreads` e `threads` e a compatibilidade do jsdom com Node 22. Não altere limites para esconder lentidão.

Valide os candidatos em Node 22 e 24, com cobertura e contagem de testes. Compare estabilidade e consumo. Evite impor à CI ou a outras máquinas uma configuração calibrada apenas para este WSL. Adote uma mudança somente com ganho reproduzível. Entregue a tabela e os comandos de reprodução mesmo se mantiver o padrão.

## Critério da revisão de qualidade (Decisão 94)

Tabela por Node e configuração, diagnóstico do caso acima de 20 MB e decisão reproduzível sobre os workers.

## Encerramento

Registre evidências e pendências no PR. Confira o merge, os checks e o Pages antes de entregar o comando vigente de OT-03. Não avance sozinho.
