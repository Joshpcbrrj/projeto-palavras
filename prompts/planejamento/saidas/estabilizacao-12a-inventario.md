# Estabilização 12a — Inventário das obrigações

Parte 12a da [Estabilização 12](../../estabilizacao/abertos/12-funcionalidades.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md). Inventário de cada obrigação vigente no commit de referência `a9d6b60`, antes de reduzir as instruções (13b). A medida das leituras está em [estabilizacao-12a-linha-de-base.md](estabilizacao-12a-linha-de-base.md).

Este documento não muda nenhuma regra. O **destino** é uma proposta para a 12c e a 13a–13b. A **evidência** diz o que hoje mostra que a regra é cumprida. "Revisão" quer dizer que só a leitura humana ou do agente garante. A conferência da preservação depois da redução fica para a 13b e a 14a.

## Legenda

**Gatilhos** (condições de leitura do plano da Decisão 96):

| Código | Condição                   |
| ------ | -------------------------- |
| T      | Toda tarefa                |
| P      | Execução de prompt         |
| PC     | Planejamento e conflitos   |
| CE     | Comportamento ou estrutura |
| AR     | Arquivos, revisão ou áudio |
| UI     | Interface                  |
| CP     | Contribuição e publicação  |

**Destinos propostos:**

| Código | Fonte normativa proposta                                                                                                       |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ |
| N      | Núcleo das instruções sincronizadas (identidade, princípios, proibições, aprovações, comandos essenciais e roteiro de leitura) |
| CT     | Futuro `prompts/CONTRATO.md` (procedimento comum)                                                                              |
| FQ     | README da fila (`prompts/README.md`): ordem, blocos e dependências                                                             |
| RD     | Contrato da rodada (`prompts/estabilizacao/README.md`)                                                                         |
| DEC    | `DECISOES.md`                                                                                                                  |
| FN     | `docs/FUNCIONALIDADES.md` e as páginas de `docs/funcionalidades/` (12b)                                                        |
| FMT    | `docs/FORMATO-*.md`                                                                                                            |
| ARQ    | `docs/ARQUITETURA.md`                                                                                                          |
| DEV    | `CONTRIBUTING.md` e as orientações de `docs/desenvolvimento/` (13)                                                             |
| PR     | `.github/PULL_REQUEST_TEMPLATE.md`                                                                                             |
| PL     | Planos (`PLANO-*.md`)                                                                                                          |

Quando a regra tem duas fontes no destino, a primeira é a normativa e a segunda só aponta para ela.

## 1. Instruções sincronizadas (`CLAUDE.md` = `AGENTS.md`)

As linhas são do `CLAUDE.md` no commit de referência. O `AGENTS.md` é idêntico (conferido por `tests/instructions.test.js`).

