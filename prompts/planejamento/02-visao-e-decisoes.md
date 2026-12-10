# PLANEJAMENTO 02 — Visão e decisões do dono do projeto

- [ ] Feito

```txt
Escopo: transformar a visão do Notion em decisões registradas. Nada de arquitetura detalhada (03) nem de prompts novos (04). Arquivos que este prompt grava: prompts/planejamento/saidas/02-decisoes.md, DECISOES.md e, se uma decisão mudar uma regra, CLAUDE.md.

Contexto: SkillHNotes (Decisão 47), desenvolvimento iterativo (Decisão 48). O prompt 01 gravou saidas/01-diagnostico.md. Os documentos 02, 03 e 04 do contexto são propostas, não requisitos.

Tarefa: Levar ao dono do projeto as escolhas que só ele pode fazer, uma por vez, e registrar as respostas.

## 1. Ler antes
CLAUDE.md, DECISOES.md, saidas/01-diagnostico.md, contexto/CONFLITOS-E-SOBREPOSICOES.md, os documentos 02, 03 e 04 do contexto e "Fontes e confiabilidade" no README do planejamento.

## 2. Pré-condições
saidas/01-diagnostico.md existe e está completo. Se faltar, parar e pedir o prompt 01.

## 3. Perguntas (uma por vez, com recomendação e consequência)
Usar a ferramenta de perguntas do Claude Code ou a skill superpowers:brainstorming para conduzir. O resultado vai para os arquivos deste prompt, não para docs/superpowers/, e não há commit na main.
Para cada item: o que a visão pede, o que a regra atual diz, as opções, a recomendação técnica (com base no 01) e o que cada opção custa.
- C2 Escopo: o app continua de estudo (Decisão 37, "cada funcionalidade precisa ajudar a aprender") ou passa a ser um caderno pessoal para qualquer finalidade? Há meio-termo (modalidades que servem ao estudo: poesia para decorar, música para praticar)?
- C3 Compatibilidade: manter a regra atual (sem migração até o formato final; Prompts 46, 47 e 65) ou mudá-la? Explicar que a visão pede compatibilidade e que a regra atual já prevê a leitura da versão anterior depois do formato final.
- C4 Imagens e conteúdo externo: só imagens que a pessoa abre do aparelho, ou também por URL (muda a Decisão 37 e a CSP)?
- C5 Persistência: continuar sem nada salvo no site, ou permitir algo local (histórico recente, biblioteca)? Mostrar o que muda na privacidade e no CLAUDE.md.
- C6 Mídias no Caderno: dentro do arquivo (tamanho) ou pacote com pasta de mídias (formato novo)?
- C7 Música: entra nesta rodada, fica para depois ou sai?
- C8 e demais conflitos que o 01 encontrou.
- C9 Versão do lançamento: o SkillHNotes sai como 4.0.0 (Decisões 21 e 34, branch release/4.0.0) ou o produto passa a se apresentar como "v1.0"? Separar a versão técnica (package.json, sw.js, CHANGELOG, um número por PR pela Decisão 15) do nome comercial, e mostrar o que muda no cache do sw.js e nos avisos de troca de versão se o número voltar.
- C10 Notion e repositório: depois das decisões, o Notion vira cópia do que o repositório decidiu (atualizado no ciclo 05, com autorização) ou continua sendo onde a visão nasce (e o contexto/ é atualizado a cada rodada)? Uma fonte só para cada coisa.
- Direção visual (documento 04): aprovar a paleta e o tom como base do redesign (Prompt 43), ajustar ou adiar.
- Prioridade: das funcionalidades novas do inventário (incluindo o que o 01 marcou como "só no Notion"), quais o dono quer primeiro. Antes de perguntar, montar uma tabela por ideia ou grupo de ideias parecidas: problema que resolve; origem (documento ou página); situação hoje (do 01); relação com a proposta central; dependências (decisões, modelo de dados, outros prompts); impacto na arquitetura; conflitos com outras ideias ou decisões; valor para quem usa; complexidade (baixa, média, alta, ou "não dá para estimar" e por quê; sem números inventados); e a classificação sugerida: fundamental, complementar, pode esperar, precisa de decisão maior ou fora do produto. Juntar ideias repetidas sem perder diferenças. Dizer se o conjunto tem uma direção clara ou está virando ferramentas soltas.

## 4. Registro
- Uma decisão nova por assunto em DECISOES.md, numeradas a partir da próxima livre (a 47 e a 48 já existem), no estilo das anteriores (data, o que foi decidido, por quê, prompts afetados).
- Se uma decisão mudar uma regra do CLAUDE.md (Filosofia, Formatos, Dados do usuário, CSP), atualizar a regra no mesmo PR.
- Marcar no CONFLITOS-E-SOBREPOSICOES.md cada conflito como resolvido, com o número da decisão.
- Gravar saidas/02-decisoes.md: a tabela de ideias com a decisão de cada uma, a lista das decisões, o que ficou adiado e por quê, e o que o prompt 03 precisa saber.

## Validação
`npm run check`. Toda linha de CONFLITOS-E-SOBREPOSICOES.md está resolvida ou marcada como adiada, com motivo.

## Git
- Branch: `docs/planejamento-diagnostico-e-decisoes` (a mesma do 01).
- Versão: subir o terceiro número (package.json, package-lock.json, js/config.js, sw.js) e entrada no CHANGELOG.
- Commits: `docs: add planning diagnosis` (saidas/01) e `docs: record product decisions for the new vision`.
- Marcar "Feito" no 01 e no 02 e na lista do prompts/planejamento/README.md. Abrir PR com o template. Não fazer push sem autorização.

## Relatório final
Decisões tomadas (com números), itens adiados e perguntas que ficaram para o 03.
```
