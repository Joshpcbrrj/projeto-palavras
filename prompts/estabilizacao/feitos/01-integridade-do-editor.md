# Estabilização 01 — Integridade do salvamento no editor

- [x] Feito

Aplicar o [contrato da rodada](../README.md). Pré-condição de entrada — etapa 00 mesclada e conferida. Consultar [Decisão 87](../../../DECISOES.md) e [evidências da auditoria](../../planejamento/contexto/auditoria-tecnica-2026-12-18.md) (F01–F03 · P0/P1).

## Ponto de partida

Editor · js/screens/ContentEditorScreen.js e js/ui/lessonDetailsForm.js. Uma conclusão tardia marca como salvo o texto mais recente. Downloads concorrentes geram identidades diferentes e etiquetas ficam desprotegidas.

## Entrega e limites

Registrar o estado realmente exportado. Manter escrita disponível e avisar apenas uma vez por operação ao editar durante a geração, sem bloquear, com anúncio acessível nos oito idiomas. Bloquear nova exportação nos botões e na operação, liberar em sucesso ou erro. Preservar ID e data. Proteger etiquetas em digitação sem Enter e já confirmadas, inclusive pendências exclusivas do Caderno. Manter confirmação explícita e formato avulso.

## Aceite

Em tests/content-editor-screen.test.js controlar PDF e EPUB. Gerar A, escrever B duas vezes, concluir A, verificar pacote A, aviso único, B pendente e confirmação ao sair. Repetir com falha, clique duplo, segundo formato, saída em andamento e salvamento seguinte. Conferir etiquetas nos dois estados. Usar Gerenciar como controle.

Registrar evidências no PR. Atualizar a documentação pertinente — Editor e limites do avulso.