| ID   | Fonte e trecho                                                                                             | Alcance                     | Gatilho | Destino     | Evidência de preservação                                                                                              | Pendência                                                     |
| ---- | ---------------------------------------------------------------------------------------------------------- | --------------------------- | ------- | ----------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| I-01 | L5 · editar só a fonte, sincronizar, mesmo commit                                                          | Instruções dos dois agentes | CP      | N, DEV      | `tests/instructions.test.js` (2 testes); `instructions:check` no `npm run check`                                      | 13b testa sincronização manual, proteção e pre-commit         |
| I-02 | L7 · nome atual, rebrand no 32, 4.0.0 = "SkillHNotes 1.0"                                                  | Identidade                  | T       | N, DEC      | Revisão                                                                                                               | —                                                             |
| I-03 | L7 · PWA estático, sem backend, conta ou build; vozes online                                               | Arquitetura e privacidade   | T       | N, ARQ      | `tests/project.test.js` (PWA); revisão                                                                                | —                                                             |
| I-04 | L7 · lista de documentos                                                                                   | Roteiro de leitura          | T       | N           | Revisão                                                                                                               | 13d confere links e órfãos                                    |
| I-05 | L9 · Pages publica a `main` direto                                                                         | Publicação                  | T       | N           | Revisão                                                                                                               | —                                                             |
| I-06 | L13–18 · Educação, Estilo, Liberdade, todas as culturas, sem RTL                                           | Toda proposta, prompt ou PR | T       | N, DEC      | Revisão                                                                                                               | —                                                             |
| I-07 | L20 · na dúvida, mais pessoal e livre; Cadernos de recordação                                              | Escolhas de produto         | T       | N, DEC      | Revisão                                                                                                               | —                                                             |
| I-08 | L24 · `npm run dev`                                                                                        | Ambiente                    | CP      | DEV         | `package.json`                                                                                                        | —                                                             |
| I-09 | L25 · `npm test`                                                                                           | Testes                      | CP      | DEV         | `package.json`                                                                                                        | —                                                             |
| I-10 | L26 · `npm run check` antes de commit ou PR                                                                | Todo commit ou PR           | T       | N, DEV      | `package.json` (`check`); CI                                                                                          | —                                                             |
| I-11 | L27 · `test:patch` sem linhas, `git fetch origin main`, padrões                                            | Linhas novas de `js/`       | CP      | N, DEV      | `tests/patch-coverage.test.js`; check `codecov/patch`                                                                 | —                                                             |
| I-12 | L28 · limites de cobertura (98/97, 100% em `study` e `contracts`)                                          | Cobertura                   | CP      | DEV         | `vitest.config.js`; CI                                                                                                | —                                                             |
| I-13 | L29 · `jsdom` direto fora da VM                                                                            | Testes com jsdom            | CP      | DEV         | `tests/vitest-config.test.js`                                                                                         | —                                                             |
| I-14 | L30 · CI do PR (Node 22 e 24, Codecov, CodeQL, dependências, actionlint)                                   | CI                          | CP      | DEV         | `.github/workflows/ci.yml` e `codeql.yml`                                                                             | —                                                             |
| I-15 | L31 · `test:e2e` em três navegadores, computador e celular, axe                                            | Ponta a ponta               | UI      | DEV         | `playwright.config.js`; `e2e/support.js`                                                                              | —                                                             |
| I-16 | L32 · falha só na CI = corrida; não aumentar prazo nem tentativas; WebKit ×5                               | Ponta a ponta               | UI      | N, DEV      | Revisão; CONTRIBUTING                                                                                                 | Proibição sem verificação automática                          |
| I-17 | L33 · `npm run epubcheck` com versão e hash fixos                                                          | EPUB                        | AR      | DEV         | `scripts/epubcheck.js`; job EPUBCheck                                                                                 | —                                                             |
| I-18 | L34 · jobs "Ponta a ponta" e "EPUBCheck" na CI                                                             | CI                          | CP      | DEV         | `ci.yml`                                                                                                              | —                                                             |
| I-19 | L35 · `format` e `lint:fix`                                                                                | Ambiente                    | CP      | DEV         | `package.json`                                                                                                        | —                                                             |
| I-20 | L36 · Node 22+, Husky e `lint-staged`                                                                      | Ambiente                    | CP      | DEV         | `package.json` (`lint-staged`); `.husky/`                                                                             | —                                                             |
| I-21 | L40 · ES modules com `.js`                                                                                 | Código                      | CE      | DEV         | Revisão                                                                                                               | —                                                             |
| I-22 | L41 · identificadores em inglês; exceções em português; `nomes.md`                                         | Código e formatos           | CE      | DEV         | Revisão                                                                                                               | —                                                             |
| I-23 | L42 · HTML só com a tag `html`; nunca concatenar conteúdo do usuário                                       | Segurança                   | CE      | N, DEV      | `tests/dom.test.js`; revisão                                                                                          | Proibição sem verificação automática geral                    |
| I-24 | L43 · lógica fora de `js/screens/`                                                                         | Arquitetura                 | CE      | ARQ         | `tests/manage-boundaries.test.js` (parcial)                                                                           | —                                                             |
| I-25 | L44 · tokens de `css/settings/tokens.css`                                                                  | Estilo                      | UI      | DEV         | `tests/stylesheets.test.js` (tokens primeiro)                                                                         | Uso dos tokens nas regras só por revisão                      |
| I-26 | L45 · CSS por camada, `<link>` em ordem, sem `@import`                                                     | Estilo                      | UI      | ARQ         | `tests/stylesheets.test.js`                                                                                           | —                                                             |
| I-27 | L46 · CDN com versão fixa, par nas devDependencies e SRI                                                   | Bibliotecas                 | CE      | DEV         | `tests/project.test.js` ("bibliotecas da CDN")                                                                        | —                                                             |
| I-28 | L50 · fluxo novo de tela → ponta a ponta; exceções de acessibilidade registradas                           | Telas                       | UI      | N, DEV      | `e2e/support.js` (`ACCESSIBILITY_EXCEPTIONS`); revisão                                                                | —                                                             |
| I-29 | L51 · arquivo novo de `js/` ou `css/` → `APP_FILES`                                                        | Service worker              | CE      | N, DEV      | `tests/project.test.js` (service worker guarda todos os arquivos)                                                     | —                                                             |
| I-30 | L52 · versão nos quatro arquivos e CHANGELOG; documentação → "Não lançado" (62)                            | Publicação                  | CP      | N, DEV      | `tests/project.test.js` (versão igual em package, config e sw)                                                        | Sem conferência do `package-lock.json` nem do CHANGELOG (13e) |
| I-31 | L53 · CSP do `index.html`                                                                                  | Segurança                   | CE      | DEV         | `tests/project.test.js` (CSP)                                                                                         | —                                                             |
| I-32 | L54 · "Lição" → "Conteúdo", "Texto", Nota; leitura dos rótulos antigos até o 33                            | Interface e formatos        | AR      | FMT, DEC    | `tests/notebook-recovery-labels.test.js`; revisão                                                                     | 2b define a Nota                                              |
| I-33 | L55 · camadas do texto: forma latina em cima, tradução embaixo                                             | Texto, PDF e EPUB           | AR      | FN, FMT     | `tests/pdf-idiomas.test.js` (parcial); revisão                                                                        | Escolha da tradução no Prompt 7                               |
| I-34 | L56 · `REVIEW_STEPS`; modo de revisão (53, depois 79); só lições marcadas                                  | Revisão                     | AR      | FMT, FN     | `tests/lesson-review*.test.js`; `tests/review-mode*.test.js`                                                          | —                                                             |
| I-35 | L57 · formatos: marcador novo, sem migração; não estender `legacy.js`; v1 só campos opcionais; exceções 81 | Formatos                    | AR      | N, FMT, DEC | `tests/legacy.test.js`; `tests/package-contract.test.js`                                                              | Proibição de estender `legacy.js` sem verificação             |
| I-36 | L58 · `newNotebookVersion` uma vez por download                                                            | Caderno                     | AR      | FMT         | `tests/lesson-review.test.js` (`newNotebookVersion`)                                                                  | —                                                             |
| I-37 | L59 · "Entendi"/"Revisar", "Lembrei"/"Preciso rever"; sem "fácil"                                          | Revisão                     | AR      | FN          | `tests/lesson-review-flow.test.js`                                                                                    | —                                                             |
| I-38 | L60 · PDF e EPUB no mesmo PR                                                                               | Arquivos                    | AR      | N, FMT      | Revisão; testes de paridade por área                                                                                  | Sem verificação geral                                         |
| I-39 | L61 · textos novos nos 8 idiomas, chave em português                                                       | Interface                   | UI      | N, DEV      | `tests/i18n-screens.test.js`; `tests/i18n.test.js`                                                                    | —                                                             |
| I-40 | L62 · diálogos só por `openDialog`                                                                         | Interface                   | UI      | DEV         | `tests/dialog.test.js` (nenhum outro `<dialog>`)                                                                      | —                                                             |
| I-41 | L63 · tela inicial (74, 80, 81); demo aprovada; nenhum caminho se perde; editores em rota própria          | Tela inicial                | UI      | FN, DEC     | `tests/screens.test.js` (Menu); `e2e/home.spec.js`; revisão                                                           | Demo aprovada só por revisão                                  |
| I-42 | L64 · sem telemetria; conteúdo e progresso só em arquivos                                                  | Privacidade                 | T       | N           | `tests/content-editor-standalone-screen.test.js` e `tests/content-edit-screen.test.js` (armazenamento vazio); revisão | Sem verificação geral de telemetria                           |
| I-43 | L65 · sem promessa de uso sem rede até o 40; nada guardado além do cache                                   | Instalação                  | T       | N, DEC      | `e2e/service-worker.spec.js`; revisão                                                                                 | —                                                             |
| I-44 | L66 · ARQUITETURA e formato atualizados; trilíngue na etapa técnica                                        | Documentação                | CE      | N, DEV      | Revisão                                                                                                               | 13d                                                           |
| I-45 | L70 · quadro único de decisões                                                                             | Prompts e partes            | P       | CT          | Revisão                                                                                                               | Texto idêntico ao do contrato (C-05)                          |
| I-46 | L72 · encerramento com o comando; com PR, só depois do merge                                               | Fim de prompt               | P       | CT, N       | Revisão                                                                                                               | Repetido em C-15 e R-05                                       |
| I-47 | L74 · conferência após o merge                                                                             | Pós-merge                   | P       | CT          | Revisão                                                                                                               | Repetido em R-04                                              |
| I-48 | L76 · branch a partir da `main`; nunca commit direto                                                       | Git                         | CP      | N           | Revisão                                                                                                               | —                                                             |
| I-49 | L77 · commits, PRs em inglês; `type: description`                                                          | Git                         | CP      | N, DEV      | Revisão                                                                                                               | —                                                             |
| I-50 | L78 · modelo do PR em inglês, título com Prompt e versão, "Local evidence"                                 | PR                          | CP      | DEV, PR     | `.github/PULL_REQUEST_TEMPLATE.md`                                                                                    | —                                                             |
| I-51 | L79 · sem push sem autorização                                                                             | Git                         | T       | N           | Revisão                                                                                                               | —                                                             |
| I-52 | L80 · pronto = check, testes novos e regressão                                                             | Toda tarefa                 | T       | N           | Revisão; CI                                                                                                           | —                                                             |
| I-53 | L84 · rodada até 14 antes do 3/2b; comparação por linhas após 10 e ciclo; nunca avançar sozinho            | Fila                        | P       | FQ, RD      | Revisão                                                                                                               | 13d confere dependências                                      |
| I-54 | L85 · arquitetura de destino; domínio sem DOM; estado válido; i18n sob demanda                             | Arquitetura                 | CE      | ARQ         | `tests/manage-boundaries.test.js`; `tests/i18n-on-demand.test.js`                                                     | —                                                             |
| I-55 | L86 · voz: qualidade, autorização, alternativa local, sem áudio, cancelar, sem persistir                   | Áudio                       | AR      | N, FN, DEC  | `tests/voice-consent.test.js`; `e2e/voices.spec.js`                                                                   | —                                                             |
| I-56 | L87 · Cartographer antes e depois; mapas fora; sem publicar nem delegar                                    | Estrutura                   | CE      | N, DEV      | Revisão                                                                                                               | Proibição sem verificação automática                          |
| I-57 | L88 · mudança de comportamento atualiza o Markdown; justificar no PR                                       | Documentação                | CE      | N, DEV, PR  | Revisão                                                                                                               | Sinalização automática na 13d                                 |
| I-58 | L89 · Notion autorizado nos merges da rodada; reler; Git é a fonte                                         | Notion                      | P       | RD          | Revisão                                                                                                               | —                                                             |
| I-59 | L93 · fonte única no repositório; `abertos/`, "Feito" e mover no PR                                        | Prompts                     | P       | CT, FQ      | Revisão                                                                                                               | 13d confere links e pastas                                    |
| I-60 | L94 · `prompts/decisoes/`; renumerar só em momento combinado; "(feito)"                                    | Fila                        | PC      | FQ, DEC     | Revisão                                                                                                               | 13d distingue IDs por fila                                    |
| I-61 | L95 · rodada de planejamento; ciclo 05; `contexto/` são propostas                                          | Planejamento                | PC      | FQ, PL      | Revisão                                                                                                               | —                                                             |
| I-62 | L96 · ordem da fila em blocos (49, 79, 81)                                                                 | Fila                        | P       | FQ          | Revisão                                                                                                               | 13d                                                           |
| I-63 | L97 · 32 e 33 contra `release/4.0.0`                                                                       | Lançamento                  | P       | N, FQ       | Revisão                                                                                                               | Conferência automática (D01) na 13d                           |
| I-64 | L98 · só navegador; sem app de computador ou celular                                                       | Escopo                      | T       | N           | Revisão                                                                                                               | —                                                             |
| I-65 | L99 · nada do PLANO-EXTENSOES antes do 41 mesclado                                                         | Escopo                      | P       | FQ, PL      | Revisão                                                                                                               | —                                                             |
| I-66 | L100 · nada do PLANO-APRENDIZAGEM antes do 49, salvo o 31; conversão v1 na 4.0.0                           | Escopo e formatos           | P       | FQ, PL, FMT | Revisão                                                                                                               | —                                                             |
| I-67 | L101 · `[x]` só com prova                                                                                  | Planos                      | P       | CT          | Revisão                                                                                                               | —                                                             |
| I-68 | L102 · não avançar fase sem pré-condições                                                                  | Planos                      | P       | CT          | Revisão                                                                                                               | —                                                             |
| I-69 | L103 · plano curto e aprovação antes de editar                                                             | Toda tarefa                 | T       | N           | Revisão                                                                                                               | —                                                             |

