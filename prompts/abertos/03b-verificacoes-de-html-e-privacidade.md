# PROMPT 3b — Verificações automáticas: HTML só pela tag `html` e nada guardado nem enviado

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Sem ciclo 05 depois.

## Objetivo

Duas proibições do projeto deixam de depender só da revisão: montar HTML com texto da pessoa (I-23) e guardar ou enviar dados dela (I-42 e D-33).

## Estado atual

- A [Estabilização 14c](../planejamento/saidas/estabilizacao-14c-relatorio.md#5-controles-sujeitos-a-revisão-d2) registrou os dois controles como "verificação a criar", com caso válido e inválido no mesmo PR.
- `js/core/dom.js` é o único lugar que deveria escrever `innerHTML`. Hoje também escrevem: `htmlElement` em `js/ui/openNotebooks/actions.js` e a volta do rótulo do botão em `js/ui/exportActions.js`. O `index.html` tem um aviso de falha de carregamento com texto fixo.
- O único uso de armazenamento é `js/services/storage.js`, que apaga chaves antigas de `localStorage`. O cache do app fica no `sw.js`.
- O `eslint.config.js` não tem regra para nenhum dos dois.

## Decisões

Valem 14c D2, 33 (A2), 54, 89 e 102. Aberta, para o quadro: levar os dois usos legítimos de `innerHTML` para funções de `js/core/dom.js` (recomendado; muda arquivo publicado e sobe a versão) ou aceitá-los como exceção com motivo.

## Requisitos

### I-23: HTML

- **Decidido:** regra do ESLint que acusa, fora de `js/core/dom.js`, a atribuição a `innerHTML` e `outerHTML`, `insertAdjacentHTML`, `document.write` e a criação direta do tipo de HTML seguro.
- **Decidido:** cada exceção fica numa lista curta, com o motivo ao lado.
- **Decidido:** um teste roda a regra sobre um exemplo válido (tag `html`) e exemplos inválidos (`innerHTML` e `insertAdjacentHTML` com texto concatenado).

### I-42 e D-33: privacidade

- **Decidido:** regra do ESLint que acusa `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` e `navigator.sendBeacon` em `js/`, com a exceção de `js/services/storage.js`, que só apaga.
- **Decidido:** teste de ponta a ponta com dados fictícios que percorre criar conteúdo com Nota, adicionar ao Caderno, estudar, baixar e reabrir. No fim:
  - os armazenamentos do navegador estão vazios, e o cache só tem arquivos do app e das bibliotecas;
  - nenhuma requisição leva o texto fictício no endereço, no cabeçalho ou no corpo;
  - os destinos são só a origem do site e as CDNs previstas.
- **Decidido:** a fala online autorizada (Decisão 89) é uma exceção explícita e separada: o teste confere que sem autorização não há saída, sem tratar a fala autorizada como violação.
- **Decidido:** prova de que o teste acusa: um caso grava um dado de propósito e outro envia um texto fictício a um destino falso interceptado, e os dois são detectados.

### Parar e perguntar

Qualquer uso encontrado que grave ou envie dado da pessoa. É defeito, vai num PR `fix/` próprio, antes deste.

## Testes e aceite

- `npm run check` com as regras novas e zero exceção sem motivo.
- O teste de ponta a ponta nos três navegadores; onde o navegador não permitir observar algo, dizer o quê.
- Aceite: retirar uma das proteções faz a verificação falhar, com a mensagem apontando o arquivo e a regra.

## Documentação

[CONTRIBUTING](../../CONTRIBUTING.md#testes) (o que cada regra acusa e como pedir uma exceção), [privacidade](../../docs/funcionalidades/privacy.md) e CHANGELOG. Com a versão nova só se algum arquivo publicado mudar.

## Rastreabilidade

ID novo da [Decisão 102](../../DECISOES.md); fecha a pendência de I-23, I-42 e D-33 da 14c. Critério da revisão de qualidade (Decisão 94): caso válido e inválido para cada controle, sem enfraquecer nenhum.

## Encerramento

Branch `test/html-and-privacy-guards`; commit `test: guard html templates and local-only data`. Depois do merge, o Prompt 4.
