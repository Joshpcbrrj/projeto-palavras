# Estabilização 06 — Limites da arquitetura modular

- [x] Feito

Aplicar o [contrato da rodada](../README.md). Pré-condição de entrada — etapa 05 mesclada e conferida. Consultar [Decisões 91, 94](../../../DECISOES.md) e [evidências da auditoria](../../planejamento/contexto/auditoria-tecnica-2026-12-18.md) (A01 D, A05).

## Ponto de partida

Arquitetura · js/main.js e js/screens/manage/actions.js. As regras e integrações têm fronteiras implícitas. O Gerenciar já protege operações tardias.

## Entrega e limites

Mapear dependências atuais. Identificar domínio, aplicação, apresentação, adaptadores e composição em um fluxo existente. Definir contratos pequenos e migrar incrementalmente. Registrar dívidas legadas e justificar exceções. Aplicar identidade, geração, cancelamento ou descarte onde necessário. Evitar abstração global, diretórios sem uso e reescrita geral.

## Aceite

Automatizar limites de importação e ciclos no recorte migrado. Provar que exemplos de dependência proibida e ciclo falham e que o domínio roda sem DOM. Controlar conclusão tardia após saída e comparar mapas antes e depois.

Registrar evidências no PR. Atualizar a documentação pertinente — ARQUITETURA e regras de dependência.