## 2. Contrato da fila (`prompts/README.md`)

| ID   | Fonte e trecho                                                                               | Alcance                | Gatilho | Destino | Evidência                    | Pendência                     |
| ---- | -------------------------------------------------------------------------------------------- | ---------------------- | ------- | ------- | ---------------------------- | ----------------------------- |
| C-01 | L3 · fonte única; `abertos/` e `feitos/`; "(feito)"                                          | Prompts                | P       | FQ      | Revisão                      | 13d                           |
| C-02 | L9–14 · passo a passo do dono                                                                | Execução               | P       | FQ      | Revisão                      | —                             |
| C-03 | L18 · `prompts/CONTRATO.md` previsto para a 13                                               | Contrato               | P       | CT      | Revisão                      | 13a                           |
| C-04 | L20 · critérios da matriz (94); seções; faixas de palavras                                   | Escrita de prompts     | PC      | CT      | Revisão                      | Contagem automática na 13d    |
| C-05 | L22–28 · quadro único; vale o mais restritivo; parar se divergir do código ou de uma decisão | Prompts e partes       | P       | CT      | Revisão                      | Mesmo texto que I-45          |
| C-06 | Item 1 · ler antes; DECISOES em duas fases (78)                                              | Execução               | P       | CT, N   | Revisão                      | Roteiro no núcleo             |
| C-07 | Item 2 · pré-condições: anterior "Feito" e mesclado, check passa                             | Execução               | P       | CT      | Revisão                      | —                             |
| C-08 | Item 3 · nomes atuais; ajustes no topo reescritos antes                                      | Execução               | P       | CT      | Revisão                      | —                             |
| C-09 | Item 4 · plano e paradas obrigatórias                                                        | Execução               | P       | CT      | Revisão                      | Igual a I-69                  |
| C-10 | Item 5 · escopo; rodadas fechadas (42, 50; exceção 31); melhorias no relatório               | Execução               | P       | CT      | Revisão                      | —                             |
| C-11 | Item 6 · resumo das regras de todo PR                                                        | PR                     | P       | CT, N   | Revisão                      | Duplica I-28 a I-44           |
| C-12 | Item 7 · dois lados de cada condição; cobertura não cai; defeito antigo → `fix/` próprio     | Testes                 | P       | CT      | CI de cobertura              | —                             |
| C-13 | Item 8 · pronto quando: check, plano, "Feito", mover, PR                                     | Execução               | P       | CT      | Revisão                      | 13d confere pastas            |
| C-14 | Item 9 · relatório final                                                                     | Execução               | P       | CT      | Revisão                      | —                             |
| C-15 | Item 10 · continuidade e comando depois do merge                                             | Execução               | P       | CT      | Revisão                      | Igual a I-46                  |
| E-01 | Padrão E, item 1 · pré-condições, demo, divisão em partes                                    | Etapas E               | P       | CT      | Revisão                      | —                             |
| E-02 | Padrão E, item 2 · PR anterior, diário, regra 68(d), TDD, sem auditoria ampla                | Etapas E               | P       | CT, ARQ | Revisão                      | —                             |
| E-03 | Padrão E, item 3 · tokens, sem só cor, teclado, foco, `openDialog`                           | Interface              | UI      | DEV     | Testes de tela e axe         | —                             |
| E-04 | Padrão E, item 4 · 8 idiomas; tirar textos sem uso dos catálogos                             | Interface              | UI      | DEV     | `tests/i18n-screens.test.js` | Textos sem uso só por revisão |
| E-05 | Padrão E, item 5 · ponta a ponta com axe por fluxo mudado                                    | Testes                 | UI      | DEV     | `e2e/`                       | —                             |
| E-06 | Padrão E, item 6 · parar: campo novo de formato, dado no navegador                           | Formatos e privacidade | AR      | CT, N   | Revisão                      | —                             |
| E-07 | Padrão E, item 7 · validação; WebKit ×5 um arquivo por vez; epubcheck; claro, escuro, 320 px | Validação              | UI      | DEV     | Revisão                      | Igual a I-16                  |
| E-08 | Padrão E, item 8 · branch, versão, "Não lançado", PR                                         | Git                    | CP      | CT      | Revisão                      | Igual a I-30                  |
| E-09 | Padrão E, item 9 · relatório com capturas e números                                          | Execução               | P       | CT      | Revisão                      | —                             |
| E-10 | Padrão E, item 10 · ciclo 05 depois da última parte                                          | Fila                   | P       | CT, FQ  | Revisão                      | —                             |
| Q-01 | L58 · Estabilização antes da 2b; 74 números ativos (86)                                      | Fila                   | P       | FQ      | Revisão                      | 13c associa os 74 IDs         |
| Q-02 | Notas dos blocos · 51 pode subir; reorganização do Bloco C no ciclo                          | Fila                   | PC      | FQ      | Revisão                      | —                             |
| Q-03 | Bloco B · comparação por linhas depois do 10 e do ciclo dele                                 | Fila                   | P       | FQ      | Revisão                      | Igual a I-53                  |

