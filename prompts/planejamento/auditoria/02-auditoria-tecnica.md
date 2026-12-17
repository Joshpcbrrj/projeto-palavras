# Fase 2 — Auditar o produto e a arquitetura

Leia primeiro o [contrato mestre](00-auditoria-mestre.md). Execute somente esta fase, em modo de leitura. Use o [modelo de relatório](modelo-relatorio.md).

Leia `docs/ARQUITETURA.md`, `docs/FILOSOFIA-DO-APP.md`, os quatro documentos de formatos, os planos de melhorias, evolução, extensões e aprendizagem. Use a skill Cartographer conforme as instruções locais para o mapeamento. Confirme escopo, custo e permissões antes de gerar mapas ou usar agentes. Se indisponível, documente o limite e faça o levantamento estático permitido. Use Docling só quando houver material a extrair e autorização para o processamento.

- Inventarie as telas e rotas a partir do código. Para cada jornada, siga entrada → regra → estado → arquivo gerado → reabertura → teste. Cubra criação, edição, estudo e revisão, Cadernos de recordação, progresso, vários Cadernos, idiomas, áudio, leitura, importação, exportação e recuperação. Diferencie recursos existentes, parciais e planejados.
- Examine perda de trabalho, versões concorrentes, falhas de leitura e gravação, paridade entre PDF e EPUB, JSON de progresso e Caderno, compatibilidade v1/v2 e materiais avulsos na 4.0. Confira se revisão, fila, calendário e jardim usam regras coerentes.
- Confira privacidade, vozes online, dependências externas, promessas de funcionamento sem rede, cache e atualização, acessibilidade, teclado, telas pequenas, tema escuro, oito idiomas, desempenho e arquivos grandes. Compare documentação, implementação e cobertura dos testes. Identifique o que exige aparelhos reais.
- Entregue um mapa conciso de dependências, a matriz de jornadas e os achados priorizados. Para cada risco importante, procure evidência contrária e mecanismos de proteção já implementados antes de recomendar mudanças.

## Encerramento

Conclua quando cada jornada tiver evidência ou lacuna explícita, e os riscos estiverem relacionados aos testes e formatos afetados. A próxima fase é a revisão dos prompts e das propostas.

```text
Execute o prompt prompts/planejamento/auditoria/03-prompts-e-propostas.md
```
