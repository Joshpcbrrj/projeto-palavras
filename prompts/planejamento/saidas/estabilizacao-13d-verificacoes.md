# Estabilização 13d — Verificações automáticas dos documentos

Parte 13d da [Estabilização 13](https://github.com/Joshpcbrrj/projeto-palavras/blob/a81107186308226aa0e520815dce1e9ac0a28ea3/prompts/estabilizacao/feitos/13-consistencia.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md). Integra ao `npm run check` as verificações rápidas e determinísticas pedidas pela 13 e deixadas para cá pela [13a](estabilizacao-13a-contrato-e-divergencias.md), pela [13b](estabilizacao-13b-reducao.md) e pela [13c](estabilizacao-13c-rastreabilidade.md). As regras, os comandos e as exceções estão no [CONTRIBUTING, "Conferência dos documentos"](../../../CONTRIBUTING.md#conferência-dos-documentos).

## Referência

| Item             | Valor                                                                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base             | `main` em `0783964` (merge do PR #141, Decisão 98)                                                                                                                                          |
| Data             | 20/12/2026                                                                                                                                                                                  |
| Escolhas do dono | D1 modelo do PR e CI; D2 avisos de sentido só nas linhas novas; D3 exceções num arquivo central, com motivo; D4 dependências pela frase "Depende do(s) Prompt(s) …" (todas as recomendadas) |
| Escopo           | Ferramentas, testes e documentação. Nenhum arquivo publicado do app muda: "Não lançado", sem versão (Decisão 62)                                                                            |

## 1. O que a 13 pedia e onde ficou

| Pedido da 13                                             | Onde                                                                                            |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Links, âncoras, ausências e arquivos movidos             | Regras `link` e `anchor`, com o caminho novo sugerido entre `abertos/` e `feitos/`              |
| Referências verificáveis a código e testes               | Regra `code-path`, nos documentos do estado atual                                               |
| Órfãos, índice e pastas                                  | Regra `orphan`: índice das funcionalidades, fila, rastreabilidade e tabela da rodada            |
| IDs ativos por fila e mesmo número em filas distintas    | Regra `id`, nas duas filas (principal e Estabilização), com a caixa "Feito" conferida           |
| Dependências e ciclos indevidos                          | Regra `dependency`                                                                              |
| Instruções sincronizadas                                 | Regra `instructions`, além do `instructions:check`; os dois rodam agora também na CI            |
| Release 32/33                                            | Regra `release`                                                                                 |
| Contratos dos prompts                                    | Regra `prompt-contract`: caixa "Feito" e critério da Decisão 94                                 |
| Orientação local de mapas, sem alterar a skill global    | Regra `cartographer`                                                                            |
| Impacto por arquivos alterados e revisão explícita no PR | `npm run docs:impact` e a seção "Documentation impact", exigida pelo workflow `docs-impact.yml` |
| Exemplos futuros do 36 e histórico                       | `scripts/docs-check/exceptions.json` (três exemplos do 36) e a lista do registro histórico      |
| Falha legível e sucesso sem rede                         | `arquivo:linha [regra] trecho — o que fazer`; testes com disco temporário, sem rede             |

## 2. Medidas

- 258 documentos, 1.558 links relativos, 74 IDs abertos (iguais na fila e na tabela) e 27 dependências conferidas em cerca de 0,6 s.
- Antes das regras, nenhum link ou âncora quebrada. A regra `code-path` acusou os três exemplos futuros do Prompt 36, registrados como exceção.
- Testes: `tests/docs-check.test.js` e `tests/docs-impact.test.js`, com casos válidos e inválidos de cada regra, o histórico, o arquivo movido, o mesmo número em filas distintas, os exemplos do 36, as exceções sem motivo ou sem uso e o texto do PR.

## 3. Conferências de sentido nos documentos ativos

- **13c:** o modelo e a rastreabilidade seguem valendo; a regra `id` confere a tabela da seção 5 contra a fila.
- **Conteúdo e Texto:** as páginas de funcionalidade citavam títulos antigos do FORMATO-CADERNO ("Editar uma lição", "Revisar uma lição" e outros) e mensagens que o app já não mostra ("Como foi a revisão desta lição?", "Esta lição não está no Caderno." e outras). Agora seguem os títulos e o texto real do app. Continuam com "lição" de propósito: o rótulo antigo que a recuperação lê até o Prompt 33, o texto da FILOSOFIA-DO-APP (referência, revista pelo dono no fim) e os prompts abertos, que mudam o vocabulário quando o ciclo 05 os reescreve (contrato, item 3).
- **Vozes e uso sem rede:** as menções nos documentos ativos (README, SECURITY, instruções, ARQUITETURA e páginas de voz e instalação) dizem os limites das Decisões 54 e 89 sem prometer uso sem rede.

## 4. Limites

- As dependências escritas de outra forma (por exemplo, "depois do 13a") não são lidas; a reescrita pelo modelo, nos ciclos 05, padroniza a frase.
- O `docs:impact` sugere; não decide se há impacto. Quem abre o PR responde na seção, e a CI só confere que ela foi preenchida.
- O workflow novo ("Impacto nos documentos") não entra no ruleset sozinho: incluí-lo como verificação obrigatória é escolha do dono.