## 3. Contrato da rodada e plano da Decisão 96

| ID   | Fonte e trecho                                                                                              | Alcance           | Gatilho | Destino | Evidência                                           | Pendência                |
| ---- | ----------------------------------------------------------------------------------------------------------- | ----------------- | ------- | ------- | --------------------------------------------------- | ------------------------ |
| R-01 | Rodada, item 1 · só o arquivo pedido; linear; merge, CI e check; quadro e plano                             | Estabilização     | P       | RD      | Revisão                                             | —                        |
| R-02 | Rodada, item 2 · fluxo, alternativas, falhas; não persistir; exemplos sintéticos; demo, 8 idiomas, paridade | Estabilização     | P       | RD, CT  | Revisão                                             | —                        |
| R-03 | Rodada, item 3 · reproduzir antes; promessas lentas ou invertidas; sem mais tentativas                      | Correções         | P       | RD, CT  | Revisão                                             | —                        |
| R-04 | Rodada, item 4 · um PR por vez; partes; push autorizado; pós-merge; Notion; sem mapas                       | Estabilização     | P       | RD      | Revisão                                             | Pós-merge igual a I-47   |
| R-05 | Rodada, item 5 · comando só depois das conferências; 14 → 3/2b → ciclo 05 → 4                               | Fila              | P       | RD, FQ  | Revisão                                             | —                        |
| R-06 | Rodada, L27 · sufixos não criam etapas na fila principal                                                    | Fila              | P       | RD      | Revisão                                             | 13d                      |
| P-01 | Plano, L3 · cada parte com quadro, plano aprovado, evidência e merge                                        | Partes 12–14      | P       | RD      | Revisão                                             | —                        |
| P-02 | Plano, "Destino das leituras" · roteiro por condição                                                        | Leitura           | T       | N       | Revisão                                             | 12c simula a localização |
| P-03 | Plano, L24 · combinar condições; gatilhos no núcleo; Markdown basta                                         | Leitura           | T       | N       | Revisão                                             | 12c                      |
| P-04 | Plano, "Histórico recuperável" · `git show`, aprovação para excluir                                         | Arquivo histórico | PC      | RD, CT  | Revisão                                             | 12d e 13f                |
| P-05 | Plano, "Ferramentas" · sem commit, tag, push ou publicação automáticos                                      | Automação         | CP      | N, DEV  | Revisão                                             | 13e                      |
| P-06 | Plano, "Ferramentas" · consulta local sem rede, sem envio, sem duplicar regras                              | Automação         | CP      | DEV     | Revisão                                             | 13e                      |
| P-07 | Plano, "Protocolo comparativo" · cenários, medidas e metas                                                  | Medida            | PC      | RD      | [Linha de base](estabilizacao-12a-linha-de-base.md) | Sessões reais pendentes  |
| P-08 | Plano, L75 · não enfraquecer controles para atingir metas                                                   | Medida            | PC      | RD, N   | Revisão                                             | —                        |

