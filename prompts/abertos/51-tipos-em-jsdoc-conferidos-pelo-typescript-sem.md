# PROMPT 51 — Tipos em JSDoc conferidos pelo TypeScript, sem build

**Critério da revisão de qualidade (Decisão 94)** — Aproveitar JSDoc local já existente. Definir a checagem gradual sem alterar o carregamento do site.

- [ ] Feito

```txt
Escopo: anotar tipos e conferir na CI, sem mudar o comportamento nem os arquivos servidos. Fica fora: converter arquivos para .ts.

Contexto: Projeto SkillHNotes. Decisões A4 e A8. O app não tem etapa de build: o GitHub Pages serve a raiz da main. Os formatos têm JSON Schema desde o Prompt 31. Os módulos puros (formatos, Caderno, revisão, progresso, porta de plataforma) são o núcleo compartilhado entre o site e a extensão.

Tarefa: Descrever os tipos dos módulos puros em JSDoc e fazer o TypeScript conferir esses tipos no `npm run check` e na CI.

## 1. Levantamento antes de editar
- Ler os módulos puros, js/platform/, o tsconfig ou jsconfig, se existir, o eslint.config.js, o npm run check e o workflow da CI.
- Medir quantos erros o TypeScript aponta com `checkJs` ligado em cada pasta. Propor a ordem (do mais usado ao menos usado) e o nível de rigor inicial. Apresentar o plano e aguardar aprovação.

## 2. Configuração
- TypeScript só como dependência de desenvolvimento. tsconfig.json com `allowJs`, `checkJs`, `noEmit`, módulos ES e a lista de arquivos conferidos, que cresce aos poucos.
- Tipos compartilhados (Caderno, lição, item, progresso, pacote, porta de plataforma) em typedefs JSDoc num arquivo fora de js/ e css/ (por exemplo, types/), para não entrar em ARQUIVOS_APP. Cada typedef cita o schema correspondente do Prompt 31.
- Script `typecheck` no package.json, chamado pelo `npm run check` e pela CI.

## 3. Anotar
- Módulos puros primeiro: formatos e validação, Caderno, revisão, progresso, porta de plataforma. As telas ficam para depois.
- Erro de tipo que revela defeito real vira PR fix/... próprio, salvo se bloquear este prompt. Nenhuma mudança de comportamento aqui.
- Sem `any` novo sem comentário que justifique.

## 4. Documentação e testes
- contributing.md (três idiomas): como escrever os tipos e rodar a conferência. CHANGELOG com a versão nova. Marcar no plano.
- Testes: os existentes continuam passando sem mudança; o typecheck falha num caso de exemplo (tipo errado proposital num arquivo de teste fora do app).

## Validação
`npm run check` (com o typecheck). Conferir que nenhum arquivo servido mudou além dos comentários JSDoc e que o site abre igual.

## Git
- Branch: `refactor/tipos-jsdoc`.
- Commit: `refactor: type-check pure modules with JSDoc and TypeScript`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Arquivos conferidos, erros encontrados e corrigidos, defeitos levados a PRs próprios, o que falta anotar e limitações.
```
