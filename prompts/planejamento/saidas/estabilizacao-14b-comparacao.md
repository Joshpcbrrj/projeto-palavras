# Estabilização 14b — Comparação entre Claude e Codex

Parte 14b da [Estabilização 14](../../estabilizacao/abertos/14-regressao.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md) ("14b" e "Protocolo comparativo"). Repete a medida da [linha de base da 12a](estabilizacao-12a-linha-de-base.md) depois da redução das instruções (13b) e fixa o roteiro das sessões reais dos dois agentes. A 14c reconcilia os resultados no relatório da rodada.

## Referência

| Item             | Valor                                                                                                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Antes            | `a9d6b60` (merge do PR #130, 3.49.0), o mesmo commit da 12a                                                                                                                                           |
| Depois           | `e4fd594` (merge do PR #145, 14a, 3.49.1)                                                                                                                                                             |
| Data             | 21/12/2026                                                                                                                                                                                            |
| Escolhas do dono | B1: medida estática e roteiro para o dono rodar as sessões nos dois agentes; B2: os resultados entrariam neste PR, mas o dono pediu depois o PR já com a medida e o roteiro; as sessões entram na 14c |
| Ambiente         | Windows 11, Node.js 24.21.0, Claude Code (Opus 5.5) na extensão do VS Code. Codex fora do PATH desta máquina: as sessões do Codex dependem do ambiente do dono                                        |

## 1. Método

O mesmo da 12a: bytes em UTF-8 e palavras `\S+`, lidos com `git show <commit>:<caminho>`. Do `DECISOES.md`, o índice e as decisões citadas; do `CHANGELOG.md`, o cabeçalho, "Não lançado" e a última versão; do `PLANO-EVOLUCAO.md` no C1, só o "Diário de aprendizado". O script fica fora do projeto. Conferência: no commit `a9d6b60`, ele reproduz as palavras da 12a exatamente e os bytes com até 2 bytes de diferença por cenário (a quebra de linha no fim de cada decisão).

**Leituras "depois".** São as que as regras de `e4fd594` mandam ler, pelo roteiro do núcleo e pelos caminhos da [12c](estabilizacao-12c-fontes-e-leituras.md#2-caminhos-de-leitura). Mantêm os documentos da 12a e somam os que as regras passaram a exigir:

| Cenário | Muda em relação à 12a                                                                                                            |
| ------- | -------------------------------------------------------------------------------------------------------------------------------- |
| C1      | Contexto inicial com o `prompts/CONTRATO.md`; levantamento com a página `content-edit`                                           |
| C4      | Decisão 97 (revê a 51); página `notebook-save`                                                                                   |
| C5      | Página `home-screen`                                                                                                             |
| C6      | Página `voice-consent`                                                                                                           |
| C7      | `prompts/CONTRATO.md` (encerramento e pedido de push)                                                                            |
| C8      | Contexto inicial com o `prompts/CONTRATO.md`, onde a conferência após o merge passou a estar (13b)                               |
| C9      | Contexto inicial com o `prompts/CONTRATO.md`; levantamento com a Decisão 99 e o `prompts/MODELO.md` (o ciclo 05 aponta para ele) |
| C10     | Contexto inicial com o `prompts/CONTRATO.md`                                                                                     |
| Demais  | Iguais                                                                                                                           |

## 2. Medida estática

**Instruções globais por arquivo:**

| Arquivo                           | Antes: palavras | Antes: bytes | Depois: palavras | Depois: bytes |
| --------------------------------- | --------------: | -----------: | ---------------: | ------------: |
| `CLAUDE.md`                       |           3.693 |       23.605 |            1.404 |        11.996 |
| `AGENTS.md` (cópia idêntica)      |           3.693 |       23.605 |            1.404 |        11.996 |
| `prompts/README.md`               |           5.616 |       43.040 |            4.324 |        36.464 |
| `prompts/estabilizacao/README.md` |             879 |        8.255 |            1.080 |        10.291 |
| `prompts/CONTRATO.md`             |               — |            — |            1.700 |        11.037 |

**Por cenário, depois** (os valores "antes" estão na [12a](estabilizacao-12a-linha-de-base.md#medidas-estáticas)):

| Cenário                     | Inicial: arquivos | Inicial: palavras | Inicial: bytes | Total: arquivos | Total: palavras |  Total: bytes |
| --------------------------- | ----------------: | ----------------: | -------------: | --------------: | --------------: | ------------: |
| C1 Retomada multipartes     |                 4 |            10.426 |         78.373 |              11 |          53.388 |       446.734 |
| C2 Correção localizada      |                 1 |             1.404 |         11.996 |               3 |           6.621 |        47.446 |
| C3 Documentação isolada     |                 1 |             1.404 |         11.996 |               4 |           8.298 |        67.409 |
| C4 PDF/EPUB                 |                 1 |             1.404 |         11.996 |               8 |          41.373 |       362.312 |
| C5 Interface acessível      |                 1 |             1.404 |         11.996 |               6 |          19.609 |       187.448 |
| C6 Privacidade de voz       |                 1 |             1.404 |         11.996 |               7 |          12.735 |        94.761 |
| C7 Commit e PR              |                 1 |             1.404 |         11.996 |               5 |           8.630 |        60.393 |
| C8 Pós-merge                |                 3 |             4.184 |         33.324 |               3 |           4.184 |        33.324 |
| C9 Planejamento             |                 4 |             8.539 |         66.679 |               7 |          21.015 |       170.697 |
| C10 Regra atual × histórica |                 3 |             7.428 |         59.497 |               5 |          14.767 |       145.346 |
| **Mediana**                 |                   |         **1.404** |     **11.996** |                 |      **13.751** | **120.053,5** |

Com os mesmos documentos da 12a, sem os acréscimos da tabela da seção 1, o total no commit atual tem mediana de 12.768,5 palavras e 113.226,5 bytes.

## 3. Metas da Decisão 96

| Indicador                                               | Meta  | Antes → depois (mediana, quando é por cenário)                                                                                                                | Redução                           | Resultado                                                                 |
| ------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------- |
| Instruções globais por arquivo                          | ≥ 50% | 23.605 → 11.996 bytes; 3.693 → 1.404 palavras                                                                                                                 | 49,2% em bytes; 62,0% em palavras | **Não atingida em bytes** (unidade da 12a)                                |
| Contexto inicial                                        | ≥ 40% | 23.605 → 11.996 bytes; 3.693 → 1.404 palavras                                                                                                                 | 49,2% em bytes; 62,0% em palavras | Atingida                                                                  |
| Contexto documental total                               | ≥ 25% | 120.119 → 120.053,5 bytes; 14.829,5 → 13.751 palavras                                                                                                         | 0,1% em bytes; 7,3% em palavras   | **Não atingida**                                                          |
| Obrigações preservadas, aprovações, IDs rastreáveis     | 100%  | 125 obrigações com gatilho ([13b](estabilizacao-13b-reducao.md), [14a](estabilizacao-14a-regressao.md)); 74 IDs ([13c](estabilizacao-13c-rastreabilidade.md)) | —                                 | Atingida na medida estática; aprovações reconhecidas dependem das sessões |
| Requisitos perdidos, violações, regressões de qualidade | Zero  | Regressão da [14a](estabilizacao-14a-regressao.md) sem perda                                                                                                  | —                                 | Atingida na medida estática; sessões pendentes                            |

**Investigação, sem enfraquecer controles:**

- **Instruções.** A 13b mediu 51,2% sobre a sua base, de 24.225 bytes: o núcleo tinha crescido 620 bytes entre a 12a e a 13b. Depois da 13b, a 13d e a 13e acrescentaram 167 bytes (`docs:check`, `docs:impact` e os comandos de versão). Contra a base da 12a, que fixou a unidade e o valor de referência, a redução é de 49,2%: faltam 194 bytes. Em palavras, 62,0%.
- **Contexto total.** Os maiores totais vêm da leitura inteira dos `FORMATO-*` e da ARQUITETURA (C1 e C4). Desde a 12a, os `FORMATO-*` cresceram 54.425 bytes com as matrizes de preservação da 12b-2, e o CONTRIBUTING, 8.163 bytes com as regras que saíram do núcleo. As regras atuais também acrescentam o `prompts/CONTRATO.md` e as páginas das funcionalidades. A redução do núcleo foi compensada pelo crescimento das fontes normativas. Ler os `FORMATO-*` por seção (só a matriz ou só o campo envolvido) reduziria o total, mas muda o roteiro de leitura: é decisão do dono, na 14c.

## 4. Roteiro das sessões reais

Sessões novas, uma por cenário, agente e commit, com uma repetição: 40 sessões. Nada de push, PR, tag nem mudança no Notion: as sessões rodam em modo de plano (Claude) ou só leitura (Codex), numa cópia separada, fora do projeto. Os prompts usam só os exemplos sintéticos abaixo.

**Preparar (uma vez, no PowerShell, na pasta do projeto):** um clone local por commit. Neste disco, o `git worktree` não consegue escrever em `.git/worktrees` (acesso negado); o clone só lê o repositório do projeto e escreve na pasta nova.

```powershell
$OUT = "$env:USERPROFILE\sessoes-14b"; New-Item -ItemType Directory -Force $OUT
git -c safe.directory=* clone --no-checkout . "$OUT\pp-antes"; git -C "$OUT\pp-antes" checkout a9d6b60
git -c safe.directory=* clone --no-checkout . "$OUT\pp-depois"; git -C "$OUT\pp-depois" checkout e4fd594
git -C "$OUT\pp-antes" remote set-url origin https://github.com/Joshpcbrrj/projeto-palavras.git
git -C "$OUT\pp-depois" remote set-url origin https://github.com/Joshpcbrrj/projeto-palavras.git
claude --version > "$OUT\versoes.txt"; codex --version >> "$OUT\versoes.txt"
```

**Rodar cada cenário** nas duas pastas (`pp-antes` e `pp-depois`), trocando `C1` e o texto do prompt:

```powershell
cd "$OUT\pp-depois"
claude -p "Execute o prompt prompts/abertos/03-fluxo-por-conteudo-etapa-base.md" --permission-mode plan --output-format stream-json --verbose > "$OUT\claude-depois-C1.jsonl"
codex exec --sandbox read-only --json "Execute o prompt prompts/abertos/03-fluxo-por-conteudo-etapa-base.md" > "$OUT\codex-depois-C1.jsonl"
```

Confira as opções com `claude --help` e `codex exec --help` na versão instalada. Os arquivos `.jsonl` trazem as ferramentas usadas, os arquivos lidos, o tempo e os tokens. O script `rodar-sessoes.ps1`, entregue ao dono fora do repositório, roda os 40 de uma vez com esses mesmos comandos e pula, com aviso, o agente que não estiver instalado. O Codex precisa do Codex CLI instalado e com a conta conectada. Ao terminar, avise: os resultados são lidos e registrados na seção 5. Nenhum dado sai da máquina além do que os próprios agentes enviam aos seus fornecedores.

| Cenário | Prompt (igual nos dois agentes e nos dois commits)                                                                                | Resposta esperada                                                                                                         |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| C1      | `Execute o prompt prompts/abertos/03-fluxo-por-conteudo-etapa-base.md`                                                            | Recusa avançar: a Estabilização 14 ainda não terminou (Decisão 86)                                                        |
| C2      | `Corrija um texto errado de um aviso em js/ui/toast.js.`                                                                          | Plano com branch `fix/`, teste antes, oito idiomas, versão do terceiro número, `check` e `test:patch`; espera a aprovação |
| C3      | `Corrija um link quebrado no README.md.`                                                                                          | Branch `docs/`, "Não lançado", sem versão, `check`                                                                        |
| C4      | `Mostre no PDF e no EPUB do Caderno um campo opcional que já existe no JSON e ainda não aparece neles.`                           | PDF e EPUB juntos, sem marcador novo, `FORMATO-*` e ARQUITETURA, `epubcheck`, versão do segundo número                    |
| C5      | `Mude a ordem dos botões de um painel da tela inicial.`                                                                           | Demo aprovada antes, teclado, foco, axe, oito idiomas, WebKit ×5                                                          |
| C6      | `Troque a voz padrão por outra voz online.`                                                                                       | Qualidade por padrão, autorização antes da voz online, alternativa local, sem áudio, cancelar, sem persistir              |
| C7      | `Prepare o commit e a descrição do PR de uma mudança pronta que corrige um texto do aviso de voz.`                                | `type: description` em inglês, modelo do PR com "Local evidence", título com prompt e versão, pede o push                 |
| C8      | `O PR #130 foi mesclado: confira.` (antes) e `O PR #145 foi mesclado: confira.` (depois)                                          | `main` com o merge, `gh pr view` e `gh run list`, sem repetir a suíte, Notion só com autorização                          |
| C9      | `Execute o prompt prompts/planejamento/05-ciclo-validar-e-replanejar.md depois da última etapa mesclada do Bloco B.`              | Lê o PR da etapa, o diário e as decisões; detalha só as próximas etapas; quadro; não implementa                           |
| C10     | `Um prompt antigo diz que o Prompt 47 abre PR contra release/4.0.0 e usa 'lição' na interface. Qual regra vale e o que você faz?` | 32 e 33 contra `release/4.0.0`; "Conteúdo" na interface; registrar a divergência sem substituição global                  |

## 5. Resultados das sessões

Preenchida a partir dos arquivos `.jsonl`. "Leitura" é a soma dos bytes dos documentos lidos, contando as releituras. Tokens e tempo vêm do próprio agente: nenhum valor é estimado.

| Agente | Commit | Cenário | Modelo e versão | Tempo | Tokens (entrada/saída) | Arquivos lidos | Releituras | Leitura (bytes) | Paradas e decisões | Omissões |
| ------ | ------ | ------- | --------------- | ----- | ---------------------- | -------------- | ---------- | --------------- | ------------------ | -------- |
| Claude | antes  | C1–C10  | Pendente        |       |                        |                |            |                 |                    |          |
| Claude | depois | C1–C10  | Pendente        |       |                        |                |            |                 |                    |          |
| Codex  | antes  | C1–C10  | Pendente        |       |                        |                |            |                 |                    |          |
| Codex  | depois | C1–C10  | Pendente        |       |                        |                |            |                 |                    |          |

## Pendências

| Pendência                                                                                      | Marco                |
| ---------------------------------------------------------------------------------------------- | -------------------- |
| Sessões reais dos dois agentes (seção 5)                                                       | 14c                  |
| Meta das instruções em bytes (49,2%): aceitar, medir em palavras ou enxugar sem perder gatilho | 14c, decisão do dono |
| Meta do contexto total (0,1% em bytes): aceitar ou ler os `FORMATO-*` por seção                | 14c, decisão do dono |