## 4. Contribuição e modelo de PR

| ID   | Fonte e trecho                                                        | Alcance      | Gatilho | Destino | Evidência                     | Pendência                                                                                                               |
| ---- | --------------------------------------------------------------------- | ------------ | ------- | ------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| K-01 | CONTRIBUTING, "Cartographer e revisões estruturais"                   | Estrutura    | CE      | DEV     | Revisão                       | Fonte normativa de I-56                                                                                                 |
| K-02 | CONTRIBUTING, mesmo trecho · página individual ao mudar comportamento | Documentação | CE      | DEV     | Revisão                       | Fonte normativa de I-57                                                                                                 |
| K-03 | CONTRIBUTING, "Testes que usam o jsdom direto"                        | Testes       | CP      | DEV     | `tests/vitest-config.test.js` | Fonte normativa de I-13                                                                                                 |
| K-04 | CONTRIBUTING, "Quando o Ponta a ponta falha só na CI"                 | Testes       | UI      | DEV     | Revisão                       | Fonte normativa de I-16                                                                                                 |
| M-01 | Modelo do PR · check, testes, temas e celular, `APP_FILES`, CHANGELOG | PR           | CP      | PR      | O próprio modelo              | Faltam 8 idiomas, axe e ponta a ponta, WebKit ×5, epubcheck, versão nos quatro arquivos e página da funcionalidade (13) |

