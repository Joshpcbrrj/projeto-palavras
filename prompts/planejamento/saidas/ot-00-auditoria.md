# OT-00 — Auditoria de 28/12/2026

Base do [plano](../otimizacao-ambiente-desenvolvimento.md) em `84bddc68ad2c629b63e31697656054cff5599d06`, versão 3.50.1. A consulta com `gh pr view 167`, `gh run list` e a API do GitHub confirmou os 15 checks do [PR #167](https://github.com/Joshpcbrrj/projeto-palavras/pull/167) e CI, CodeQL e Pages aprovados no merge. A base do PR estava atualizada. Nenhum PR aberto. O 3a estava concluído.

## Ambiente observado

- `uname -r`, `nproc`, `free -h` e `df -h .` mostraram Ubuntu 26.04.1 LTS no WSL2 6.18.58.1, Intel Core i5-8400T, 6 CPUs, 15 GiB de RAM (12 disponíveis), swap de 4 GiB e 937 GiB livres. Clone no Linux, usuário comum, sem arquivos de outro dono.
- `nvm --version`, `nvm alias default`, `node -v`, `npm -v` e `nvm exec 22 npm -v` confirmaram NVM 0.40.3, Node 24.22.1 padrão com npm 11.19.1 e Node 22.24.0 com npm 10.9.9. Sem `.nvmrc`. Lockfile 3.
- Versões consultadas com `--version` e `npm ls --depth=0`. Git 2.53.0, gh 2.46.0, VS Code 1.151.1 pela ponte Windows, Claude Code 2.1.330, Codex CLI 0.180.0-alpha.5.1, Husky 9.1.7, lint-staged 17.6.2, Vitest 5.1.2, Playwright 1.65.2, OpenJDK 21.0.13.1 e EPUBCheck 5.4.0.
- `git status -sb`, `git rev-parse origin/main`, `git ls-files --eol` e `cmp CLAUDE.md AGENTS.md` confirmaram base limpa e coincidente, 680 textos LF, 56 binários e instruções iguais. O hook em `.husky/_` é executável. Quatro branches antigas sem ancestralidade comprovada na main e um stash do lint-staged foram preservados. Comparado a `614e0c0`, o stash difere só em AGENTS.md.
- Sem dependência de caminhos Windows encontrada nos scripts e workflows examinados. A variável `PLAYWRIGHT_BROWSERS_PATH` estava no .bashrc e ausente no shell não interativo. O cache aponta para `~/.local/share/ms-playwright`. Após exportar a variável para esse caminho, `npx playwright install-deps --dry-run chromium firefox webkit` confirmou as bibliotecas. Executáveis Chromium 1255, Firefox 1572 e WebKit 2388 acessíveis. JAR em `~/.local/share/epubcheck/5.4.0`, com versão e SHA-256 fixados no instalador.

## Medições e limites

| Medida                 | Histórico do PR #167 e do bloco OT-00                                           | Leitura atual                                                                         |
| ---------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Vitest em Node 22 e 24 | 86 s e 76 s, 3.082 testes por versão, 99,79% das linhas                         | Apenas Node 24, 56,06 s, 161 arquivos, 3.082 testes, 10.769 de 10.791 linhas (99,79%) |
| Playwright             | 18min18s, 318 aprovados e 12 exclusões previstas, antes da mudança de diretório | Suíte reservada ao OT-03                                                              |
| EPUBCheck              | 25 EPUBs válidos                                                                | Versão conferida, validação integrada no OT-07                                        |

`time npm run check` levou 80,605 s no Node 24, com patch aprovado, 99,63% de instruções, 98,73% de ramos e 99,37% de funções. A primeira execução isolada falhou após 81,613 s com `spawnSync git EPERM` no teste de instruções. A execução completa fora do isolamento passou sem mudar os controles. Amostra única, sem conclusão de ganho. OT-02 medirá ambas as versões.

## Sobreposições

O pre-commit já sincroniza instruções antes do lint-staged, que usa `vitest related --run`. O check reúne instruções, documentos, versão, lint, formatação, cobertura e patch. Preservar os pools de Vitest para jsdom no Node 22. A CI separa Node 22/24 e os três navegadores com dois workers por job, além dos controles de documentação, dependências, CDN, cobertura, workflows e EPUB. OT-04 deve reaproveitar comandos e OT-05 deve respeitar as Decisões 96 e 99. Permanecem na fila o 3b, os pilotos 4d e 9a e a comparação por linhas após o 10 e seu ciclo.
