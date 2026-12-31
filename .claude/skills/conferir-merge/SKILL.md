---
name: conferir-merge
description: Use when the owner says a pull request of this repository was merged, or when a prompt is being closed and the next step or the command for the next session is needed.
---

# Conferir merge e encerrar

Confere um merge e diz o próximo passo. As regras ficam no [CONTRATO, "Encerramento e conferência após o merge"](../../../prompts/CONTRATO.md#encerramento-e-conferência-após-o-merge). Se esta skill divergir dele, vale o contrato.

## 1. Conferir

1. `git status`: com mudanças sem commit, parar e avisar antes de trocar de branch.
2. `gh pr view <número> --json state,mergeCommit,statusCheckRollup`: o estado é `MERGED` e os checks passaram.
3. `git switch main`, `git pull --ff-only` e `git merge-base --is-ancestor <SHA do merge> HEAD`: a `main` local contém o merge.
4. `git merge-base --is-ancestor <SHA>^1 <SHA>^2`:
   - **sem erro:** a branch estava em dia. Esperar só o deploy do Pages.
   - **com erro:** a `main` tinha avançado. Acompanhar os workflows desse commit até o fim.
5. `npm run status:dev`: resume o PR, os checks, o deploy, os PRs abertos e a fila.

Não repetir os testes locais. Um check que falhou ou não apareceu se investiga antes de confirmar.

## 2. Achar o próximo passo

O `status:dev` só lê o primeiro prompt aberto da fila. Conferir na ordem, e o primeiro que se aplica é o próximo passo:

1. Trabalho já aprovado que esperava este merge, como um segundo PR.
2. Outra parte do mesmo prompt: o arquivo ainda está em `prompts/abertos/`.
3. Ciclo 05: o merge fechou a última parte de uma etapa do Bloco B, ou a fila chega a outro bloco. A linha do prompt na [fila](../../../prompts/README.md#ordem) diz quando não há ciclo.
4. O primeiro item `[ ]` da fila, inclusive os que não têm arquivo de prompt.

## 3. Encerrar

A resposta tem, nesta ordem:

- O merge: PR, commit, checks e deploy, com o que ainda está pendente.
- O que o dono ainda precisa fazer ou decidir, se houver.
- O próximo passo e, por último, o comando para copiar:

```txt
Execute o prompt prompts/abertos/NN-nome.md
```

No ciclo 05, o comando cita o arquivo do ciclo, a etapa e os PRs dela. O caminho do comando precisa existir na `main`.

Parar aqui: o próximo prompt começa só quando o dono pedir. A exceção é o trabalho do item 1 do passo 2, já autorizado.