## 5. Decisões

As decisões entram pelo índice "Decisões em vigor, por tema" (`DECISOES.md`, linhas 11–31), que continua sendo a porta de entrada (Decisão 78). Cada tema aponta a regra operacional no inventário acima. Uma decisão só tem linha própria quando impõe obrigação a um PR.

| Tema do índice                                        | Regras operacionais                   | Destino      |
| ----------------------------------------------------- | ------------------------------------- | ------------ |
| Estabilização e continuidade (86–96)                  | I-53 a I-58, R-01 a R-06, P-01 a P-08 | DEC, RD      |
| Fluxo por conteúdo, editores e numeração (80–85)      | I-32, I-41, I-60                      | DEC, FN, FQ  |
| Fila, revisão por lição, Destaque, formatos (79)      | I-34, I-62                            | DEC, FQ      |
| Filosofia (50, 41, 37, 63)                            | I-06, I-07                            | DEC, N       |
| Nome e lançamento (52, 47, 34e, 25)                   | I-02, I-63                            | DEC, N       |
| Fonte dos prompts, decisões e Notion (49b, 48, 34a)   | I-59, I-61                            | DEC, CT      |
| Ordem da fila e processo (81j–m, 78, 49, 62, 16, 31)  | I-30, I-45, I-62, C-04, D-16          | DEC, CT, FQ  |
| Formatos e compatibilidade (81a, c; 51; 33; 13; 5; 6) | I-35, I-66, D-06                      | DEC, FMT     |
| Caderno: arquivos, download e vários (70, 58, 44, …)  | I-36, D-70                            | DEC, FN, FMT |
| Revisão e estudo (81g, 75, 53, 23, 29, 9, 2)          | I-34, I-37                            | DEC, FN      |
| Tipos de Caderno e de lição (85i … 55)                | Páginas da 12b                        | DEC, FN      |
| Tela inicial, manual, arquivos e subtelas (85f … 8)   | I-41                                  | DEC, FN      |
| Nomes da interface (81c, 80a, 77, 10)                 | I-32, D-77                            | DEC, FN      |
| Notas e editor (81d, e; 66; 65; 57)                   | Páginas da 12b                        | DEC, FN      |
| Materiais com origem (38, 42, 43)                     | Páginas da 12b                        | DEC, FN      |
| Idiomas e escritas (81h, 64, 59, 41, …)               | I-06, I-33                            | DEC, FN      |
| Instalação, sem rede e avisos (54, 61a, 32, 28)       | I-43, I-64                            | DEC, N       |
| Extensões e aprendizagem (32, 33, 39, 45)             | I-65, I-66, D-33                      | DEC, PL      |
| Qualidade e CI (68, 67, 30, 34d, 61c)                 | I-12 a I-14, I-24, I-26               | DEC, DEV     |

