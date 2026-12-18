# Estabilização 02 — Destino e rascunhos ao adicionar ao Caderno

- [ ] Feito

Aplicar o [contrato da rodada](../README.md). Pré-condição de entrada — etapa 01 mesclada e conferida. Consultar [Decisão 87](../../../DECISOES.md) e [evidências da auditoria](../../planejamento/contexto/auditoria-tecnica-2026-12-18.md) (F04–F05 · P0/P1).

## Ponto de partida

Diálogo · js/screens/content/add.js e js/study/open-notebooks.js. Reabrir A muda a lista de A/B para B/A e pode selecionar B ou apagar o título novo.

## Entrega e limites

Guardar o ID escolhido e localizar novamente ao confirmar. Impedir envio se o ID sumir. Conservar título, opções e posição ainda válida ao atualizar a lista. Pedir nova escolha se a posição perder validade.

## Aceite

No diálogo real de tests/content-editor-screen.test.js reabrir A e inspecionar o resultado por ID em ambos os Cadernos. Exercitar destino removido, nomes iguais, novo Caderno com título, cancelamento e atualização sem troca. Nenhuma alteração indevida na origem.

Registrar evidências no PR. Atualizar a documentação pertinente — Adicionar ao Caderno.
