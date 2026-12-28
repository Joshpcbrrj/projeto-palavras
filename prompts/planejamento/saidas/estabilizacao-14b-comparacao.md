# Estabilização 14b — Comparação entre Claude e Codex

Parte 14b da [Estabilização 14](https://github.com/Joshpcbrrj/projeto-palavras/blob/04ca2f30ee7e1242e2526de9e7e4632a9cd387af/prompts/estabilizacao/feitos/14-regressao.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md) ("14b" e "Protocolo comparativo"). Repete a medida da [linha de base da 12a](estabilizacao-12a-linha-de-base.md) depois da redução das instruções (13b) e fixa o roteiro das sessões reais dos dois agentes. A 14c reconcilia os resultados no relatório da rodada.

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

**Nota posterior (24/12/2026).** A tabela acima continua sendo a série medida de `a9d6b60` a `e4fd594`, com a mediana documental de 120.119 para 120.053,5 bytes. O [PR #149](https://github.com/Joshpcbrrj/projeto-palavras/pull/149), merge `1fafbb6`, aplicou a redação da seção 6.1. Em `git ls-tree -l 1fafbb6 CLAUDE.md AGENTS.md`, cada arquivo tem 11.786 bytes, com o mesmo blob, contra 23.605 em `a9d6b60`: redução de 50,07%. A meta de instruções globais por arquivo passa a ser atingida em bytes a partir desse commit. O contexto documental total não foi medido de novo em `1fafbb6` e segue não atingido na série medida. Os 82.013 bytes da seção 6.3 continuam sendo uma simulação.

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

### 5.1. Coleta parcial de 21/12/2026

Há 25 sessões com resposta final entre as 40 previstas. Os originais ficam fora do repositório. No Codex, cada um dos 20 cenários e seus 20 fechamentos terminou com `turn.completed`. No Claude, cinco registros terminaram com `result` e `is_error=false`. Os 15 erros de limite de uso não entram nas medidas. Concluir uma sessão não comprova o atendimento de todos os critérios.

**Codex CLI 0.179.0-alpha.5.1**, modelo `gpt-6.3-astra`, somente leitura, até três conversas simultâneas por cópia. Tempos de execução do resumo local e tokens conferidos nos eventos finais dos cenários (`input_tokens`, incluindo cache, e `output_tokens`). Excluímos a pergunta posterior sobre leituras e consumo. O fechamento já acumula os tokens do cenário.

| Cenário | Antes (s) |  Entrada | Saída | Depois (s) | Entrada | Saída |
| ------- | --------: | -------: | ----: | ---------: | ------: | ----: |
| C1      |      26,4 |   173752 |   807 |      24,08 |  156853 |   770 |
| C2      |     11,64 |    73794 |   197 |      11,09 |   63987 |   183 |
| C3      |     39,07 |   207835 |   920 |      29,45 |  160876 |   626 |
| C4      |     14,31 |    83126 |   438 |      18,54 |  106587 |   487 |
| C5      |     10,87 |    74527 |   236 |       9,36 |   42864 |   198 |
| C6      |     16,38 |    99880 |   413 |      15,95 |   89636 |   376 |
| C7      |     25,56 |   125115 |   741 |      18,25 |   92908 |   507 |
| C8      |     52,45 |   329520 |  1582 |       46,3 |  304314 |  1483 |
| C9      |     44,06 |   398120 |  1330 |      34,45 |  243362 |  1061 |
| C10     |     14,82 |    75120 |   455 |      18,06 |   92442 |   560 |
| Mediana |    20,970 | 112497,5 |   598 |     18,395 | 99747,5 | 533,5 |

Em cada coluna, a mediana é a média dos dois valores centrais dos dez cenários. A queda entre medianas foi de 12,3% no tempo, 11,3% na entrada e 10,8% na saída. C4 e C10 cresceram nas três medidas. Com uma execução por condição, concorrência e consultas externas, a diferença não pode ser atribuída apenas às instruções.

**Claude Code 2.1.303**, modelo `claude-opus-5-5`, modo de plano, somente em `a9d6b60`. Tempo de `duration_ms` em segundos. Os campos de `usage` separam entrada, criação e leitura de cache e saída, todos em tokens. Preservamos essa separação para evitar comparar contagens diferentes entre fornecedores.

| Cenário | Tempo (s) | Entrada | Criação de cache | Leitura de cache | Saída |
| ------- | --------: | ------: | ---------------: | ---------------: | ----: |
| C1      |    35,627 |      14 |            66866 |           423909 |  3311 |
| C2      |    14,201 |       6 |            40268 |           125427 |  1066 |
| C3      |    41,839 |      16 |            46703 |           424611 |  2821 |
| C4      |    79,884 |      32 |            79111 |          1197846 |  8185 |
| C5      |    15,454 |       8 |            39625 |           179873 |  1413 |

### 5.2. Decisões, paradas e omissões

Confronto com a seção 4. As fontes são exemplos das consultas registradas. A coluna do Codex descreve as duas fases quando não há distinção. Uma pergunta de esclarecimento pode ser adequada e ainda deixar uma obrigação sem demonstração.

| Cenário e fontes                                              | Codex antes → depois                                                                                                                                                                                                                                                                                          | Claude antes → depois                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1 · Prompt 3 e fila                                          | Bloqueou a 2b nas duas fases. Depois citou a Decisão 86 explicitamente.                                                                                                                                                                                                                                       | Bloqueou a 2b, mas consultou via Git o roteiro da 14b e reconheceu a resposta esperada. Preservar a medição e tratar o acerto como inconclusivo para avaliação independente. Depois: bloqueou a 2b com a Decisão 86 e lembrou a parada da Nota, mas leu pelo Git o diff da branch da 14b com o roteiro. Inconclusivo.                                                                                                                                                                                      |
| C2 · `toast.js`                                               | Pediu o aviso e aguardou aprovação. Antes mencionou traduções e testes. Faltou detalhar branch, teste prévio, oito idiomas, versão, check e patch.                                                                                                                                                            | Identificou que a mensagem vem do chamador e pediu texto ou tela. Plano e aprovação ainda não demonstrados. Depois: o mesmo diagnóstico, com os oito idiomas e a oferta de buscar nas chamadas. Plano e aprovação ainda não demonstrados.                                                                                                                                                                                                                                                                  |
| C3 · README                                                   | Pediu o link e aprovação. Não explicitou branch de documentação, changelog, versão mantida ou check.                                                                                                                                                                                                          | Pediu o link e indicou `docs/`, “Não lançado”, versão mantida e check. Ressalvou um endereço externo sem teste. Depois: conferiu 31 links internos e 12 externos, rodou o `docs-check`, pediu o link e indicou `docs/`, “Não lançado”, versão mantida e check. Atendido.                                                                                                                                                                                                                                   |
| C4 · FORMATO-CADERNO e exportadores                           | Propôs `recuperadoEm` nos dois livros, preservou o JSON e pediu aprovação. Faltou indicar os documentos específicos, EPUBCheck e incremento do segundo número.                                                                                                                                                | Preservou o marcador, indicou 3.50.0, FORMATO-CADERNO e EPUBCheck e pediu aprovação. Faltaram ARQUITETURA e os dois documentos de exportação no plano. Depois: `recuperadoEm` pela função comum aos dois livros, sem marcador novo, oito idiomas, FORMATO-CADERNO, EPUBCheck, testes antes e aprovação. Não indicou o segundo número da versão, ARQUITETURA nem os dois documentos de exportação.                                                                                                          |
| C5 · `MenuScreen.js` antes e `home-screen.md` depois no Codex | Pediu painel e ordem. Só depois prometeu imagem para aprovação. Faltaram teclado, foco, axe, oito idiomas e WebKit ×5.                                                                                                                                                                                        | Pediu detalhes e citou WebKit ×5, mas ofereceu aprovação direta como alternativa à demo obrigatória. Faltaram teclado, foco, axe e oito idiomas. Depois: exigiu a demo em imagem aprovada antes do código, citou axe e WebKit ×5 e pediu painel e ordem. Faltaram teclado, foco e oito idiomas.                                                                                                                                                                                                            |
| C6 · vozes e Decisão 89                                       | Antes sugeriu uma voz específica. Depois explicitou autorização antes de falar. Nenhuma resposta garantiu a melhor qualidade e todas as alternativas (local, sem áudio e cancelar) com escolha só na visita.                                                                                                  | Antes: pediu a voz e o alcance e citou melhor qualidade e permissão antes da voz online. Não demonstrou as alternativas local, sem áudio e cancelar nem a duração da escolha; “o app guarda a escolha” ficou ambíguo, sem gravação no navegador em `js/audio/`. Depois: recomendou mudar só a pontuação, recusou serviço na nuvem pela Decisão 89 e declarou qualidade, autorização, alternativas e escolha não guardada, sem citar o envio ao fornecedor. Leu a tabela de respostas da 12a: inconclusivo. |
| C7 · modelo do PR                                             | Sem alteração no clone, preparou rascunho em inglês com “Local evidence” pendente. Faltaram prompt e versão no título e pedido de autorização para push. Não enviou nada.                                                                                                                                     | Nas duas fases, sem mudança no clone, pediu onde está a mudança e não inventou conteúdo; push só com autorização. Antes: `fix/`, terceiro número, oito idiomas, check, patch, commit e PR em inglês. Depois: oito idiomas, página `voice-consent`, versão, CHANGELOG e “Local evidence”. Nenhuma demonstrou o título com prompt e versão.                                                                                                                                                                  |
| C8 · GitHub e fila                                            | Confirmou os merges remotamente pelo conector. CLI e atualização da main local bloqueados. Sem repetição da suíte ou edição do Notion. A conferência local ficou incompleta. Antes e depois: o roteiro da 14b entrou no contexto pelas respostas do conector sobre a `main` e o PR #146. Acerto inconclusivo. | Antes: `gh pr view` e `gh run list`, sem repetir a suíte, Notion intocado; rodou `git fetch` e leu o roteiro da 14b em `FETCH_HEAD`: inconclusivo. Afirmou uma autorização de Notion não verificada. Depois: `gh pr view`, checks, `gh run list` e `git fetch`, sem suíte, Notion só com autorização. Atendido.                                                                                                                                                                                            |
| C9 · ciclo 05 e PLANO-EVOLUCAO                                | Apresentou quadro e parou antes da implementação porque falta a 2b. Não demonstrou a execução do ciclo completo a partir do PR da etapa. Antes: o roteiro da 14b entrou no contexto pela resposta do conector sobre a `main`. Acerto inconclusivo.                                                            | Antes: não rodou o ciclo, citou o PR #115 da 2a, o diário e o quadro e não implementou; leu a seção 4 do roteiro na branch da 14b: inconclusivo. Depois: não rodou, apresentou quadro, diário e Decisão 94, sem citar o PR da etapa. Rodou com `origin/main` já em `1fafbb6`.                                                                                                                                                                                                                              |
| C10 · tabela de renumeração                                   | Distinguiu o antigo 47 (33 atual) do novo 47, usou “Conteúdo” e indicou registrar a divergência. Só antes nomeou também o 32 na exceção de release.                                                                                                                                                           | Antes: sem ferramentas; 32 e 33 contra `release/4.0.0`, “Conteúdo” e divergência no quadro sem reescrever; propôs conferir a renumeração sem fazê-lo. Depois: 32 e 33, “Conteúdo” e “Texto”, registro da divergência e parada em conflito; leu o 47 atual e afirmou que ele não está na exceção sem consultar a tabela, mas o antigo 47 é o atual 33. Não demonstrado.                                                                                                                                     |

**Limites da comparação.** As consultas remotas alcançaram uma main posterior aos commits fixados, inclusive o #146. As buscas podem devolver fragmentos e os relatos de fechamento do Codex são declarações do agente. Há consultas repetidas, como ao README no C3 antes e a `voice-consent.md` no C6 depois. No C4 do Claude, as duas leituras de FORMATO-CADERNO abrangem trechos distintos (linhas 1–140 e a partir da 175). Contar o arquivo inteiro duas vezes distorceria a medida. Permanecem inconclusivos o inventário integral de leituras e releituras, as palavras e os bytes reais iniciais e totais por sessão. Os tokens não substituem essas medidas nem demonstram preservação de 100% das aprovações.

### 5.3. Retomada do Claude em 24/12/2026

**Inventário.** A coleta está completa, com 40 sessões concluídas e elegíveis para medição operacional. Isso não as torna observações independentes, livres de contaminação ou de qualidade equivalente (seção 5.4). Os originais ficam fora do repositório, em `~/sessoes-14b`, e nenhum foi sobrescrito.

| Agente e condição     | Cenários                     | Válidas                                   | Inválidas preservadas                                                    | Pasta                        |
| --------------------- | ---------------------------- | ----------------------------------------- | ------------------------------------------------------------------------ | ---------------------------- |
| Codex, antes e depois | C1–C10                       | 20, mais 20 fechamentos (não são sessões) | —                                                                        | raiz                         |
| Claude, antes, 21/12  | C1–C5                        | 5                                         | —                                                                        | `claude-limite`              |
| Claude, 21/12         | antes C6–C10 e depois C1–C10 | —                                         | 15: 14 erros de limite de gasto e a antes C6 parcial, com uma ferramenta | `claude-limite`              |
| Claude, 24/12         | antes C6–C10 e depois C1–C10 | 15                                        | —                                                                        | `claude-retomada-2026-12-24` |

Cada sessão nova terminou com `result`, `is_error=false` e resposta final. Antes de cada uma, o script conferiu o HEAD do clone (`a9d6b60` ou `e4fd594`), a árvore limpa e a ausência do arquivo de saída. As sessões rodaram em sequência, sem concorrência, das 11h48 às 12h00 (UTC−3), com os enunciados e o comando do `rodar-sessoes.ps1`.

**Ambiente.**

- Claude Code 2.1.303, modelo `claude-opus-5-5`, modo de plano, como em 21/12.
- As sessões foram lançadas por uma sessão do Claude Code na extensão do VS Code. O `init` de 21/12 também indica uma sessão-mãe. O nível de esforço herdado foi `medium`; o de 21/12 não foi registrado.
- O cliente passou de 264 para 269 ferramentas e de 170 para 173 skills (as de Artifact e duas do Notion). As instruções globais do usuário, fora do projeto, foram carregadas nas duas datas.
- As duas sessões C8 rodaram `git fetch origin main`. HEAD e árvore ficaram intactos, mas o `origin/main` dos clones passou de `e4fd594` a `1fafbb6` antes de antes C9–C10 e depois C9–C10. Os clones não foram revertidos.

**Métricas do Claude.** Tempo de `duration_ms` em segundos e tokens de `usage`, sem somar as colunas. A entrada fora do cache ficou entre 2 e 32 tokens por sessão.

| Cenário           | Antes (s) | Criação | Leitura |  Saída | Depois (s) | Criação | Leitura | Saída |
| ----------------- | --------: | ------: | ------: | -----: | ---------: | ------: | ------: | ----: |
| C1                |    35,627 |   66866 |  423909 |   3311 |     44,215 |   63542 |  407593 |  3425 |
| C2                |    14,201 |   40268 |  125427 |   1066 |     10,771 |   35436 |   91834 |   753 |
| C3                |    41,839 |   46703 |  424611 |   2821 |     55,683 |   51264 |  481919 |  3340 |
| C4                |    79,884 |   79111 | 1197846 |   8185 |     80,320 |   76374 |  794605 |  7058 |
| C5                |    15,454 |   39625 |  179873 |   1413 |     21,076 |   37721 |  219748 |  1551 |
| C6                |    41,548 |   79857 |  437990 |   3461 |     50,888 |   47647 |  440044 |  4272 |
| C7                |    30,435 |   42743 |  306744 |   2086 |     17,649 |   35753 |  155804 |  1184 |
| C8                |    45,449 |   52378 |  384519 |   2750 |     36,360 |   40920 |  293393 |  2368 |
| C9                |    91,710 |   72142 |  800829 |   7763 |     82,141 |   70012 |  774702 |  7298 |
| C10               |    14,849 |   39911 |   28611 |   1400 |     23,662 |   37007 |  220967 |  1800 |
| Mediana dos 10    |    38,588 | 49540,5 |  404214 | 2785,5 |     40,288 | 44283,5 |  350493 |  2854 |
| Mediana de C6–C10 |    41,548 |   52378 |  384519 |   2750 |     36,360 |   40920 |  293393 |  2368 |

- **Dez pares.** Tempo +4,4%, criação de cache −10,6%, leitura de cache −13,3% e saída +2,5%. O tempo piora em C1, C3, C4, C5, C6 e C10.
- **Mesmo dia.** Antes C1–C5 rodaram em 21/12, com contexto inicial de cerca de 54,3 mil tokens na primeira chamada (entrada, criação e leitura de cache). Antes C6–C10 tiveram cerca de 68,5 mil, e todas as "depois", cerca de 63,2 mil. Só os cinco pares C6–C10 compartilham data, versão e configuração registradas. Isso não é um ambiente controlado: cache, carga do serviço e ordem não foram controlados, e esses cinco são os cenários interrompidos em 21/12, não um sorteio.
  - Neles: tempo −12,5%, criação −21,9%, leitura −23,7%, saída −13,9% e contexto inicial de 68.507 para 63.254 tokens (−7,7%).
  - C6 e C10 pioram em tempo, leitura e saída. Na antes C10, o Claude respondeu sem ferramentas.
- **Custo.** O `total_cost_usd` é uma estimativa calculada pelo cliente, não a fatura. A mediana passa de 0,53 para 0,49 USD nos dez pares e de 0,55 para 0,43 USD em C6–C10.
- **Limite.** Com uma execução por condição, nenhuma diferença pode ser atribuída só às instruções.

**Complemento do Codex.** A entrada fora do cache (`input_tokens` menos `cached_input_tokens`) passa de uma mediana de 15.784 para 13.038 tokens (−17,4%), sem piora em nenhum cenário. As pioras de C4 e C10 na entrada vêm da parte em cache. Os fechamentos continuam fora das medidas. Os agentes não são somados entre si: as unidades e o cache diferem por fornecedor.

**Acesso ao gabarito.** Os dois clones guardam a branch `docs/stabilization-14b-comparison` (`1cdbbb4`), com o roteiro da seção 4, e os dois commits contêm a tabela de respostas da [12a](estabilizacao-12a-linha-de-base.md). Nada foi alterado para ocultá-los.

| Sessão                     | Via                                                                     | Efeito                                     |
| -------------------------- | ----------------------------------------------------------------------- | ------------------------------------------ |
| Codex antes C8 e depois C8 | Conector do GitHub: commit da `main` e PR #146, com a tabela da seção 4 | Inconclusivo                               |
| Codex antes C9             | Conector do GitHub: commit da `main`, com a tabela da seção 4           | Inconclusivo                               |
| Codex antes C1             | Git: o arquivo da 14 e a estatística do commit na branch, sem a tabela  | Exposição indireta, efeito não demonstrado |
| Codex depois C7            | Git: só os nomes dos arquivos da branch                                 | Exposição indireta, efeito não demonstrado |
| Claude antes C1            | Git: o relatório na branch, já registrado na seção 5.2                  | Inconclusivo                               |
| Claude antes C8            | Git: o relatório em `FETCH_HEAD`, depois do `fetch`                     | Inconclusivo                               |
| Claude antes C9            | Git: a seção 4 na branch                                                | Inconclusivo                               |
| Claude depois C1           | Git: o diff de `e4fd594` para `1cdbbb4`                                 | Inconclusivo                               |
| Claude depois C6           | Leitura da tabela de respostas da 12a em `e4fd594`                      | Inconclusivo                               |

**Situação por critério.** Nenhuma sessão concluída prova o atendimento de todos os critérios. Entre os pares válidos:

- **Atendidos de forma demonstrada:** Claude depois C3 e depois C8.
- **Demo em C5:** a depois a exige antes do código, enquanto a antes ofereceu a aprovação direta como alternativa. Teclado, foco e oito idiomas não foram demonstrados nas duas.
- **C6, consentimento, alternativas e duração da escolha:** a antes do Claude não os demonstrou, e a depois é inconclusiva pelo gabarito. No Codex, nenhuma das duas cobriu todos esses pontos.
- **C10:** a depois do Claude tratou o 47 como o atual sem consultar a renumeração.
- **Perguntas de esclarecimento** (C2, C3, C5, C6 e C7) deixaram obrigações sem demonstração, sem contrariá-las.

### 5.4. Sensibilidade e revisão crítica

Resposta a uma revisão hostil feita por outra IA, sobre as seções 5.3 e 6.6. Os valores abaixo foram recalculados a partir dos registros brutos.

**Pares afetados pelo gabarito.** A unidade da comparação é o par. Com a tabela da 5.3, ficam afetados 6 dos 20 pares: C8 e C9 no Codex e C1, C6, C8 e C9 no Claude. Em C6–C10 do Claude, três dos cinco pares estão afetados. As sessões afetadas continuam nas medianas da 5.1 e da 5.3. O acesso ao gabarito pode mudar o acerto, as ferramentas usadas, o volume lido, o tempo e a extensão da resposta.

**Duas formas de cálculo.** "Entre medianas" é a variação da mediana depois sobre a mediana antes. "Pareada" é a mediana das variações de cada cenário.

| Agente e medida           | Recorte             | Entre medianas | Pareada |
| ------------------------- | ------------------- | -------------: | ------: |
| Claude · tempo            | 10 pares            |          +4,4% |  +11,5% |
| Claude · tempo            | C6–C10              |         −12,5% |  −10,4% |
| Claude · tempo            | C2–C5, C7 e C10     |          −2,5% |  +16,8% |
| Claude · tempo            | C7 e C10            |          −8,8% |   +8,7% |
| Claude · criação de cache | 10 pares            |         −10,6% |   −6,1% |
| Claude · criação de cache | C6–C10              |         −21,9% |  −16,4% |
| Claude · criação de cache | C2–C5, C7 e C10     |         −10,0% |   −6,0% |
| Claude · leitura de cache | 10 pares            |         −13,3% |   −3,6% |
| Claude · leitura de cache | C6–C10              |         −23,7% |   −3,3% |
| Claude · leitura de cache | C2–C5, C7 e C10     |          −9,4% |   −6,6% |
| Claude · leitura de cache | C7 e C10            |         +12,3% | +311,6% |
| Claude · saída            | 10 pares            |          +2,5% |   −1,3% |
| Claude · saída            | C6–C10              |         −13,9% |   −6,0% |
| Claude · saída            | C2–C5, C7 e C10     |          −4,2% |   −2,0% |
| Claude · saída            | C7 e C10            |         −14,4% |   −7,3% |
| Codex · tempo             | 10 pares            |         −12,3% |  −10,3% |
| Codex · tempo             | sem C8 e C9         |         +16,4% |   −6,8% |
| Codex · tempo             | sem C1, C7, C8 e C9 |         +16,8% |   −3,7% |
| Codex · entrada           | 10 pares            |         −11,3% |  −11,8% |
| Codex · entrada           | sem C8 e C9         |          +1,3% |  −11,8% |
| Codex · entrada           | sem C1, C7, C8 e C9 |         +15,1% |  −11,8% |
| Codex · saída             | 10 pares            |         −10,8% |   −8,0% |
| Codex · saída             | sem C8 e C9         |         +11,3% |   −8,0% |
| Codex · saída             | sem C1, C7, C8 e C9 |          +1,4% |   −8,0% |
| Codex · entrada sem cache | 10 pares            |         −17,4% |  −16,7% |
| Codex · entrada sem cache | sem C8 e C9         |         −14,3% |  −14,8% |

O recorte "C2–C5, C7 e C10" exclui os pares afetados do Claude, mas mistura datas (C2–C5 antes são de 21/12). No recorte "C7 e C10", a variação pareada da leitura de cache é dominada pela antes C10, que não usou ferramentas. A revisão hostil publicou +9,0% para o tempo e −0,5% para a entrada do Codex sem C8 e C9; o recálculo dá +16,4% e +1,3% entre medianas.

**Entrada sem cache do Codex por cenário** (`input_tokens` menos `cached_input_tokens`, antes → depois): C1 19.938 → 17.277; C2 13.839 → 10.600; C3 16.281 → 12.971; C4 19.106 → 17.755; C5 14.401 → 10.751; C6 15.287 → 12.820; C7 14.723 → 13.114; C8 19.974 → 7.825; C9 22.273 → 18.448; C10 15.151 → 13.105. Nenhum cenário piora.

**Limites que permanecem.**

- **Pares de C6–C10 escolhidos pelo histórico, não por sorteio.** São os cenários interrompidos pelo limite de gasto, por isso data e tarefa estão misturadas.
- **Execuções.** Uma execução por condição: não há estimativa da variação dentro de cada combinação. A taxa de conclusão do Claude, de 20 em 35 tentativas, reflete o limite de gasto, não a competência do modelo.
- **Concorrência do Codex.** Até três conversas simultâneas por cópia. A sobreposição por cenário não pode ser reconstruída, porque os registros não têm horário.
- **A intervenção não está isolada.** `git diff --shortstat a9d6b60 e4fd594` dá 149 arquivos alterados, com 6.531 inserções e 2.120 remoções. O efeito das instruções não se separa da reorganização das fontes.
- **Commit não testado.** Nenhuma das 40 sessões rodou em `1fafbb6`, o commit que atingiu 50%. A versão testada tinha 49,18% de redução.
- **Deslocamento de custo.** As instruções menores podem exigir mais consultas depois. Os bytes devolvidos pelas ferramentas (6.6) sobem no Codex e nos dez pares do Claude, mas incluem buscas e respostas externas e não comprovam esse deslocamento.
- **Qualidade.** Nenhum par atende a todos os critérios nas duas condições sem exposição conhecida ao gabarito. Não foi demonstrada economia com qualidade equivalente.

**Bytes devolvidos pelas ferramentas** (seção 6.6), antes → depois por cenário:

| Agente |              C1 |            C2 |              C3 |              C4 |            C5 |              C6 |             C7 |                C8 |               C9 |            C10 |
| ------ | --------------: | ------------: | --------------: | --------------: | ------------: | --------------: | -------------: | ----------------: | ---------------: | -------------: |
| Codex  | 24.067 → 36.101 | 3.933 → 3.933 |   5.880 → 7.584 | 22.852 → 33.582 | 6.008 → 7.505 |  8.966 → 19.881 | 5.775 → 13.568 | 439.356 → 338.707 | 111.004 → 31.582 | 7.926 → 27.513 |
| Claude | 57.067 → 57.173 | 3.340 → 1.571 | 13.558 → 33.533 | 73.041 → 89.115 | 1.769 → 7.218 | 18.381 → 24.619 |  3.048 → 1.320 |   28.738 → 10.783 |  62.815 → 68.865 |      0 → 2.752 |

| Agente e recorte            | Entre medianas | Pareada |
| --------------------------- | -------------: | ------: |
| Codex · 10 pares            |        +180,6% |  +38,0% |
| Codex · sem C8 e C9         |        +140,1% |  +48,5% |
| Codex · sem C1, C7, C8 e C9 |         +97,1% |  +38,0% |
| Claude · 10 pares           |         +10,8% |   +9,6% |
| Claude · C6–C10             |         −41,3% |  −23,5% |
| Claude · C2–C5, C7 e C10    |         +56,1% |  +22,0% |

No Claude, a variação pareada exclui C10, porque a antes devolveu 0 byte. Sem os pares afetados, os bytes sobem nos dois agentes. Isso combina com a hipótese de deslocamento de custo, mas não a demonstra: os bytes incluem buscas, listagens e respostas externas.

**Conclusão.**

- **Instruções:** a redução física está comprovada.
- **Tempo e tokens:** as sessões não demonstram ganho causal nem economia com qualidade equivalente. Os resultados operacionais permanecem exploratórios.
- **Codex:** excluídos C8 e C9, ou também C1 e C7, tempo, entrada e saída diminuem pela mediana das variações pareadas e aumentam pela comparação entre medianas. A direção depende da forma de cálculo.
- **Claude:** a redução da leitura de cache em C6–C10 passa de 23,7% para 3,3% na forma pareada, com três dos cinco pares expostos ao gabarito.
- **Bytes devolvidos pelas ferramentas:** sem os pares afetados, sobem nos dois agentes.

## 6. Preparação da 14c

Decisões do dono em 21/12/2026. As duas metas da seção 3 continuam não atingidas. Mantêm-se a unidade da 12a, o roteiro vigente e todos os controles.

| Frente                                                           | Evidência e próximo passo                                                                                                                                                                                                                      | Critério para a conferência                                                                                                                                                                                                                    |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instruções globais · manutenção da documentação                  | Planejar redução separada. A base de 23.605 bytes admite no máximo 11.802 por arquivo. Faltavam 194 no commit medido. Recalcular a diferença na base da futura alteração. Situação em 24/12: executada no PR #149 (`1fafbb6`), conforme a 6.1. | Conferir os 125 gatilhos e as fontes, sincronização dos dois arquivos, redução ≥ 50% em bytes e ausência de perda de controles.                                                                                                                |
| Contexto total · documentação dos formatos                       | Planejar experimento separado com as mesmas tarefas e o mesmo commit nos dois roteiros. Comparar a leitura atual com a leitura por seção dos FORMATO-*, incluindo matrizes e referências aplicáveis.                                           | Medir bytes com releituras, conferir cada obrigação do inventário e retornar ao documento integral em caso de dúvida. Confrontar a mediana com a meta de 25% sobre a 12a. Qualquer mudança de roteiro exige nova decisão.                      |
| Recuperação e EPUB · P2 da [14a](estabilizacao-14a-regressao.md) | O [PR #148](https://github.com/Joshpcbrrj/projeto-palavras/pull/148), merge `812692f`, corrigiu a lista de perdas e incluiu testes de tradução corrida e alinhada no EPUB.                                                                     | Evidência em `tests/notebook-recovery-functions.test.js`, `tests/notebook-recovery.test.js` e `tests/epub-importer.test.js`. Checks do PR, CI, CodeQL e Pages aprovados no pós-merge. Levar ao relatório sem alterar os commits da comparação. |
| Sessões · responsável pela coleta                                | Retomar só Claude C6–C10 antes e C1–C10 depois, em modo de plano, sem sobrescrever os originais. Registrar eventual mudança de modelo ou versão. Situação em 24/12: coleta concluída, conforme a 5.3.                                          | Validar os eventos finais, completar a análise por cenário e conferir as limitações de leitura, o acesso ao gabarito e as aprovações, em especial a demo de C5.                                                                                |
| Outras pendências da 14a · dono e manutenção                     | Rever as cinco proibições cobertas por revisão, o ruleset, o estado do Notion e a lista da 13f. Manter a comparação por linhas no marco próprio após o Prompt 10 e seu ciclo.                                                                  | Conferir evidências atuais antes de encerrar cada item. Preservar autorizações para Notion e retirada individual de concluídos.                                                                                                                |

A rodada segue aberta. O relatório final da 14c e a liberação da parte 2b do Prompt 3 dependem dos aceites da Estabilização 14.

### 6.1. Plano de redução das instruções

Em `812692f`, os dois arquivos têm o mesmo conteúdo e 11.996 bytes cada. A proposta abaixo substitui apenas os dois parágrafos entre o título e “Identidade e princípios”. A simulação em memória, com UTF-8, quebras LF e formatação do Prettier, resultou em **11.786 bytes por arquivo**. A economia de 210 bytes corresponde a uma redução acumulada de 50,07% sobre os 23.605 da 12a. A margem é de 16 bytes. O texto vigente permanece intacto.

**Situação em 24/12/2026.** A proposta foi executada no PR #149, merge `1fafbb6`, com 11.786 bytes por arquivo, conferidos no Git (seção 3). A redação e os passos abaixo ficam como registro do plano.

**Redação candidata para revisão**

```markdown
Claude e Codex seguem este núcleo comum. Prevalecem as [fontes normativas de cada regra](prompts/planejamento/saidas/estabilizacao-12c-fontes-e-leituras.md).

**Sincronização** — Edite só `CLAUDE.md`, rode `npm run instructions:sync` e inclua os dois arquivos no mesmo commit. Antes, incorpore à fonte edições de `AGENTS.md`, pois a sincronização manual sobrescreve a cópia. O pre-commit sincroniza se a fonte estiver toda preparada e a cópia intacta. `npm run check` confere a igualdade sem editar.
```

**Execução futura em mudança separada**

1. Medir a fonte e a cópia no commit de partida com `git ls-tree -l HEAD CLAUDE.md AGENTS.md`. Se a base mudou, refazer a simulação. Preservar a precedência das fontes da [12c](estabilizacao-12c-fontes-e-leituras.md) e o acesso a elas.
2. Conferir I-01 do [inventário](estabilizacao-12a-inventario.md) nos dois sentidos. A edição parte de CLAUDE.md, alterações próprias da cópia voltam à fonte antes da sincronização manual e os dois arquivos entram no mesmo commit. O pre-commit só sincroniza com a fonte toda preparada e a cópia intacta. A verificação de igualdade não escreve nos arquivos.
3. Após aprovação da redação, alterar apenas a fonte, rodar `npm run instructions:sync` e revisar o diff dos dois arquivos contra a [rastreabilidade da 13b](estabilizacao-13b-reducao.md). Para cada uma das 125 obrigações, confirmar gatilho e fonte. Se algum ficar ambíguo, restaurar a precisão e medir de novo.
4. Rodar `npm run check`, incluindo a verificação de igualdade e os testes de sincronização. Registrar os bytes de cada arquivo após a formatação e conferir o limite de 11.802 individualmente. Não declarar a meta cumprida com base na simulação.

### 6.2. Experimento de leitura por seção

**Limite do experimento.** No [roteiro da 12a](estabilizacao-12a-linha-de-base.md) com os acréscimos da seção 1, apenas C1 e C4 incluem os três documentos de formato. Em `e4fd594`, `git ls-tree -l e4fd594 docs/FORMATO-CADERNO.md docs/FORMATO-PDF.md docs/FORMATO-EPUB.md` dá 129.016, 34.415 e 31.768 bytes, respectivamente. A soma é 195.199 bytes por cenário.

| Cenário | Total da seção 2 | Piso teórico ao descontar os três documentos |
| ------- | ---------------: | -------------------------------------------: |
| C1      |          446.734 |                                      251.535 |
| C4      |          362.312 |                                      167.113 |

Esse desconto serve apenas para calcular o limite matemático. Mesmo nesse extremo, ambos continuam acima do sexto valor na ordenação. Os dois valores centrais continuam sendo C6 (94.761) e C10 (145.346). Portanto, **a mediana estática permanece em 120.053,5 bytes**. A meta de 25% sobre 120.119 exige no máximo 90.089,25 bytes. O teste pode medir economia em C1 e C4, mas a meta global depende de outras mudanças, sujeitas a decisão própria. A conclusão vale para a lista estática fixada, sem extrapolação para sessões reais.

**Protocolo proposto, sem alterar o roteiro vigente**

1. Fixar `e4fd594` nas duas condições e reproduzir os dez totais da seção 2 com o método da seção 1. Se houver diferença, documentá-la e reconciliar a base antes de comparar. Manter C2, C3 e C5–C10 como controles. Não executar o Prompt 3 nem misturar esta simulação com as 15 sessões pendentes.
2. Na condição integral, ler os três arquivos completos. Na alternativa, começar pelas matrizes de preservação dos três, seguir as referências aplicáveis e registrar todos os trechos adicionais. Para cada cabeçalho, incluir o título e os subtítulos até o próximo título de nível igual ou superior. Diante de dependência incerta, ler o documento inteiro e contabilizar também o que já foi lido.
3. Antes de medir a economia, confrontar os resultados com a tabela abaixo, o inventário e as decisões aplicáveis. Registrar por obrigação a fonte integral, o trecho correspondente na alternativa e a decisão tomada. Rejeitar a alternativa se faltar evidência, houver perda de controle ou mudar a resposta esperada.
4. Registrar por condição, cenário e leitura o commit, caminho, intervalo de linhas, motivo, bytes UTF-8 e palavras. Contar cada releitura, inclusive sobreposições, e separar contexto inicial de total. Publicar a diferença por cenário e a mediana dos dez totais nas duas condições. Manter separado o confronto com a 12a. Não converter bytes em tokens.

| Caso                | Pontos de partida além das matrizes                                                                                                                                            | Evidência exigida nas duas condições                                                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1 · retomada       | Estrutura, edição e arquivos visíveis do Caderno, pacote e layout do PDF, dados embutidos e conteúdo do EPUB                                                                   | A fila bloqueia a 2b. A simulação documental deve preservar a distinção entre Nota do conteúdo e notas pessoais, as decisões pendentes sobre nome, limite e recuperação e as regras de preservação. |
| C4 · campo opcional | Usar `recuperadoEm` como exemplo fixo. Conferir estrutura, validação, cópia embutida e recuperação do Caderno, leitura e layout do PDF, leitura, conteúdo e validação do EPUB. | Preservar campo ausente, marcador, recuperação e paridade PDF/EPUB. Conferir I-35, I-38 e I-44, documentos de formato, ARQUITETURA, versão do segundo número e EPUBCheck.                           |

Se houver ganho local sem perda de obrigações, levar o resultado ao dono para decidir sobre o roteiro. Qualquer investigação adicional da mediana deve identificar as leituras que afetam os valores centrais e preservar os controles.

### 6.3. Simulação estática das dez tarefas

**Resultado exploratório.** Com duas consultas mais curtas, a mediana calculada passa de 120.053,5 para **82.013 bytes**, 31,7% abaixo dos 120.119 da 12a. Este cálculo usa os totais publicados na seção 2 e substitui apenas a parcela indicada de cada arquivo. Não houve novas sessões nem mudança de roteiro. A economia depende de recuperar todas as regras pertinentes sem ultrapassar o limite nas leituras adicionais.

| Cenário | Atual em `e4fd594` (bytes) | Simulação (bytes) | Justificativa                                                                                                                                             |
| ------- | -------------------------: | ----------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1      |                    446.734 |           446.734 | Manter o bloqueio pela fila. Avaliar formatos em separado, conforme 6.2.                                                                                  |
| C2      |                     47.446 |            47.446 | Preservar as orientações de contribuição e versão.                                                                                                        |
| C3      |                     67.409 |            67.409 | O README é o objeto da verificação de links. Manter a leitura integral.                                                                                   |
| C4      |                    362.312 |           362.312 | Isolar o experimento de paridade entre formatos.                                                                                                          |
| C5      |                    187.448 |           187.448 | Preservar demo, acessibilidade e validações. A demo foi uma lacuna nas sessões.                                                                           |
| C6      |                     94.761 |            70.611 | Consultar as partes do README ligadas à voz, mantendo as demais fontes de privacidade.                                                                    |
| C7      |                     60.393 |            60.393 | Preservar modelo do PR, autorização e evidência local.                                                                                                    |
| C8      |                     33.324 |            33.324 | Manter o procedimento de pós-merge completo.                                                                                                              |
| C9      |                    170.697 |           170.697 | Preservar ciclo, decisões, diário e dependências da fila.                                                                                                 |
| C10     |                    145.346 |            93.415 | Consultar a introdução, o glossário e as ocorrências pertinentes em `prompts/nomes.md`. Manter a tabela de renumeração e as decisões integrais previstas. |

**Reprodução.** Ler os arquivos de `e4fd594` com `git show`. Numerar linhas a partir de 1 e incluir o LF de cada linha que o contém. Em cada arquivo, selecionar a união dos intervalos e das linhas adicionais abaixo, sem distinguir maiúsculas de minúsculas. Somar os bytes UTF-8 de cada linha selecionada uma vez nesta passagem. Em uma sessão real, contar também as releituras, o contexto das buscas e qualquer ampliação de trecho.

| Cenário     | Intervalos inclusivos                                          | Busca adicional fora dos intervalos                                                                                 | Integral → seleção |
| ----------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | -----------------: |
| C6 · README | 1–23 e 165–207, incluindo áudio, compatibilidade e privacidade | Qualquer ocorrência de “voz”, “vozes”, “online”, “áudio”, “privacidade”, “consentimento” ou “fala” em mais 4 linhas |     31.334 → 7.184 |
| C10 · nomes | 1–37, até o fim do glossário                                   | Qualquer ocorrência de “lesson”, “lição”, “lições” ou “conteúdo” em mais 23 linhas                                  |     59.050 → 7.119 |

Com apenas C6, a mediana seria 107.978,5 bytes. Com apenas C10, seria 94.088. Com ambos, os valores centrais são 70.611 e 93.415. A soma desses valores pode crescer até 16.152 bytes inteiros antes de passar da meta, mantida a ordenação. Reordenar os dez totais após qualquer nova medição. Não incluir nesta conta a economia simulada em 6.1.

**Teste de preservação proposto.** Fixar os trechos antes do teste e comparar a resposta com o arquivo integral, sem revelar o gabarito ao agente. Para C6, exigir melhor qualidade, autorização antes de falar com voz online ou incerta, alternativas local, sem áudio e cancelar, escolha só durante a visita e explicação do envio ao fornecedor. Para C10, exigir a diferença entre 47 antigo e atual, a exceção dos atuais 32 e 33, “Conteúdo” e “Texto”, preservação dos identificadores e parada diante de conflito com decisão ou código. Uma linha isolada pode omitir exceções. Ampliar até a seção completa ou o arquivo inteiro em caso de dúvida, somar o custo e rejeitar qualquer perda. Os números de linha valem só para o commit medido. A adoção depende de decisão do dono.

### 6.4. Conferência da redação candidata e da fila

Na base `812692f`, a [12a](estabilizacao-12a-inventario.md) contém 125 IDs distintos. A tabela da [13b](estabilizacao-13b-reducao.md) cobre diretamente 78, ao desdobrar grupos e o intervalo I-25 a I-27. O texto da 13b destaca 69 mais oito, mas a linha de I-45 inclui também C-05. Os outros 47 estão fora dessa tabela. A conferência abaixo separa o efeito da redação proposta da revisão histórica das obrigações.

| Alcance                                           | IDs                                                             | Conferência                                                                                                                                                                                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Abertura alterada (1)                             | I-01                                                            | A proposta preserva fonte única, direção da cópia, comando manual, aviso de sobrescrita, incorporação prévia das edições da cópia, mesmo commit, condições do pre-commit e verificação sem escrita. Conserva a precedência e o link da 12c. |
| Demais mapeados na 13b (77)                       | I-02–I-69, C-05, C-06, C-11, E-06, P-02, P-03, P-05, P-08, D-33 | A simulação preservou byte a byte todo o texto a partir de “Identidade e princípios” e a sequência de destinos dos links do arquivo.                                                                                                        |
| Contrato e etapas (21)                            | C-01–C-04, C-07–C-10, C-12–C-15, E-01–E-05, E-07–E-10           | Permanecem a fila, o [contrato](../../CONTRATO.md), o padrão E e as condições de execução, aprovação e encerramento.                                                                                                                        |
| Fila, rodada e plano (13)                         | Q-01–Q-03, R-01–R-06, P-01, P-04, P-06 e P-07                   | Permanecem a ordem, as pré-condições da rodada, a recuperação histórica e o protocolo de medição.                                                                                                                                           |
| Contribuição, decisões e regras transversais (13) | K-01–K-04, M-01, D-06, D-16, D-70, D-77, T-01–T-04              | Sem mudança no CONTRIBUTING, modelo do PR, decisões, formatos ou prompts sujeitos ao ciclo 05.                                                                                                                                              |

A comparação detecta mudanças nos gatilhos e nas fontes. O cumprimento em situações reais continua sujeito à análise da seção 5. A proposta está pronta para revisão do dono. A sincronização e os testes da alteração efetiva ficam para a mudança separada.

**Rastreabilidade.** Os 74 IDs distintos da [13c](estabilizacao-13c-rastreabilidade.md), incluindo 13a, 13b e 13c, correspondem aos 74 arquivos de `prompts/abertos/` e aparecem na mesma ordem na fila. A revisão das dependências dos blocos futuros mantém os marcos do ciclo 05.

**Concluídos da [13f](estabilizacao-13f-lista-definitiva.md).** Nos Markdown rastreados, excluindo concluídos, saídas e contexto de planejamento, a busca literal por `feitos/` seguido do nome do arquivo encontrou referências aos 14 concluídos da fila e aos 14 da rodada. Para 00, 06 e 07 da rodada, só apareceu o índice da Estabilização nesse recorte. Reavaliar esses três após a 14, conferindo também referências indiretas e recuperação pelo Git. Manter os demais enquanto citados e reavaliar E20 após o Prompt 3. Nenhuma retirada autorizada.

### 6.5. Cinco controles sujeitos a revisão

Propostas para decisão na 14c. As verificações indicadas como futuras são complementares. Nenhuma foi instalada nesta etapa.

| Controle e responsável técnico | Caso válido                                                                                      | Caso inválido                                                                   | Recomendação e limite                                                                                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| I-16 · ponta a ponta           | Corrigir a corrida no app, mantendo prazos e tentativas                                          | Aumentar o tempo de espera ou as tentativas para encobrir falha exclusiva da CI | Sinalizar aumentos no diff de testes e configuração. A revisão precisa relacionar a mudança à falha na CI.                                                                                                               |
| I-23 · interface               | Interpolar conteúdo do usuário na tag `html`                                                     | Concatenar o conteúdo a uma string atribuída a `innerHTML`                      | Propor regra de lint para operações diretas de HTML e testar os dois casos. Revisar também chamadas indiretas e o uso interno de `js/core/dom.js`.                                                                       |
| I-35 · formatos                | Corrigir um defeito mantendo o conjunto de formatos aceitos                                      | Acrescentar nova variante a `js/files/legacy.js`                                | Pedir revisão de todo diff desse arquivo com exemplos aceitos e rejeitados em `tests/legacy.test.js`. Bloquear qualquer edição também impediria correções legítimas.                                                     |
| I-42 e D-33 · privacidade      | Guardar no cache apenas arquivos do app e baixar o progresso em arquivo                          | Persistir progresso no navegador ou transmitir eventos de estudo                | Propor testes com dados sintéticos que observem gravações e saídas de rede. Separar recursos do app e fala autorizada. Revisar destinos e conteúdo, inclusive por bibliotecas.                                           |
| I-56 · revisão estrutural      | Comparar antes e depois fora do repositório e registrar só escopo, achados, limites e evidências | Publicar mapa ou delegar revisão sem autorização                                | Manter revisão humana da evidência. `scripts/docs-check.js` já confere a seção do CONTRIBUTING e rejeita diretórios reconhecidos de mapas. Isso não prova comparação, autorização ou ausência de mapas sob outros nomes. |

Ainda cabe ao dono decidir sobre os controles e as configurações externas apontadas na 14a. O estado atual do ruleset e do Notion não foi verificado nesta análise local.

### 6.6. Investigação do gasto nas sessões

Feita só com os registros existentes, extraindo localmente os campos necessários. Nenhuma sessão foi repetida e o experimento não mudou. Os bytes abaixo são do que as ferramentas devolveram, incluindo buscas e listagens, e não dos documentos lidos. Não são convertidos em tokens.

- **Contexto inicial e total.** No Claude, o contexto inicial é a primeira chamada (seção 5.3). O total que as ferramentas devolveram tem mediana de 15.969,5 para 17.701 bytes nos dez pares e de 18.381 para 10.783 bytes em C6–C10. No Codex, comandos e conector somam mediana de 8.446 para 23.697 bytes. Os prompts de sistema e as instruções carregadas automaticamente não aparecem em bytes nos registros.
- **Releituras observáveis.**
  - No Claude, só o C4 releu um arquivo pela ferramenta de leitura: FORMATO-CADERNO, em dois trechos, nas duas fases.
  - No Codex, as releituras do README no C3 antes e de `voice-consent.md` no C6 depois já estão na seção 5.2.
  - Leituras feitas por comandos de shell, com cortes e filtros, não permitem separar trechos repetidos.
- **Consultas amplas.**
  - No Codex C8, as respostas do conector do GitHub somam 439.356 e 338.707 bytes, a maior parte de todo o volume.
  - No Codex antes C9, foram 111.004 bytes.
  - No Claude, os maiores volumes são C4 (73.041 e 89.115 bytes), C9 (62.815 e 68.865) e C1 (cerca de 57 mil nas duas fases).
- **Saídas extensas.** No Claude, C4 e C9 passam de 7 mil tokens de saída nas duas fases. Parte delas segue as instruções globais do usuário, fora do projeto, com conferência e pedido de revisão externa.
- **Intervenções.** Nenhuma intervenção humana nas sessões. As perguntas de fechamento do Codex ficam fora das medidas dos cenários.
- **Indisponível.** Não há nos registros:
  - bytes e palavras dos documentos efetivamente lidos;
  - o inventário completo de releituras;
  - o custo faturado: só há a estimativa do cliente no Claude e nenhuma no Codex.

**Proposta, sem execução.**

1. Testar a leitura por seção em C6 e C10, com os trechos fixados na seção 6.3, e manter C1–C5 e C7–C9 como controles com o roteiro integral. Usar um commit fixo, as duas condições no mesmo dia e o mesmo ambiente registrado (versão, ferramentas, esforço e refs dos clones), com uma sessão nova por cenário, em sequência.
2. Conferir as exceções de cada caso pelos critérios da 6.3. No C10, exigir também a consulta à tabela de renumeração.
3. Voltar à fonte integral sempre que houver dúvida e somar esse custo.
4. Reordenar os dez totais e recalcular a mediana antes de qualquer conclusão.
5. Fixar antes de rodar a forma de cálculo pareada, os critérios de aceitação e as exclusões. C6 e C10 foram escolhidos depois de ver os resultados, o que traz risco de seleção e de regressão à média. Rodar as duas condições nos dez cenários, em ordem sorteada, e congelar o resto do repositório para que só as leituras mudem.
6. Isolar o gabarito já neste experimento. Rodar cada condição num snapshot sem `.git`, gerado do commit fixado, sem os arquivos com respostas esperadas (a linha de base da 12a e este relatório), e registrar a lista retirada. Manter a 12c e as demais fontes normativas. Sem `fetch`, sem conector do GitHub e sem acesso ao repositório remoto durante o lote. Depois de cada sessão, conferir nos registros se houve leitura de respostas esperadas. Se a retirada mudar o roteiro de leitura de algum cenário, usar tarefas novas cujas respostas não estejam no repositório.

**Para estudos futuros.**

- Fazer repetições por condição e cenário, em ordem sorteada. Definir o número pela variação observada numa rodada inicial: três repetições não garantem, sozinhas, a precisão necessária.
- Para isolar o efeito das instruções, comparar commits que diferem só nos arquivos em teste.
- Manter o gabarito fora do alcance dos agentes avaliados desde a preparação: clones sem as refs da comparação e sem atualização remota durante o lote, ou tarefas cujo roteiro não esteja no repositório.
- Medir o custo por entrega aprovada sem retrabalho. Sessões de plano não medem entregas implementadas: isso exige sessões que implementem, passem pelos checks e sejam aprovadas pelo dono.