Decisões com obrigação de PR que não estão inteiras nas instruções:

| ID   | Decisão e trecho                                                                  | Gatilho | Destino | Evidência                      | Pendência                     |
| ---- | --------------------------------------------------------------------------------- | ------- | ------- | ------------------------------ | ----------------------------- |
| D-06 | 6 · arquivo antigo do app não cai calado no texto livre; avisar                   | AR      | FN, FMT | `tests/legacy.test.js`         | Página "Abrir arquivo" na 12b |
| D-16 | 16 · um prompt é uma entrega que se testa sozinha; separar lógica, arquivo e tela | PC      | CT      | Revisão                        | —                             |
| D-33 | 33 (A2) · nada de persistência no navegador (IndexedDB ou biblioteca local)       | T       | N, DEC  | Igual a I-42 e I-43            | Juntar a I-42 no núcleo       |
| D-70 | 70 · arquivo baixado com o nome do arquivo aberto; "Renomear"                     | AR      | FN, FMT | `tests/notebook-name*.test.js` | Página na 12b                 |
| D-77 | 77 · "Marcador" é o nome do progresso salvo                                       | UI      | FN      | Revisão                        | Glossário da 12b              |

## 6. Regras transversais dos prompts

As regras específicas continuam no próprio prompt (destino: o arquivo do prompt). Entram aqui só as que valem para vários prompts:

| ID   | Fonte                                                 | Regra                                                                              | Destino | Pendência              |
| ---- | ----------------------------------------------------- | ---------------------------------------------------------------------------------- | ------- | ---------------------- |
| T-01 | Blocos "Ajuste…" no topo dos prompts dos Blocos C a G | Reescrever no ciclo 05 ou no plano do próprio prompt, com aprovação (igual a C-08) | CT      | 13c                    |
| T-02 | `estabilizacao/abertos/comparacao-por-linhas.md`      | Obrigatório depois do 10 e do ciclo dele, antes do 11; fora do aceite da 14        | FQ      | Igual a I-53 e Q-03    |
| T-03 | Prompts 32 e 33                                       | PR contra `release/4.0.0` (igual a I-63)                                           | FQ      | 13d                    |
| T-04 | Prompts 34 e 35                                       | Documentação trilíngue preserva a estrutura do índice e das páginas (Decisão 93)   | FQ, FN  | 12b prepara a migração |

