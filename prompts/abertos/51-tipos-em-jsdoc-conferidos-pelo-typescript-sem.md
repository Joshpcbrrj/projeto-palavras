# PROMPT 51 — Tipos em JSDoc conferidos pelo TypeScript, sem build

- [ ] Feito

Segue o [contrato](../CONTRATO.md).

## Objetivo

Erros de tipo nos módulos puros aparecem no `npm run check` e na CI, sem mudar o que o site serve.

## Estado atual

O app não tem build, e o GitHub Pages serve a raiz da `main`. Muitos módulos de `js/study/`, `js/contracts/` e `js/core/` já têm JSDoc local, sem conferência. Os formatos têm JSON Schema desde o Prompt 31.

## Pré-condições e dependências

Depende dos Prompts 31 e 50.

## Decisões

Valem 33 (A4 e A8) e 100(c). Abertas, para o quadro, com a medição de quantos erros o TypeScript aponta em cada pasta:

- a ordem das pastas e o rigor inicial;
- o lugar dos tipos compartilhados.

## Escopo e exclusões

**Entra:** a configuração, os tipos compartilhados e a anotação dos módulos puros (contratos, Caderno, revisão e progresso).

**Fica para depois:** as telas e a porta de plataforma, que nasce no Prompt 43 já com tipos. **Fora:** arquivos `.ts` no app e qualquer mudança de comportamento.

## Requisitos

- **Decidido (A4, A8):** TypeScript só como dependência de desenvolvimento, com `allowJs`, `checkJs` e `noEmit`. A lista de arquivos conferidos cresce aos poucos.
- **Decidido:** aproveitar o JSDoc que já existe. Os tipos compartilhados ficam fora de `js/` e `css/`, para não entrar em `APP_FILES`, e cada um cita o schema dele.
- **Decidido:** o script `typecheck` entra no `npm run check` e na CI.
- **Decidido:** nenhum `any` novo sem comentário com o motivo. Nenhuma regra afrouxada para a contagem baixar.
- **Decidido:** erro que revela defeito real vira PR `fix/` próprio, salvo se bloquear este.
- **Parar e perguntar:** mudança de código que não seja comentário; tempo do `npm run check` acima do que o plano fixar.

## Testes e aceite

- Os testes atuais passam sem mudança.
- Um arquivo de exemplo, fora do app, com um tipo errado de propósito, faz o `typecheck` falhar; o corrigido passa.
- Os arquivos servidos mudam só nos comentários, conferido pelo diff, e o site abre igual.
- **Aceite:** a lista de arquivos conferidos e a dos que faltam ficam registradas, com zero erro nos primeiros.

## Documentação

O guia de contribuição nos idiomas em vigor (como escrever os tipos e rodar a conferência), o PLANO-APRENDIZAGEM e o CHANGELOG. Com arquivo publicado alterado, a versão sobe pelo `npm run version:plan`.

## Rastreabilidade

ID 51 da matriz. Critério da revisão de qualidade (Decisão 94): aproveitar o JSDoc existente, com checagem gradual e sem mudar o carregamento do site.

## Encerramento

Branch `refactor/jsdoc-types`; commit `refactor: type-check pure modules with JSDoc and TypeScript`. Depois do merge, o Prompt 52.
