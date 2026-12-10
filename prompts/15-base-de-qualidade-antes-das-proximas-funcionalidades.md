# PROMPT 15 — Base de qualidade antes das próximas funcionalidades

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Será dividido em duas partes pelo planejamento 04: (1/2) i18n e diálogos; (2/2) lógica fora das telas, cobertura no `npm run check` e Husky. O aviso da Decisão 24 muda (Decisão 51): os Cadernos da versão 3 serão convertidos na 4.0.0; o aviso passa a falar só dos PDFs, EPUBs e JSONs de progresso avulsos, que deixam de abrir. Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: reorganizar e testar sem mudar o comportamento, mais o aviso da Decisão 24. Fica para depois: CI nova (17 e 18), revisão final de arquitetura (44) e nomes em inglês (16).

Contexto: Projeto "Aprendendo Palavras". Fase Q do PLANO-DE-MELHORIAS.md (Q3, primeira parte) e Decisões 24 e 25. Os Prompts 0 a 14 já estão concluídos. Os próximos prompts acrescentam textos nos 8 idiomas e lógica às telas, e criam telas novas (revisão, Gerenciar, escolha do trecho). Hoje js/services/i18n.js tem cerca de 7500 linhas, as telas têm de 1100 a 1700 linhas (ReviewScreen.js, TextScreen.js e StudyScreen.js), e a cobertura de ramificações está em 95,65%, para uma exigência de 95% na CI. Este prompt organiza a base sem mudar o comportamento, para as próximas entregas nascerem numa estrutura limpa. A revisão final de arquitetura continua no Prompt 44, antes do rebrand.

Tarefa: Reorganizar a internacionalização, os diálogos, a lógica das telas e os testes, sem mudar o comportamento, aumentar a folga de cobertura e mostrar o aviso da Decisão 24.

## 1. Levantamento antes de editar
- Rodar `npm run test:coverage` e listar os ramos sem teste por arquivo. Medir o tempo dos testes (hoje cerca de 55 s, mais da metade criando o jsdom).
- Ler js/services/i18n.js, js/ui/dialog.js, js/ui/cadernoAcoes.js (`mostrarDialogo`), js/screens/ReviewScreen.js, js/screens/StudyScreen.js, js/screens/TextScreen.js, vitest.config.js e docs/ARQUITETURA.md.
- Apresentar o plano (estrutura antes e depois, um tema por commit) e aguardar aprovação.

## 2. Internacionalização
- Dividir js/services/i18n.js: o núcleo (traduzir, traduzirModelo, aplicarIdiomaInterface) num arquivo e um catálogo por idioma (por exemplo, js/i18n/pt-BR.js). A interface pública não muda. Propor se os catálogos continuam importados de uma vez ou se o idioma escolhido é carregado sob demanda, medindo o ganho.
- Trocar as tabelas de tradução por posição (`CRIAR_CADERNO_PT` e `ROTULOS_CRIAR_CADERNO`, e outras do mesmo tipo) por objetos com chave.
- Os testes de paridade de chaves e marcadores continuam valendo para os arquivos novos. Atualizar `ARQUIVOS_APP` do sw.js.

## 3. Diálogos
- Unificar `mostrarDialogo` (js/ui/cadernoAcoes.js) e os diálogos de js/ui/dialog.js num só componente, com foco, teclado e rótulos acessíveis. As telas passam a usar só ele.

## 4. Lógica fora das telas
- ReviewScreen.js: separar o card "Cadernos abertos" (lista de lições, editar, download, calendário) num módulo de interface próprio e a lógica em módulos puros, testáveis sem DOM. Os Prompts 22 e 24 a 26 mexem nesse card.
- StudyScreen.js e TextScreen.js: extrair para módulos puros a montagem do resultado do estudo (o progresso por item com `nivel` 'forte' para "Entendi" e 'fraca' para "Revisar", e as marcações "Revisar" dos trechos de Texto). O Prompt 22 vai abrir uma lição do Caderno nessas telas e ler esse resultado.
- Sem comportamento novo nas telas.

## 5. Testes e cobertura
- Avaliar `pool: 'vmThreads'` (ou outra opção medida) no Vitest, comparando o tempo antes e depois.
- Desmontar as telas no fim de cada teste. As telas que ficam montadas continuam ouvindo `idioma-interface-alterado`, por isso existem as travas `if (aberto)` em `atualizarCalendarios`: tirar as travas que deixarem de ser necessárias.
- Cobrir os ramos sem teste listados no levantamento, começando pelas telas, pelos leitores da recuperação (js/pdf/caderno-recuperar.js e js/epub/caderno-recuperar.js) e pelo fim do i18n. Sem comentários de ignorar cobertura: simplificar o código que nunca roda ou testá-lo.
- Meta: ramificações em pelo menos 97%. Propor o novo limite da CI (o valor atingido menos uma margem pequena) e aplicar depois da aprovação.
- Limites por pasta no vitest.config.js: 100% nos módulos puros que já estão em 100% (por exemplo, js/study/ e js/pdf/format.js), para não regredirem. Os outros seguem o limite geral.
- `npm run check` passa a rodar os testes com cobertura (`test:coverage`), para uma queda abaixo do limite aparecer no computador, e não só na CI. Medir o tempo a mais.
- Pre-commit (Husky): trocar `npm test` pelos testes ligados aos arquivos alterados (`vitest related --run`, chamado pelo lint-staged). A suíte inteira continua no `npm run check` e na CI. Atualizar CONTRIBUTING.md e CLAUDE.md.

## 6. Documentação
- docs/ARQUITETURA.md: dividir em subseções a parte do Caderno, hoje um parágrafo único muito longo, e registrar a estrutura nova (i18n, diálogo, módulos extraídos).
- CLAUDE.md e CONTRIBUTING.md: onde ficam os catálogos e como acrescentar um texto.
- Registrar no PLANO-DE-MELHORIAS.md (Q3) o que foi feito aqui e o que fica para o Prompt 44.

## 7. Aviso da troca de formato do Caderno (Decisão 24)
- O rebrand (Prompt 46, versão 4.0.0) troca o marcador e o campo `sessoes`, e os Cadernos criados até lá deixam de abrir no app (Decisão 5, sem migração). Desde a 3.23.0, qualquer pessoa pode criar um Caderno no site.
- Quando um Caderno está em uso, o lembrete do topo (Prompt 10) ganha uma linha: os Cadernos desta versão não poderão ser reabertos no app a partir da 4.0.0; o PDF e o EPUB continuam legíveis em qualquer leitor. O mesmo aviso no README (seção "Quais arquivos guardar") e no CHANGELOG.
- Textos nos 8 idiomas. Commit separado (`feat:`), com testes com e sem Caderno em uso.

## Validação
`npm run check` a cada commit. Exportar e reabrir PDF, EPUB, progresso e Caderno no navegador. Comparar o tempo dos testes.

## Git
- Branch: `refactor/base-qualidade`.
- Commits pequenos, um tema por commit. Commit final: `refactor: split i18n catalogs, unify dialogs and extract screen logic`.
- Abrir PR contra a main, com a versão nova (o aviso da seção 7 sobe o número do meio). Não fazer push sem autorização.

## Relatório final
Estrutura antes e depois, tempo dos testes antes e depois, cobertura antes e depois, novo limite da CI proposto, o que ficou para o Prompt 44 e limitações.
```
