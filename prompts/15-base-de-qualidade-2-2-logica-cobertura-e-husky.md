# PROMPT 15 — Base de qualidade (2/2): lógica fora das telas, cobertura e Husky

- [x] Feito

> **Divisão (planejamento 04, 10/12/2026):** Segunda parte do antigo Prompt 15 (Decisão 49). A [1/2](15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md) dividiu os catálogos de tradução, unificou os diálogos e mostrou o aviso da Decisão 51.

```txt
Escopo: tirar lógica das telas, aumentar a folga de cobertura e acelerar o pre-commit, sem mudar o comportamento. Fica para depois: CI nova (17 e 18), nomes em inglês (16) e revisão final de arquitetura (44).

Contexto: Projeto SkillHNotes. Fase Q do PLANO-DE-MELHORIAS.md (Q3, primeira parte) e Decisões 25 e 49. O Prompt 15 (1/2) está concluído. As telas têm de 1100 a 1700 linhas (ReviewScreen.js, TextScreen.js e StudyScreen.js), e a cobertura de ramificações está perto do limite de 95% da CI. Os Prompts 22 e 24 a 26 e as etapas E01 a E03 mexem no card "Cadernos abertos" e no resultado do estudo.

Tarefa: Extrair a lógica das telas para módulos testáveis, cobrir os ramos sem teste e levar a cobertura ao `npm run check`.

## 1. Levantamento antes de editar
- Rodar `npm run test:coverage` e listar os ramos sem teste por arquivo. Medir o tempo dos testes (hoje cerca de 55 s, mais da metade criando o jsdom).
- Ler js/screens/ReviewScreen.js, js/screens/StudyScreen.js, js/screens/TextScreen.js, js/ui/cadernoAcoes.js, vitest.config.js, package.json (scripts e lint-staged), .husky/ e docs/ARQUITETURA.md.
- Apresentar o plano (estrutura antes e depois, um tema por commit) e aguardar aprovação.

## 2. Lógica fora das telas
- ReviewScreen.js: separar o card "Cadernos abertos" (lista de lições, editar, download, calendário) num módulo de interface próprio e a lógica em módulos puros, testáveis sem DOM.
- StudyScreen.js e TextScreen.js: extrair para módulos puros a montagem do resultado do estudo (o progresso por item com `nivel` 'forte' para "Entendi" e 'fraca' para "Revisar", e as marcações "Revisar" dos trechos de Texto). O Prompt 22 vai abrir uma lição do Caderno nessas telas e ler esse resultado.
- Sem comportamento novo nas telas. Arquivos novos em `ARQUIVOS_APP`.

## 3. Testes e cobertura
- Avaliar `pool: 'vmThreads'` (ou outra opção medida) no Vitest, comparando o tempo antes e depois.
- Desmontar as telas no fim de cada teste. As telas que ficam montadas continuam ouvindo `idioma-interface-alterado`, por isso existem as travas `if (aberto)` em `atualizarCalendarios`: tirar as que deixarem de ser necessárias.
- Cobrir os ramos sem teste do levantamento, começando pelas telas, pelos leitores da recuperação (js/pdf/caderno-recuperar.js e js/epub/caderno-recuperar.js) e pelo fim do i18n. Sem comentários de ignorar cobertura: simplificar o código que nunca roda ou testá-lo.
- Meta: ramificações em pelo menos 97%. Propor o novo limite da CI (o valor atingido menos uma margem pequena) e aplicar depois da aprovação.
- Limites por pasta no vitest.config.js: 100% nos módulos puros que já estão em 100% (por exemplo, js/study/ e js/pdf/format.js), para não regredirem.
- `npm run check` passa a rodar os testes com cobertura (`test:coverage`). Medir o tempo a mais.
- Pre-commit (Husky): trocar `npm test` pelos testes ligados aos arquivos alterados (`vitest related --run`, chamado pelo lint-staged). A suíte inteira continua no `npm run check` e na CI.

## 4. Documentação
- docs/ARQUITETURA.md: dividir em subseções a parte do Caderno, hoje um parágrafo único muito longo, e registrar os módulos extraídos.
- CONTRIBUTING.md e CLAUDE.md: o `npm run check` com cobertura e o pre-commit novo.
- Registrar no PLANO-DE-MELHORIAS.md (Q3) o que foi feito e o que fica para o Prompt 44.

## Validação
`npm run check` a cada commit. Exportar e reabrir PDF, EPUB, progresso e Caderno no navegador. Comparar o tempo dos testes e do pre-commit.

## Git
- Branch: `refactor/base-qualidade-logica-cobertura`.
- Commits pequenos, um tema por commit. Commit final: `refactor: extract screen logic and raise coverage margin`.
- Abrir PR contra a main. Correção interna sobe o terceiro número da versão (Decisão 62). Não fazer push sem autorização.

## Relatório final
Estrutura antes e depois, tempo dos testes antes e depois, cobertura antes e depois, novo limite da CI proposto, o que ficou para o Prompt 44 e limitações.
```
