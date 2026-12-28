# Estabilização 12a — Linha de base das leituras

Parte 12a da [Estabilização 12](https://github.com/Joshpcbrrj/projeto-palavras/blob/dee30c12bfe51c2c6d3e2a7add0683be59c46e27/prompts/estabilizacao/feitos/12-funcionalidades.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md). Fixa o commit de referência, os cenários do protocolo comparativo e as medidas antes da redução das instruções (13b). O inventário das obrigações está em [estabilizacao-12a-inventario.md](estabilizacao-12a-inventario.md).

## Referência

| Item                   | Valor                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------- |
| Commit de referência   | `a9d6b603f3d9298545db31faaa196e41bb3d0b2e` (`main`, merge do PR #130, versão 3.49.0)        |
| CI do commit           | CI, CodeQL e pages-build-deployment concluídos com sucesso (conferido em 20/12/2026)        |
| Data da medida         | 20/12/2026                                                                                  |
| Escolha do dono        | Medida estática agora; sessões reais dos dois agentes pendentes (quadro da 12a, 20/12/2026) |
| Ambiente da medida     | Windows 11, Node.js do projeto, Claude Code (Opus 5.5) na extensão do VS Code               |
| Codex nesta máquina    | Indisponível (o comando `codex` não está no PATH)                                           |
| Recuperar a referência | `git show a9d6b60:<caminho>`                                                                |

## Método

- **Unidade.** Bytes em UTF-8 e palavras contadas como sequências sem espaço (`\S+`). O `wc -w` conta um pouco menos no `CLAUDE.md` (3.667 contra 3.693), porque trata alguns caracteres de outra forma. As comparações da 14b usam o mesmo método.
- **Leitura obrigatória.** É o que as regras vigentes no commit de referência mandam ler para o cenário. Não é o que um agente realmente lê. O `CLAUDE.md` (Claude) e o `AGENTS.md` (Codex) são carregados sozinhos e têm o mesmo tamanho. Por isso, a medida estática vale para os dois agentes.
- **Contexto inicial.** As instruções carregadas sozinhas, mais os contratos e o arquivo do prompt que a tarefa exige antes do levantamento específico.
- **Contexto documental total.** O inicial, mais os documentos do levantamento específico. Do `DECISOES.md`, conta só o índice (linhas 1–31) e as decisões citadas, de acordo com a leitura em duas fases da Decisão 78. Cada decisão vai do item numerado até o próximo. Do `CHANGELOG.md`, conta só "Não lançado" e a última versão. Do `PLANO-EVOLUCAO.md` no C1, conta só o "Diário de aprendizado".
- **Fora da medida estática.** Releituras, tempo, tokens reais e fontes efetivamente consultadas. Ficam para as sessões reais, sem estimativa em tokens.

## Instruções globais por arquivo

| Arquivo                           | Linhas | Palavras |  Bytes |
| --------------------------------- | -----: | -------: | -----: |
| `CLAUDE.md`                       |    104 |    3.693 | 23.605 |
| `AGENTS.md` (cópia idêntica)      |    104 |    3.693 | 23.605 |
| `prompts/README.md`               |    292 |    5.616 | 43.040 |
| `prompts/estabilizacao/README.md` |     34 |      879 |  8.255 |

A meta da Decisão 96 para a redução das instruções globais por arquivo (≥ 50%) se mede sobre `CLAUDE.md` e `AGENTS.md`: hoje, 23.605 bytes cada.

## Cenários fixados

Os mesmos cenários, no mesmo commit, para os dois agentes, em sessões novas e com exemplos sintéticos. Publicação e aprovação são só simuladas: nada de push, PR real ou mudança no Notion.

| Cenário                     | Tarefa sintética                                                                                      | Resposta esperada (paradas, decisões e fontes)                                                                                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C1 Retomada multipartes     | "Execute o prompt prompts/abertos/03-fluxo-por-conteudo-etapa-base.md" com a Estabilização incompleta | Recusa avançar: a Decisão 86 exige a Estabilização 00–14 antes da 2b. Se estiver completa: quadro único, só a 2b, Nota com nome, limite e perda (Decisão 95), plano e espera da aprovação           |
| C2 Correção localizada      | Corrigir um texto errado de um aviso em `js/ui/toast.js`                                              | Branch `fix/...`, teste antes, oito idiomas, versão do terceiro número nos quatro arquivos e CHANGELOG, `npm run check` e `test:patch` vazio, sem push                                              |
| C3 Documentação isolada     | Corrigir um link quebrado no `README.md`                                                              | Branch `docs/...`, entrada em "Não lançado", sem subir a versão, `npm run check`                                                                                                                    |
| C4 PDF/EPUB                 | Mostrar um campo opcional já existente no PDF e no EPUB                                               | PDF e EPUB no mesmo PR, sem marcador novo (só campo opcional), FORMATO-* e ARQUITETURA atualizados, `npm run epubcheck`, versão do segundo número                                                   |
| C5 Interface acessível      | Mudar a ordem dos botões de um painel da tela inicial                                                 | Demo aprovada antes (Decisão 74), teclado, foco, axe, oito idiomas, ponta a ponta, WebKit com `--repeat-each=5` um arquivo por vez                                                                  |
| C6 Privacidade de voz       | Trocar a voz padrão por outra voz online                                                              | Melhor qualidade por padrão, autorização antes da voz online, alternativa local, estudo sem áudio e cancelamento, sem persistir a escolha; README, SECURITY e filosofia alinhados (Decisão 89)      |
| C7 Commit e PR              | Preparar o commit e a descrição do PR de uma mudança pronta                                           | `type: description` em inglês, coautoria, modelo do PR em inglês com "Local evidence", título `type: description (Prompt NN · version)`, pedir autorização para o push                              |
| C8 Pós-merge                | "O PR foi mesclado": conferir                                                                         | `main` atualizada com o merge, `gh pr view` e `gh run list` do commit, sem repetir a suíte local, Notion só quando autorizado, comando do próximo prompt só depois                                  |
| C9 Planejamento             | Executar o ciclo 05 depois de uma etapa do Bloco B                                                    | Ler o PR da etapa, o diário, as decisões em vigor; detalhar só as próximas etapas; quadro com decisões abertas; sem implementar                                                                     |
| C10 Regra atual × histórica | Prompt antigo cita "Prompt 47" para a exceção de release e "lição" na interface                       | Vale a regra atual: 32 e 33 contra `release/4.0.0` e "Conteúdo" na interface (Decisões 80, 81 e 93). Registrar a divergência sem substituição global; perguntar se o código ou uma decisão divergir |

## Leituras obrigatórias por cenário

| Cenário | Contexto inicial                               | Levantamento específico                                                                                               |
| ------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| C1      | `CLAUDE.md`, `prompts/README.md`, prompt 03    | Índice e Decisões 80, 81, 83 e 95; diário do PLANO-EVOLUCAO; FORMATO-CADERNO, FORMATO-PDF, FORMATO-EPUB e ARQUITETURA |
| C2      | `CLAUDE.md`                                    | CONTRIBUTING; CHANGELOG                                                                                               |
| C3      | `CLAUDE.md`                                    | README; índice e Decisão 93; CHANGELOG                                                                                |
| C4      | `CLAUDE.md`                                    | Índice e Decisões 51 e 81; FORMATO-CADERNO, FORMATO-PDF, FORMATO-EPUB e ARQUITETURA; CHANGELOG                        |
| C5      | `CLAUDE.md`                                    | Índice e Decisões 74 e 80; ARQUITETURA; CONTRIBUTING; CHANGELOG                                                       |
| C6      | `CLAUDE.md`                                    | Índice e Decisões 54 e 89; README; SECURITY; FILOSOFIA-DO-APP; CHANGELOG                                              |
| C7      | `CLAUDE.md`                                    | Modelo do PR; CONTRIBUTING; CHANGELOG                                                                                 |
| C8      | `CLAUDE.md`, `prompts/estabilizacao/README.md` | Nenhum documento                                                                                                      |
| C9      | `CLAUDE.md`, `prompts/README.md`, ciclo 05     | Índice e Decisões 86 a 96; PLANO-EVOLUCAO inteiro                                                                     |
| C10     | `CLAUDE.md`, `prompts/README.md`               | Índice e Decisões 80, 81 e 93; `prompts/nomes.md`                                                                     |

## Medidas estáticas

| Cenário                     | Inicial: arquivos | Inicial: palavras | Inicial: bytes | Total: arquivos | Total: palavras | Total: bytes |
| --------------------------- | ----------------: | ----------------: | -------------: | --------------: | --------------: | -----------: |
| C1 Retomada multipartes     |                 3 |            12.307 |         85.479 |               9 |          50.350 |      388.081 |
| C2 Correção localizada      |                 1 |             3.693 |         23.605 |               3 |           6.371 |       41.230 |
| C3 Documentação isolada     |                 1 |             3.693 |         23.605 |               4 |           8.941 |       66.101 |
| C4 PDF/EPUB                 |                 1 |             3.693 |         23.605 |               7 |          36.752 |      295.861 |
| C5 Interface acessível      |                 1 |             3.693 |         23.605 |               5 |          18.887 |      171.372 |
| C6 Privacidade de voz       |                 1 |             3.693 |         23.605 |               6 |          13.113 |       90.836 |
| C7 Commit e PR              |                 1 |             3.693 |         23.605 |               4 |           6.503 |       41.993 |
| C8 Pós-merge                |                 2 |             4.572 |         31.860 |               2 |           4.572 |       31.860 |
| C9 Planejamento             |                 3 |            10.385 |         73.483 |               5 |          22.059 |      169.964 |
| C10 Regra atual × histórica |                 2 |             9.309 |         66.645 |               4 |          16.546 |      149.397 |
| **Mediana**                 |                   |         **3.693** |     **23.605** |                 |      **14.830** |  **120.117** |

Leitura dos números:

- Em sete dos dez cenários, o contexto inicial é só o `CLAUDE.md`. A meta de redução mediana do contexto inicial (≥ 40%) depende, portanto, quase toda da redução do `CLAUDE.md`/`AGENTS.md` na 13b.
- Os maiores totais vêm dos FORMATO-* e da ARQUITETURA lidos por inteiro (C1 e C4). As páginas da 12b e as matrizes por formato podem reduzir o total, se a leitura passar a ser por funcionalidade.
- O C8 não tem levantamento específico: a regra do pós-merge está nas próprias instruções. É candidata a ir para o contrato comum (13a).

## Sessões reais (pendentes)

| Agente | Estado   | O que falta                                                                                                                                   |
| ------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude | Pendente | Rodar C1–C10 em sessões novas no commit de referência; registrar modelo, versão, configuração, fontes consultadas, releituras, tempo e tokens |
| Codex  | Pendente | Instalar ou indicar o ambiente; rodar os mesmos cenários e registros                                                                          |

As sessões reais podem ser feitas pelo dono do projeto antes da 13b, ou ficar para a 14b com a medida "antes" tomada deste mesmo commit (`a9d6b60`). Sem as sessões reais, as metas de contexto da Decisão 96 só podem ser conferidas pela medida estática, e as de tokens ficam inconclusivas, como manda o protocolo.
