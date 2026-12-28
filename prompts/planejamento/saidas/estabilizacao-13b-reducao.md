# Estabilização 13b — Redução e sincronização das instruções

Parte 13b da [Estabilização 13](https://github.com/Joshpcbrrj/projeto-palavras/blob/a81107186308226aa0e520815dce1e9ac0a28ea3/prompts/estabilizacao/feitos/13-consistencia.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md). Reduz o núcleo (`CLAUDE.md` = `AGENTS.md`) a gatilhos curtos que apontam para as fontes normativas da [12c](estabilizacao-12c-fontes-e-leituras.md) e prova, regra por regra do [inventário da 12a](estabilizacao-12a-inventario.md), que nenhuma obrigação perdeu o gatilho.

## Referência

| Item             | Valor                                                                                                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base             | `main` em `e7e4969` (merge do PR #138; PR com 13 checks verdes e branch em dia; `npm run check` local passou)                                                                                                                                |
| Data             | 20/12/2026                                                                                                                                                                                                                                   |
| Escolhas do dono | Encerramento e conferência após o merge com texto completo no [`prompts/CONTRATO.md`](../../CONTRATO.md#encerramento-e-conferência-após-o-merge) e gatilho no núcleo (Q3); plano aprovado com as recomendações das outras questões do quadro |
| `AGENTS.md`      | Idêntico ao `CLAUDE.md` na base (`cmp`): nenhuma edição própria a incorporar                                                                                                                                                                 |

## 1. Medida

Bytes em UTF-8, contados com `wc -c`. A meta da Decisão 96 é reduzir em pelo menos 50% as instruções globais de cada arquivo.

| Arquivo     |  Antes | Depois | Redução |
| ----------- | -----: | -----: | ------: |
| `CLAUDE.md` | 24.225 | 11.829 |   51,2% |
| `AGENTS.md` | 24.225 | 11.829 |   51,2% |

O texto que saiu não sumiu: foi para a fonte normativa (seção 3) ou já estava lá. As medidas do contexto inicial e do contexto documental total, com sessões reais dos dois agentes, ficam para a 14b. Esta tabela não é uma estimativa de tokens.

## 2. Forma do núcleo

| Seção                                | Conteúdo                                                                                                   |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Abertura                             | O que é o núcleo, a precedência da fonte normativa e a sincronização                                       |
| Identidade e princípios              | Nome e rebrand, PWA local, só navegador, publicação pela `main`, filosofia                                 |
| Proibições e aprovações              | Plano antes de editar, `main`, push, privacidade, sem rede, voz, HTML, formatos, CI, Cartographer, metas   |
| Comandos essenciais                  | Os comandos, com link para "Testes" e "Fluxo de trabalho" do CONTRIBUTING                                  |
| Roteiro de leitura                   | As seis condições da 12c, com links (não mais caminhos entre crases)                                       |
| Regras que todo PR precisa respeitar | Uma linha por gatilho, com a fonte; a âncora continua a mesma, porque o item 6 do contrato aponta para ela |
| Fluxo de trabalho                    | Branch, commit, PR, "pronto quando", gatilho do encerramento e do pós-merge                                |
| Plano de trabalho                    | Fonte dos prompts, ordem da fila, release 32/33, rodadas futuras                                           |

## 3. Preservação, regra por regra

"Gatilho" é a seção do novo núcleo que dispara a leitura. "Fonte" é onde a regra completa está. Seções do núcleo: **Ab** abertura, **IP** identidade e princípios, **PA** proibições e aprovações, **CE** comandos essenciais, **RL** roteiro de leitura, **PR** regras de todo PR, **FT** fluxo de trabalho, **PT** plano de trabalho.

| ID          | Regra                                                         | Gatilho       | Fonte normativa                                                          |
| ----------- | ------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------ |
| I-01        | Sincronização das instruções                                  | Ab            | Núcleo; `tests/instructions.test.js`                                     |
| I-02        | Nome, rebrand no 32, "SkillHNotes 1.0"                        | IP            | Núcleo; DECISOES 52                                                      |
| I-03        | PWA estático, local, vozes online                             | IP            | Núcleo; ARQUITETURA                                                      |
| I-04        | Lista de documentos                                           | RL, PT        | Roteiro com links (README, PLANO-DE-MELHORIAS, planos, formatos)         |
| I-05        | Pages publica a `main`                                        | IP            | Núcleo                                                                   |
| I-06, I-07  | Filosofia, sem RTL, mais pessoal e livre, recordação          | IP            | Núcleo; DECISOES 37, 41, 50, 53; FILOSOFIA-DO-APP                        |
| I-08, I-09  | `dev`, `test`                                                 | CE            | CONTRIBUTING, "Ambiente" e "Testes"                                      |
| I-10        | `check` antes de commit ou PR                                 | CE, FT        | CONTRIBUTING, "Testes"                                                   |
| I-11        | `test:patch` sem linhas, `git fetch origin main`              | CE            | CONTRIBUTING, "Testes" (com os padrões que escapam)                      |
| I-12, I-13  | Limites de cobertura; jsdom fora da VM                        | CE            | CONTRIBUTING, "Testes" e "Testes que usam o jsdom direto"                |
| I-14, I-18  | Checks da CI                                                  | CE            | CONTRIBUTING, "Fluxo de trabalho"                                        |
| I-15, I-17  | `test:e2e`, `epubcheck`                                       | CE, PR        | CONTRIBUTING, "Testes de ponta a ponta" e "EPUBCheck"                    |
| I-16        | Falha só na CI; sem prazo nem tentativas; WebKit ×5           | PA, PR        | CONTRIBUTING, "Quando o Ponta a ponta falha só na CI"                    |
| I-19, I-20  | `format`, `lint:fix`; Node 22+, pre-commit                    | CE            | CONTRIBUTING, "Ambiente" e "Testes"                                      |
| I-21, I-22  | ES modules; nomes em inglês, `nomes.md`                       | PR (abertura) | CONTRIBUTING, "Convenções do código"                                     |
| I-23        | HTML só com `html`                                            | PA            | CONTRIBUTING, "Convenções do código"                                     |
| I-24, I-54  | Lógica fora de `js/screens/`; arquitetura de destino          | PR            | ARQUITETURA                                                              |
| I-25 a I-27 | Tokens; CSS por camada; CDN                                   | PR (abertura) | CONTRIBUTING, "Convenções do código"; ARQUITETURA, "Estilos"             |
| I-28        | Fluxo novo de tela → ponta a ponta; exceções                  | PR            | CONTRIBUTING, "Testes de ponta a ponta"                                  |
| I-29        | `APP_FILES`                                                   | PR            | CONTRIBUTING, "Convenções do código"                                     |
| I-30        | Versão (62) e CHANGELOG                                       | PR            | CONTRIBUTING, "Nova versão" e "Changelog"                                |
| I-31        | CSP                                                           | PR            | CONTRIBUTING, "Convenções do código"; ARQUITETURA                        |
| I-32        | "Conteúdo", "Texto"; nada de "lição" em texto novo            | PR            | CONTRIBUTING, "Convenções" (linha nova); `FORMATO-*`; DECISOES 80 e 81   |
| I-33        | Camadas do texto e botões por camada                          | PR            | Página `study-languages`; DECISOES 41, 42, 81h                           |
| I-34        | `REVIEW_STEPS`; modo de revisão; só os marcados               | PR            | Página `review-mode`; FORMATO-CADERNO                                    |
| I-35        | Formatos: marcador, `legacy.js`, v1 opcional, 81, 97          | PA, RL        | `FORMATO-*`; DECISOES 81 e 97                                            |
| I-36        | `newNotebookVersion`                                          | PR            | FORMATO-CADERNO; páginas `notebook-save` e `notebook-edit`               |
| I-37        | Termos da revisão                                             | PR            | Página `notebook-review`                                                 |
| I-38        | PDF e EPUB juntos                                             | PR            | Núcleo; `FORMATO-PDF` e `FORMATO-EPUB`                                   |
| I-39        | 8 idiomas                                                     | PR            | CONTRIBUTING, "Convenções do código"                                     |
| I-40        | `openDialog`                                                  | PR            | CONTRIBUTING, "Convenções do código"                                     |
| I-41        | Tela inicial, demo aprovada, caminhos, rota própria           | PR, RL        | Página `home-screen`; DECISOES 74, 80, 81                                |
| I-42, D-33  | Sem telemetria nem dados no navegador                         | PA            | Núcleo; página `privacy`; DECISOES 33                                    |
| I-43        | Sem promessa de uso sem rede até o 40                         | PA            | Núcleo; página `install`; DECISOES 54                                    |
| I-44, I-57  | Documentação junto com o código; trilíngue; justificar no PR  | PR            | CONTRIBUTING, "Convenções" (linha nova) e "Cartographer"                 |
| I-45, C-05  | Quadro único de decisões                                      | RL            | CONTRATO                                                                 |
| I-46, I-47  | Encerramento; conferência após o merge                        | FT            | CONTRATO, "Encerramento e conferência após o merge" (movido nesta parte) |
| I-48, I-49  | Branch; commit em inglês                                      | PA, FT        | CONTRIBUTING, "Fluxo de trabalho" e "Mensagens de commit"                |
| I-50        | Modelo e título do PR, "Local evidence"                       | FT            | Modelo do PR; CONTRIBUTING                                               |
| I-51, P-05  | Sem push, tag ou publicação sem autorização                   | PA            | Núcleo                                                                   |
| I-52        | Pronto quando                                                 | FT            | Núcleo; CONTRATO, item 8                                                 |
| I-53        | Rodada até 14; comparação por linhas; nunca avançar sozinho   | PT            | Contrato da rodada, item 5; `prompts/README.md`                          |
| I-55        | Voz: qualidade, autorização, alternativas                     | PA            | Página `voice-consent`; DECISOES 89                                      |
| I-56        | Cartographer                                                  | PA, RL        | CONTRIBUTING, "Cartographer e revisões estruturais"                      |
| I-58        | Notion nos merges da rodada                                   | PT            | Contrato da rodada, item 4                                               |
| I-59, I-60  | Prompts no repositório, "Feito", "(feito)", renumeração       | PT            | CONTRATO, item 8; `prompts/README.md`                                    |
| I-61, I-62  | Planejamento e ciclo 05; ordem por blocos                     | PT, RL        | `prompts/README.md`, "Ordem"; planejamento                               |
| I-63        | 32 e 33 contra `release/4.0.0`                                | PT            | `prompts/README.md`; CONTRATO, item 6                                    |
| I-64        | Só navegador                                                  | IP            | Núcleo; DECISOES 34                                                      |
| I-65, I-66  | Extensões depois do 41; aprendizagem depois do 49, salvo o 31 | PT            | CONTRATO, item 5; PLANO-EXTENSOES; PLANO-APRENDIZAGEM                    |
| I-67, I-68  | `[x]` só com prova; pré-condições da fase                     | FT            | CONTRATO, itens 2 e 8                                                    |
| I-69        | Plano curto e aprovação antes de editar                       | PA            | Núcleo; CONTRATO, item 4                                                 |
| C-06        | DECISOES em duas fases                                        | RL            | CONTRATO, item 1                                                         |
| C-11        | Regras de todo PR                                             | PR            | Núcleo (âncora mantida)                                                  |
| E-06        | Parar diante de campo novo ou dado no navegador               | PA            | CONTRATO, padrão E, item 6                                               |
| P-02, P-03  | Roteiro por condição; combinar condições                      | RL            | Núcleo                                                                   |
| P-08        | Não enfraquecer controles para atingir metas                  | PA            | Núcleo; plano da Decisão 96                                              |

**Conferência nos dois sentidos.** Da fonte para o destino: as 69 regras I- e as oito entradas extras com destino N na 12a (C-06, C-11, E-06, P-02, P-03, P-05, P-08, D-33) têm linha acima. Do destino para a fonte: a seção 1 da 12c lista cada fonte normativa, e cada uma aparece pelo menos uma vez na coluna "Fonte". Duas regras só estavam no núcleo e ganharam lugar no CONTRIBUTING antes de sair dele: "nenhum texto novo usa 'lição'" e "ARQUITETURA e `FORMATO-*` no mesmo PR, trilíngue na etapa técnica".

## 4. Testes

| Caso                                                                                        | Válido | Inválido                                    |
| ------------------------------------------------------------------------------------------- | ------ | ------------------------------------------- |
| Igualdade dos dois arquivos                                                                 | Passa  | `CLAUDE.md` alterado sem sincronizar: falha |
| `--staged` não leva trechos fora do índice nem apaga edições da cópia                       | Passa  | Fonte parcial ou cópia editada: código 1    |
| Sincronização manual (`--sync`) substitui a edição própria da cópia                         | Passa  | `--check` acusa a cópia editada             |
| Pre-commit chama `--staged` antes do `lint-staged`; `check` começa por `instructions:check` | Passa  | Ordem trocada ou chamada ausente: falha     |
| Cada link do núcleo leva a um arquivo e a uma seção que existem                             | Passa  | Arquivo ou âncora inexistente: lista o link |
| Âncoras do núcleo citadas pelo contrato e pela rodada existem                               | Passa  | Título renomeado: lista a âncora            |

Conferido à mão: renomear "Regras que todo PR precisa respeitar" e apontar um link para um arquivo inexistente faz três testes falharem com o link ou a âncora na mensagem; o arquivo restaurado volta a passar. Todos rodam sem rede.

## Achado no pre-commit

Na primeira tentativa de commit desta parte, a cópia foi deixada para o hook, que deveria sincronizá-la. O `.husky/pre-commit` rodava o `lint-staged` antes do `instructions.js --staged`. Com `tests/instructions.test.js` no commit, o `vitest related` rodou o teste de igualdade antes da cópia, e o commit foi barrado. A restauração do `lint-staged` falhou e deixou o `prompts/CONTRATO.md` apagado na árvore de trabalho. Todos os arquivos foram recuperados pelo backup do próprio `lint-staged` e conferidos byte a byte. Por escolha do dono, nesta parte o hook passa a sincronizar antes do `lint-staged`. Os dois `.md` recebem depois o mesmo Prettier e continuam iguais. Um teste confere a ordem. O fluxo documentado (`npm run instructions:sync` antes do commit) já funcionava.

## Pendências

| Pendência                                                                           | Marco |
| ----------------------------------------------------------------------------------- | ----- |
| Conferência de links, âncoras, órfãos e caminhos entre crases em todo o repositório | 13d   |
| Campo de impacto documental sinalizado no PR                                        | 13d   |
| `package-lock.json` e CHANGELOG na conferência da versão                            | 13e   |
| Sessões reais dos dois agentes: contexto inicial e total, antes e depois            | 14b   |
