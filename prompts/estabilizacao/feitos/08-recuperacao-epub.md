# Estabilização 08 — Recuperação eficiente de EPUB

- [x] Feito

Aplicar o [contrato da rodada](../README.md). Pré-condição de entrada — etapa 07 mesclada e conferida. Consultar [Decisões 90, 91](../../../DECISOES.md) e [evidências da auditoria](../../planejamento/contexto/auditoria-tecnica-2026-12-18.md) (F12 · risco P2).

## Ponto de partida

EPUB · js/epub/notebook-recovery.js e js/epub/importer.js. A extração integral antecede o limite de capa. Não houve falha de memória observada.

## Entrega e limites

Medir a base e comparar com a seleção do importador. Identificar entradas necessárias, limitar o volume efetivamente extraído e tratar excesso ou corrupção com mensagem clara. Preservar ordem, capa válida e recuperação parcial declarada. Definir limites com evidência no quadro.

## Aceite

Comparar EPUBs sintéticos equivalentes com e sem imagens irrelevantes. Registrar entradas e bytes extraídos, tempo e resultado. Testar capa no limite e acima, arquivo truncado e cancelamento. Confirmar paridade dos dados com os exemplos de PDF.

Registrar evidências no PR. Atualizar a documentação pertinente — FORMATO-EPUB e limites de recuperação.
