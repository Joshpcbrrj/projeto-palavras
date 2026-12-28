# OT-06 — Credenciais do GitHub e revisão da CI

Resultado do [prompt OT-06](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-06-credenciais-github-ci.md), na [rodada OT](../otimizacao-ambiente-desenvolvimento.md). Medições de 28/12/2026, com a `main` em `ed698e1289ecfd49e380ec8a768fcd49116803a6`. Nenhum token foi exibido ou registrado.

## Autenticação

**Antes:** o `gh` 2.46.0 do Ubuntu guardava o token em texto simples em `~/.config/gh/hosts.yml` (permissão 600), porque o WSL não tinha serviço de segredos. O Git usava o mesmo token, por `gh auth git-credential`.

| Alternativa                             | Depois de reiniciar o WSL | Avaliação                                             |
| --------------------------------------- | ------------------------- | ----------------------------------------------------- |
| `gnome-keyring` no WSL (escolhida)      | Pede a senha do cofre     | Não depende do Windows; o `gh` já é compatível        |
| Token do cofre do Windows, por `gh.exe` | Sem senha extra           | Depende da ponte com o Windows e de um script próprio |
| Git Credential Manager do Windows       | Sem senha extra           | Atende só o Git; o `gh` continuaria em texto simples  |
| Manter como estava                      | Sem senha extra           | Token legível no disco e em backups                   |

**Agora:** o token está no cofre, e o `hosts.yml` ficou sem ele. O `.gitconfig` não mudou. A troca só foi feita depois da validação e com autorização do dono.

| Conferência                                                    | Resultado                                                                |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `gh auth status` depois de `wsl --shutdown`                    | Aprovado no terminal, no Claude e no Codex, com `(keyring)`              |
| `git push --dry-run` pelo cofre                                | Aprovado; sem acesso ao cofre, falha como esperado                       |
| Cofre fechado                                                  | Abre uma janela de senha; o `gh` não espera e diz que o token é inválido |
| Busca do token em texto simples (`gh`, cofre, Git e histórico) | Nenhuma ocorrência                                                       |

**Push pelo VS Code:** funcionou com a credencial no cofre, na publicação do [PR #175](https://github.com/Joshpcbrrj/projeto-palavras/pull/175).

O uso, os limites e a reversão estão no [CONTRIBUTING](../../../CONTRIBUTING.md#credencial-do-github-no-wsl2). Backups antigos do WSL podem conter o token, que não foi trocado.

## CI

### Tempos

Duração em segundos, por execução. O PR #174 é a primeira com a imagem do Playwright e o WebKit em duas partes.

| Job                     | PR #172 | `main` após o #172 |  PR #173 |   PR #174 |
| ----------------------- | ------: | -----------------: | -------: | --------: |
| Testes, Node 22         |      77 |                 79 |       89 |       105 |
| Testes, Node 24         |      72 |                 96 |       98 |        93 |
| Ponta a ponta, Chromium |     274 |                249 |      258 |       281 |
| Ponta a ponta, Firefox  |     267 |                290 |      304 |       332 |
| Ponta a ponta, WebKit   |     479 |                427 |     1093 | 271 e 212 |
| EPUBCheck               |     116 |                145 |      100 |        90 |
| Bibliotecas da CDN      |      12 |                 10 |       10 |       170 |
| **Execução completa**   | **486** |            **435** | **1099** |   **351** |

O job mais lento define o total. No PR #173, a instalação de pacotes do WebKit levou 769 s, causa tratada no #174. Os 170 s da CDN no #174 vieram do checkout (160 s), numa única ocorrência. São amostras isoladas, em máquinas compartilhadas.

### Mudanças

| Mudança                                      | Evidência                                                                                                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ponta a ponta sem o cache do npm             | No #174, os quatro jobs em contêiner não acharam o cache, e o `npm ci` levou de 4 a 5 s, contra 3 a 4 s nos jobs com cache. Um deles gravou outra cópia de 92 MB |
| actionlint por versão e SHA-256              | O job executava um script baixado sem conferência. A soma vem da lista oficial da release 1.7.12                                                                 |
| `codecov-action` fixada pelo commit da 7.2.0 | É a única ação que não é do GitHub e roda com `id-token: write`. É a mesma versão para a qual a tag `v7` apontava                                                |

### Mantido

- **Checks obrigatórios:** os dez do ruleset, com os mesmos nomes. CodeQL, Codecov, axe, cobertura e publicação não mudam.
- **Permissões:** o token padrão do repositório é só de leitura. As únicas escritas são `id-token` no envio ao Codecov e `security-events` no CodeQL.
- **Matriz e paralelismo:** Node 22 e 24 nos testes e 24 nos demais jobs. Só o envio da cobertura, a versão do Playwright e o resultado do WebKit criam dependências entre jobs.
- **Cancelamento:** um push novo cancela a execução anterior do PR. Na `main`, a execução em andamento termina.
- **Caches:** nenhum foi criado ou apagado. Havia 117, com 10,8 GB: 5,8 GB do CodeQL, 4,4 GB do npm, 0,5 GB dos navegadores (sem uso desde o #174) e 0,1 GB do EPUBCheck. São cópias efêmeras da CI, sem relação com as instalações permanentes do WSL em `~/.local/share`.

### Aviso de Node 20 no Pages

O aviso apareceu no merge do PR #167 e se repetiu no do #174. Vem de `actions/upload-artifact@v4`, chamada por `actions/upload-pages-artifact@v3` no `pages-build-deployment`. Esse workflow é gerado e mantido pelo GitHub, porque o Pages publica direto da branch. A ação já roda no Node 24, e a publicação passa. Não há arquivo no repositório para corrigir. Trocar por um workflow próprio mudaria a publicação só para remover um aviso, e não foi proposto.
