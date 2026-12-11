# PLANEJAMENTO 04 — Primeiras etapas: escrever os prompts E01 a E03

- [x] Feito

```txt
Escopo: escolher e escrever só as próximas 2 ou 3 etapas pequenas de implementação e encaixá-las na fila. Não escrever prompts para o horizonte inteiro nem renumerar a fila 14–89. Arquivos que este prompt grava: prompts/E01-*.md a E03-*.md, prompts/README.md, PLANO-EVOLUCAO.md, os prompts existentes diretamente afetados (por exemplo, 43 e 46) e prompts/planejamento/saidas/04-etapas.md.

Contexto: SkillHNotes (Decisão 47), desenvolvimento iterativo (Decisão 48). O 03 criou o PLANO-EVOLUCAO.md na mesma branch. Este prompt cobre as seções H, K, L e N do 05 do Notion, com uma diferença: a fila não é reescrita de uma vez; cada ciclo (prompt 05) detalha as etapas seguintes.

Tarefa: Definir as primeiras etapas, escrever seus prompts e ajustar só o que elas tocam na fila existente.

## 1. Ler antes
CLAUDE.md, DECISOES.md, PLANO-EVOLUCAO.md, saidas/01 a 03, prompts/README.md e um prompt da fila como modelo de formato (por exemplo, prompts/feitos/14-palavras-repetidas-entre-licoes-do-caderno.md).

## 2. Escolher as etapas
Critérios, nesta ordem:
1. Dependência: o que outras etapas precisam (em geral, o modelo de dados que precisa entrar antes do Prompt 46).
2. Tamanho: cada etapa cabe num PR revisável, entrega algo testável e deixa o app funcionando.
3. Aprendizado: a primeira etapa deve testar a hipótese mais arriscada da arquitetura com o menor esforço.
4. Valor para quem estuda.
Recomendar onde cada etapa entra na ordem (antes do 14, entre prompts existentes, antes do 43 ou do 46) e por quê. Apresentar a escolha e aguardar aprovação antes de escrever os arquivos.

## 3. Escrever os prompts (depois da aprovação)
- Arquivos prompts/E01-nome.md, E02-nome.md, E03-nome.md, no formato da fila: título, caixa "- [ ] Feito" e bloco txt com Escopo (o que fica de fora), Contexto (decisões), Tarefa, Levantamento antes de editar (arquivos e funções reais), regras, textos nos 8 idiomas, testes (os dois lados de cada condição), documentação, Validação (`npm run check` e o que conferir no navegador), Git (branch, commit, versão) e Relatório final.
- Contexto de cada E0N: origem rastreável (ideia do contexto ou do Notion, decisão de DECISOES.md e os prompts antigos que ele substitui, ajusta ou de que depende) e critérios de aceitação que se conferem com um teste ou no navegador.
- Paradas: cada E0N diz quando parar e perguntar (decisão que não está em DECISOES.md, limitação de arquitetura, mudança no formato fora do previsto) e que ideia nova vai para o relatório, sem aumentar o escopo.
- Tamanho proporcional à tarefa (Guia de Padrões, no README do planejamento): sem seções vazias só para cumprir o formato.
- Cada prompt termina pedindo o ciclo: "Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md".
- Ferramentas nos prompts de implementação: superpowers:test-driven-development e verification-before-completion; subagentes só para levantamento amplo; nada de /cartographer:audit.

## 4. Encaixar na fila
- prompts/README.md: inserir E01 a E03 na lista "Ordem" na posição aprovada e explicar a série E no texto do topo (a posição na lista é a ordem; a série E nasce do planejamento iterativo).
- Ajustar só os prompts existentes que as etapas tocam (por exemplo, o 43 recebe a direção visual do 03; o 46 recebe os campos do modelo de dados). Cada ajuste vai para a seção "Mudanças na fila" do relatório.
- PLANO-EVOLUCAO.md: preencher "Próximas etapas" com E01 a E03 e atualizar o "Horizonte".

## 5. Critérios gerais de conclusão de uma etapa
Escrever no PLANO-EVOLUCAO.md: `npm run check` passa; cobertura não cai; o app continua abrindo os Cadernos que deveria abrir; conferência no navegador (claro, escuro, celular); documentação e formato atualizados; aprendizado registrado no ciclo 05.

## Validação
`npm run check`. Cada E0N cita arquivos e funções que existem (conferir com Grep). A lista do README não tem número repetido nem link quebrado.

## Git
- Branch: `docs/planejamento-arquitetura-e-etapas` (a mesma do 03). Versão: terceiro número, entrada no CHANGELOG.
- Commit: `docs: write the first iterative stage prompts`.
- Marcar "Feito" no 03 e no 04 e na lista do prompts/planejamento/README.md. Abrir PR com o template. Não fazer push sem autorização.

## Relatório final
Etapas escolhidas e por quê, posição na fila, prompts existentes ajustados, decisões pendentes.
```
