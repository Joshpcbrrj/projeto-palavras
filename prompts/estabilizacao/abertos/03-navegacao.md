# Estabilização 03 — Navegação e ciclo de vida

- [ ] Feito

Aplicar o [contrato da rodada](../README.md). Pré-condição de entrada — etapa 02 mesclada e conferida. Consultar [Decisões 90, 91](../../../DECISOES.md) e [evidências da auditoria](../../planejamento/contexto/auditoria-tecnica-2026-12-18.md) (F08–F09 · P1, F13 · hipótese P2).

## Ponto de partida

Interface · js/ui/pdfViewer.js, js/core/router.js e js/screens/study/export.js. Um PDF encerrado pode reaparecer e cancelar uma saída pode consumir a navegação seguinte. Investigar separadamente a exportação entre sessões.

## Entrega e limites

Invalidar a abertura antes da primeira espera, liberar documentos tardios e preservar B se A terminar depois. Restaurar hash apenas quando necessário e associar o evento esperado ao destino. Conferir ManagePdfScreen e a nova sessão de study/result.js. Alterar F13 só com reprodução.

## Aceite

Controlar abrir/destruir/resolver e A/B invertidos. Conferir descarte e contagem de páginas. Simular Voltar e Avançar durante a confirmação, cancelar e navegar de novo. Atrasar exportação de A até iniciar B e registrar material, título e pendências mesmo se F13 não ocorrer.

Registrar evidências no PR. Atualizar a documentação pertinente — Ciclo de vida e relatório de F13.
