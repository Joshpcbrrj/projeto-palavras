# Estabilização 13e — Automação de versão e consulta local

Parte 13e da [Estabilização 13](https://github.com/Joshpcbrrj/projeto-palavras/blob/a81107186308226aa0e520815dce1e9ac0a28ea3/prompts/estabilizacao/feitos/13-consistencia.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md), "Ferramentas e limites". Testa a automação de versão e avalia a consulta local. Fecha a lacuna I-30 do [inventário](estabilizacao-12a-inventario.md): a conferência da versão não olhava o `package-lock.json` nem o CHANGELOG. Também cumpre P-05 e P-06. Os comandos e as regras estão no [CONTRIBUTING, "Nova versão"](../../../CONTRIBUTING.md#convenções-do-código).

## Referência

| Item             | Valor                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Base             | `main` em `52588e6` (merge do PR #142, Estabilização 13d)                                                                                                                      |
| Data             | 21/12/2026                                                                                                                                                                     |
| Escolhas do dono | Três comandos; conferência no check e na CI; tipo da subida por argumento explícito; protótipo descartável da consulta; navegação direta mantida, registrada como a Decisão 99 |
| Escopo           | Ferramentas, testes e documentação. Nenhum arquivo publicado do app muda: "Não lançado", sem versão (Decisão 62)                                                               |

## 1. Automação de versão

`scripts/version.js`, com `npm run version:check`, `version:plan` e `version:apply`. Nenhum dos três faz commit, tag, push ou publicação (P-05).

| Pedido do plano                                         | Onde                                                                                                                                      |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Conferência, simulação e aplicação explícitas           | `check`, `plan` e `apply`; o tipo (`patch`, `minor`, `major`) é sempre um argumento, e a branch só sugere                                 |
| Mostrar as diferenças antes de aplicar                  | `plan` imprime `arquivo:linha` com `-` e `+`, sem gravar; `apply` mostra as mesmas linhas ao gravar                                       |
| Preservar edições locais                                | Só os números e o título da seção mudam; o resto de cada arquivo é lido do disco e fica igual. Recusa, sem gravar, se os lugares divergem |
| Classificar pelos arquivos publicados (62)              | `index.html`, `manifest.json`, `sw.js` e a lista `APP_FILES`, lida do próprio `sw.js`                                                     |
| package.json, as duas linhas do lockfile, APP, SW       | Regras `version` e `lockfile`: exatamente duas linhas do projeto no `package-lock.json`; a versão das dependências não conta              |
| CHANGELOG                                               | Regra `changelog`: "Não lançado" no topo, a seção da versão logo depois; PR do app sem entradas pendentes; toda mudança com entrada       |
| Documentação isolada em "Não lançado"                   | Regra `docs-only`: sem arquivo publicado, a versão fica igual à da base                                                                   |
| Correção, funcionalidade, incompatível e inconsistência | Regra `bump`: um passo só a partir da base; pulo e descida reprovam e dizem as opções. A regra `base` acusa a branch atrás da `main`      |
| Release 32/33                                           | `--base origin/release/4.0.0`                                                                                                             |
| Sem rede                                                | Lê o disco e o git local. Sem a base (checkout raso da CI), confere só os cinco lugares e avisa                                           |

### Evidências

- `tests/version.test.js`: 37 casos em disco simulado, sem rede. Cobrem os três tipos de subida, a documentação isolada, a versão subida sem arquivo publicado, o pulo, a descida, o lockfile com uma linha só, a dependência com outro número, o CHANGELOG sem "Não lançado" ou sem seção, "Não lançado" cheio num PR do app, a mudança sem CHANGELOG, a edição local preservada, a aplicação repetida, a recusa sem gravar, a dica pela branch e o projeto real.
- No repositório, `npm run version:plan -- minor` mostra as seis linhas (uma em cada arquivo e duas no lockfile) e a seção nova do CHANGELOG, sem gravar.
- O teste de `tests/project.test.js` que conferia três lugares continua; o `version:check` soma o lockfile e o CHANGELOG.

## 2. Consulta local (Decisão 99)

O plano manda avaliar um protótipo só depois de organizar as fontes, o que as partes 12c a 13d fizeram. A consulta deveria responder por prompt, decisão, funcionalidade e tarefa. O protótipo foi descartável, rodou no scratchpad e não entrou no repositório. Ele indexou por títulos (e por itens numerados no DECISOES) os 203 documentos ativos, sem `prompts/feitos/`, num total de 2.475 seções em 58 ms. A cada consulta devolvia as três seções de maior pontuação.

**Navegação direta** é o que o roteiro das instruções manda ler, medido como na [linha de base da 12a](estabilizacao-12a-linha-de-base.md): arquivos inteiros, e do DECISOES o índice e a decisão.

| Tipo           | Consulta                             | Fonte esperada              | 3 primeiros | 1º  | Protótipo (bytes) | Direta (bytes) |
| -------------- | ------------------------------------ | --------------------------- | ----------- | --- | ----------------: | -------------: |
| Prompt         | "fluxo por conteudo etapa base"      | Prompt 3                    | sim         | sim |            11.863 |         53.683 |
| Prompt         | "editor markdown completo"           | Prompt 10                   | sim         | não |             5.640 |         48.048 |
| Decisão        | "vozes liberdade de escolha"         | Decisão 89                  | sim         | sim |             2.968 |         12.840 |
| Decisão        | "versao nova so quando o app muda"   | Decisão 62                  | sim         | sim |            33.382 |         13.011 |
| Funcionalidade | "consentimento de voz"               | `voice-consent.md`          | não         | não |             3.249 |         29.749 |
| Funcionalidade | "tema escuro"                        | `theme.md`                  | sim         | não |             2.743 |         29.206 |
| Tarefa         | "nova versao package-lock changelog" | CONTRIBUTING, "Nova versão" | não         | não |             3.273 |         23.118 |
| Tarefa         | "ponta a ponta falha so na CI"       | CONTRIBUTING, "Quando o…"   | sim         | sim |            38.787 |         23.118 |

| Medida                                                    | Protótipo                                                                  | Direta       |
| --------------------------------------------------------- | -------------------------------------------------------------------------- | ------------ |
| Fonte normativa entre os 3 primeiros                      | 6 de 8 (75%)                                                               | 8 de 8       |
| Fonte normativa em 1º                                     | 4 de 8 (50%)                                                               | —            |
| Bytes lidos, mediana (as falhas somam a navegação direta) | cerca de 19,1 KB                                                           | 26,2 KB      |
| Fonte superada ou não normativa entre os resultados       | sim                                                                        | não          |
| Manutenção                                                | script, testes e ajuste da pontuação; um mapa de fontes para ficar preciso | nenhuma nova |

Leitura dos números:

- A economia mediana é de cerca de 27%. Ela custa uma fonte errada em cada quatro consultas e, em duas, traz seções grandes que não são a norma (o PLANO-DE-MELHORIAS, com 30 KB).
- A consulta "nova versão" trouxe a Decisão 15, revogada pela 62. É o cenário C10 da linha de base (regra atual × histórica), justamente o que a navegação pelo índice "Decisões em vigor" evita.
- Ficar preciso exigiria um mapa "assunto → seção normativa", que repetiria a tabela de fontes da [12c](estabilizacao-12c-fontes-e-leituras.md). O plano proíbe essa duplicação.
- Os agentes já têm a busca no repositório. O protótipo não traz nada que ela, somada ao roteiro e aos índices, não alcance.

**Decisão 99:** a ferramenta não é adotada, e fica a navegação direta. Reavaliar só se as sessões reais da 14b mostrarem custo alto para localizar as regras.

## 3. Limites

- Na CI, o checkout raso não tem a `origin/main`: lá, o `version:check` confere os cinco lugares e o CHANGELOG, e a comparação com a base fica com o `npm run check` local, como no `test:patch`.
- A classificação entre correção, funcionalidade e incompatível é humana. O script confere só que a subida é de um passo.
- As medidas da consulta são estáticas, em bytes. Os tokens reais e as releituras ficam para as sessões da 14b, como na 12a.