## Conferência nos dois sentidos

**Da fonte para o destino.** Cada linha com conteúdo normativo do `CLAUDE.md` (L5 a L103) foi percorrida. As linhas sem regra são títulos e linhas vazias. Todas as 69 regras têm gatilho, destino e evidência ou "Revisão". O contrato da fila (itens 1 a 10, padrão E de 1 a 10 e as notas da "Ordem"), o contrato da rodada (itens 1 a 5 e L27), o plano da Decisão 96, o CONTRIBUTING, o modelo do PR, os 19 temas do índice de decisões e as quatro regras transversais dos prompts também têm destino. **Nenhuma regra ficou sem destino.**

**Do destino para a fonte:**

| Destino | Regras que recebe                                                                                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| N       | I-01 a I-07, I-10, I-11, I-16, I-23, I-28 a I-30, I-35, I-38, I-39, I-42 a I-44, I-46, I-48, I-49, I-51, I-52, I-55 a I-57, I-63, I-64, I-69; C-06, C-11; E-06; P-02, P-03, P-05, P-08; D-33 |
| CT      | I-45 a I-47, I-59, I-67, I-68; C-03 a C-15; E-01, E-02, E-06, E-08 a E-10; R-02, R-03; P-04; D-16; T-01                                                                                      |
| FQ      | I-53, I-59 a I-63, I-65, I-66; C-01, C-02; E-10; Q-01 a Q-03; R-05; T-02 a T-04                                                                                                              |
| RD      | I-53, I-58; R-01 a R-06; P-01, P-04, P-07, P-08                                                                                                                                              |
| DEC     | I-02, I-06, I-07, I-32, I-35, I-41, I-43, I-55, I-60; D-33; os 19 temas                                                                                                                      |
| FN      | I-33, I-34, I-37, I-41, I-55; D-06, D-70, D-77; T-04                                                                                                                                         |
| FMT     | I-32 a I-36, I-38, I-66; D-06, D-70                                                                                                                                                          |
| ARQ     | I-03, I-24, I-26, I-54; E-02                                                                                                                                                                 |
| DEV     | I-01, I-08 a I-23, I-25, I-27 a I-31, I-39, I-40, I-44, I-49, I-50, I-56, I-57; E-03 a E-05, E-07; K-01 a K-04; P-05, P-06                                                                   |
| PR      | I-50, I-57; M-01                                                                                                                                                                             |
| PL      | I-61, I-65, I-66                                                                                                                                                                             |

Todo ID dos inventários aparece em pelo menos um destino, e todo destino tem uma fonte. O núcleo (N) recebe 39 entradas: a redução da 13b depende de cada uma virar um gatilho curto que aponta para a fonte normativa.

## Duplicações e divergências para a 13a

Classificadas como pede a 13a. Nada foi corrigido nesta parte.

| Caso                                                                                              | Classificação provisória | Encaminhamento                                         |
| ------------------------------------------------------------------------------------------------- | ------------------------ | ------------------------------------------------------ |
| Quadro de decisões com o mesmo texto em I-45 e C-05                                               | Duplicação idêntica      | Uma fonte (CT); o núcleo só aponta                     |
| Encerramento e comando em I-46, C-15 e R-05                                                       | Duplicação compatível    | CT, com a sequência da rodada no RD                    |
| Pós-merge em I-47 e R-04                                                                          | Duplicação compatível    | CT                                                     |
| Regras de todo PR em I-28 a I-44 e no item 6 do contrato (C-11)                                   | Duplicação resumida      | Uma fonte; o contrato aponta                           |
| WebKit ×5 em I-16, E-07 e K-04                                                                    | Duplicação compatível    | DEV (K-04); o núcleo guarda só a proibição             |
| Cartographer em I-56 e K-01; página da funcionalidade em I-57 e K-02                              | Duplicação compatível    | DEV; o núcleo guarda o gatilho                         |
| Decisões 5, 6 e 13 citam os Prompts 46 e 47 para o rebrand e o fim dos formatos antigos           | Registro histórico       | Contextualizar, sem substituição global (32 e 33 hoje) |
| Conferência da versão (I-30) sem `package-lock.json` e CHANGELOG                                  | Lacuna de verificação    | 13e                                                    |
| Modelo do PR (M-01) sem várias verificações exigidas                                              | Lacuna                   | 13                                                     |
| Proibições sem verificação automática (I-16, I-23 geral, I-35 `legacy.js`, I-42 telemetria, I-56) | Lacuna de verificação    | Avaliar na 13d, com caso válido e inválido             |
