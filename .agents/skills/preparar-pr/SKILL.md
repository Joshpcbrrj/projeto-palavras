---
name: preparar-pr
description: Use when code or document changes in this repository are ready to become a pull request, when the owner asks to open, prepare or push a PR, or when the last part of a prompt is finished.
---

# Preparar PR

Ordem dos passos para levar uma mudança pronta até o PR. As regras ficam no [CONTRATO](../../../prompts/CONTRATO.md) e no [CONTRIBUTING](../../../CONTRIBUTING.md). Se esta skill divergir deles, valem os documentos.

## 1. Conhecer a mudança

- `git fetch origin main`, `git status` e `git diff --stat origin/main`. A branch não é a `main`, e tudo o que está nela pertence a este PR.
- Branch feita em cima de outra ainda sem merge: esperar o merge e rebasear na `main`. Antes disso, o `npm run version:check` acusa as entradas em "Não lançado".

## 2. Fechar o conteúdo

| Se a mudança…                              | Fazer                                                                                                                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| muda um arquivo publicado do app           | CHANGELOG em "Não lançado", conferir com `npm run version:plan -- <patch, minor ou major>` e gravar com `npm run version:apply -- <patch, minor ou major>`      |
| é só documentação, prompt ou ferramenta    | CHANGELOG em "Não lançado", sem versão                                                                                                                          |
| muda a estrutura do código                 | a comparação do antes e depois com o [Cartographer](../../../CONTRIBUTING.md#cartographer-e-revisões-estruturais); no PR, o recorte, os achados e as limitações |
| muda comportamento, dados ou arquitetura   | página em `docs/funcionalidades/`, ARQUITETURA e `FORMATO-*`                                                                                                    |
| conclui um prompt (a última parte)         | [apagar o prompt e trocar os links](../../../prompts/CONTRATO.md#prompt-executado-é-apagado-decisão-103), marcar `[x]` na fila e atualizar o diário do plano    |
| conclui uma parte que não é a última       | anotar o andamento no arquivo do prompt, que continua em `abertos/`                                                                                             |
| muda o `CLAUDE.md`                         | `npm run instructions:sync`                                                                                                                                     |
| acrescenta nota a um item de `DECISOES.md` | recuo de 5 espaços nos itens de três dígitos; com 4, o Prettier junta a nota ao parágrafo                                                                       |

## 3. Verificar

1. As partes do `npm run check` que não dependem entre si, ao mesmo tempo: `instructions:check`, `docs:check`, `version:check`, `lint`, `format:check` e `test:coverage`. Depois da cobertura, `test:patch`. Cada parte precisa terminar com código 0.
2. Depois da cobertura, para não disputar o processador: os testes de ponta a ponta das telas mexidas, pela [rotina antes do push](../../../CONTRIBUTING.md#antes-do-push). Usar o caminho `e2e/<arquivo>.spec.js`; um nome solto, como `home`, casa com o caminho da pasta e roda tudo.
3. `npm run epubcheck`, se mexeu no Caderno, no PDF ou no EPUB.
4. `npm run docs:impact`: atualizar cada documento apontado ou guardar a justificativa para o PR.
5. Com tela ou fluxo novo: depois do commit, a [revisão em contexto limpo](../../../prompts/CONTRATO.md) (contrato, item 7). Corrigir os achados reais com teste, repetir as verificações afetadas e guardar a contagem.

Falhou: parar, achar a causa e só seguir com a verificação passando.

## 4. Commit e texto do PR

- Não fazer commit enquanto os testes de navegador rodam: o pre-commit disputa o processador com eles e pode falhar pelo limite de tempo.
- Commit e título em inglês, `type: description`; no título, o prompt e a versão quando houver.
- Corpo em inglês, com todas as seções do [modelo](../../../.github/PULL_REQUEST_TEMPLATE.md), num arquivo fora do repositório.
- "Local evidence" só tem o que rodou nesta versão do código, com os números. O que não rodou aparece como não feito, com o motivo. Item da lista que não se aplica fica desmarcado, com o motivo.

## 5. Push e PR

- **Sem autorização para o push desta mudança:** parar aqui, mostrar o resumo e pedir.
- **Com autorização:** `git push -u origin <branch>` e `gh pr create --base main` (Prompts 32 e 33: `release/4.0.0`).
- Acompanhar `gh pr checks <número>` até o fim. Uma falha se investiga pelo job; no WebKit, seguir o [CONTRIBUTING](../../../CONTRIBUTING.md#quando-o-ponta-a-ponta-falha-só-na-ci-em-geral-no-webkit).
- Terminar com o link, os números e o que falta: o dono aprovar e mesclar. O comando do próximo prompt só vem depois do merge, pela skill `conferir-merge`.
