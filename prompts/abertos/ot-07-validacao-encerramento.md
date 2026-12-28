# PROMPT OT-07 — Validação integrada e encerramento

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [plano da rodada](../planejamento/otimizacao-ambiente-desenvolvimento.md). Confira o merge de OT-06 na `main` antes de começar.

## Trabalho

Confronte o plano OT-00 com as evidências e os merges das etapas OT-01 a OT-06. Liste entregas, propostas descartadas, limitações e decisões pendentes. Confirme instalações permanentes, Git, Husky, Java, navegadores e sincronização das instruções. Confira que a documentação corresponde aos comandos reais.

Antes do PR final, rode doctor se implementado, instructions:check, docs:check, docs:impact após git fetch origin main, `npm run check` no Node 22 e 24, test:patch, test:e2e e epubcheck. Use npm run para os scripts. Aproveite resultados da mesma execução quando uma etapa já estiver incluída. Cumpra as repetições de WebKit e verificações adicionais aplicáveis. Não repita a suíte local no pós-merge.

Entregue uma tabela com tempos anteriores e atuais, variação percentual, memória e CPU disponíveis nas medições, estabilidade, contagem, cobertura e justificativas. Sinalize comparações inválidas e mantenha explícitas as pendências. Inclua guia diário, arquivos alterados e configurações locais. Encerre a rodada segundo a Decisão 103 e o contrato. Só após conferir o último merge e a fila, entregue o comando do Prompt 3b se continuar sendo o próximo. Não o execute.

## Critério da revisão de qualidade (Decisão 94)

Conferência das seis etapas, tabela comparativa, guia diário e registro das limitações. Atualizar a ordem nas instruções sincronizadas ao encerrar.

## Encerramento

Registre evidências e pendências no PR. Confira o merge, os checks e o Pages antes de entregar o comando vigente de Prompt 3b. Não avance sozinho.
