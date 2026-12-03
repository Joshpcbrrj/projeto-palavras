# CLAUDE.md — Aprendendo Palavras

PWA estático de estudo de palavras, frases e textos com áudio. Sem backend, sem conta e sem etapa de build. O conteúdo do usuário nunca sai do navegador. Documentação completa: `README.md`, `CONTRIBUTING.md`, `PLANO-DE-MELHORIAS.md` e `docs/ARQUITETURA.md`.

## Comandos

- `npm run dev`: servidor local (Vite) em http://localhost:5173.
- `npm test`: testes com Vitest (`tests/`).
- `npm run check`: lint, formatação e testes. É a validação padrão antes de qualquer commit ou PR.
- `npm run test:coverage`: testes com cobertura. A CI exige 95%.
- `npm run format` e `npm run lint:fix`: correções automáticas.
- Node.js 22 ou superior. O hook de pre-commit (Husky) roda `lint-staged` e `npm test`.

## Convenções de código

- ES modules nativos, com caminhos relativos e extensão `.js` nos imports.
- Nomes de funções, variáveis e arquivos em português, seguindo o código atual (`extrairPalavras`, `StudySession`). A troca para inglês foi aprovada (Fase Q do plano), mas só acontece na etapa do rebrand (Q2). Até lá, nomes novos continuam em português.
- Montar HTML com a template tag `html` de `js/core/dom.js`. Nunca montar HTML concatenando conteúdo do usuário.
- Lógica fora de `js/screens/`, para ser testável sem DOM.
- Estilos usando os tokens de `css/base.css` (`--superficie`, `--texto`, `--primaria`), para o tema escuro funcionar.
- Bibliotecas externas: versão fixa na URL em `js/config.js` (objeto `CDN`).

## Regras que todo PR precisa respeitar

- **Arquivos novos em `js/` ou `css/`:** adicionar à lista `ARQUIVOS_APP` do `sw.js`. Um teste verifica isso.
- **Nova versão:** mudar o número em `package.json`, `js/config.js` (`APP.versao`) e `sw.js` (`VERSAO`). Um teste confere se os três são iguais.
- **Nova CDN, API ou mudança no script de tema do `index.html`:** atualizar a Content-Security-Policy do `index.html`. Um teste confere o hash e as origens.
- **Intervalos de revisão:** usar `ETAPAS_REVISAO` de `js/config.js` (`[1, 3, 7, 14, 30, 60]`). Não criar outra escada.
- **Formato do PDF e do EPUB:** mudança incompatível exige nova versão do marcador, sem leitura da versão anterior nem migração. Não criar camada de compatibilidade nem estender `js/pdf/legacy.js`. Ver `docs/FORMATO-PDF.md`.
- **Dados do usuário:** nada de telemetria, nem salvar conteúdo ou progresso no site. Progresso só existe em arquivos que a pessoa baixa.
- **Offline:** não prometer funcionamento offline da aplicação nem do TTS. O site é online-first.
- **Documentação:** atualizar `docs/ARQUITETURA.md` e o formato correspondente quando mudar dados, arquivos exportados ou arquitetura.

## Fluxo de trabalho

- Criar branch a partir de `main` (ex.: `feat/export-epub`, `fix/...`, `docs/...`). Nunca commitar direto em `main`.
- Commits com mensagem curta no padrão `tipo: descrição` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`).
- Abrir PR preenchendo `.github/PULL_REQUEST_TEMPLATE.md`.
- Não fazer `push` sem autorização explícita.
- Antes de considerar uma tarefa concluída: `npm run check` passando, testes novos para o comportamento novo e verificação de que as funcionalidades anteriores continuam funcionando.

## Plano de trabalho

- Seguir `PLANO-DE-MELHORIAS.md`. Marcar `[x]` só o que foi comprovado por teste ou verificação; itens que dependem de aparelhos reais ou de decisão continuam `[ ]`.
- Não avançar para uma fase sem confirmar as pré-condições descritas no próprio plano.
- Antes de editar arquivos, apresentar um plano curto e aguardar aprovação, salvo instrução contrária explícita.
