# PROMPT OT-04 — Verificações locais e acompanhamento dos tempos

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [plano da rodada](../planejamento/otimizacao-ambiente-desenvolvimento.md). Confira o merge de OT-03 na `main` antes de começar.

## Trabalho

Revise os scripts, o Husky e a CI. Compare o que já existe com as necessidades de uma edição rápida, da validação completa e do preparo de um PR. Avalie `check:quick`, `check:full`, `check:pr` e benchmark. Implemente apenas comandos que eliminem trabalho real. Reuse os scripts existentes. Preserve `npm run check` e todas as etapas obrigatórias antes de commit e PR.

Automatize a seleção de testes relacionados durante a edição, a execução sequencial em Node 22 e 24 e a indicação de verificações específicas quando aplicáveis. Se não houver base Git confiável, avise e evite declarar sucesso indevido. Propague códigos de erro. Não inclua push, merge ou publicação nos scripts.

Mostre tempo por etapa, suíte e navegador, casos lentos e comparação com uma referência compatível. Use as conclusões de OT-02 e OT-03. Histórico local opcional, descartável, fora dos arquivos publicados, sem telemetria, dados pessoais ou limites arbitrários de CI. Teste sucesso, falhas e ausência de pré-requisitos. Entregue um guia curto de comandos por situação.

## Critério da revisão de qualidade (Decisão 94)

Guia de uso e testes dos caminhos de sucesso e falha, incluindo base Git ausente e propagação de erros.

## Encerramento

Registre evidências e pendências no PR. Confira o merge, os checks e o Pages antes de entregar o comando vigente de OT-05. Não avance sozinho.
