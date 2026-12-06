# PROMPT 23 — Bibliotecas de PDF e piso de navegadores (Fase S)

- [ ] Feito

```txt
Escopo: atualizar o pdf.js e registrar o piso de navegadores, sem desenhar páginas. Fica para depois: visualizador (25).

Contexto: Projeto "Aprendendo Palavras". Fase S do PLANO-DE-MELHORIAS.md. S0 já foi feito (PR #24, levado à main pelo PR #26). O app usa pdf.js 2.16 (de 2022) para ler PDFs.

Ordem (Decisão 16): roda antes do Gerenciar Caderno em PDF (Prompt 25), que passa a desenhar páginas, para o visualizador já nascer sobre a versão nova. A leitura de formatos antigos (js/pdf/legacy.js) ainda existe e precisa continuar funcionando até o Prompt 47.

Tarefa: Definir o piso de navegadores e atualizar o pdf.js sem excluir aparelhos que o app atende hoje.

## 1. Piso de navegadores (S2), primeiro
- Medir o piso real de cada fluxo: núcleo (ES modules nativos), exportação MP3 (`??=` e `.at()`), PDF, EPUB e Caderno.
- Registrar o piso no README.
- Propor uma verificação automática (por exemplo, `browserslist` com `eslint-plugin-compat`). É dependência nova: apresentar o custo e aguardar aprovação.

## 2. Atualizar o pdf.js (S1)
- Apresentar as saídas a e b do plano (S1a: versão mais nova que mantém o piso, 4.2.67 ou superior; S1b: versão atual só onde houver suporte, com a 2.16 protegida nos demais) e aguardar a escolha.
- Aplicar S1c: carregar como módulo (`pdf.mjs` com `import()`), worker em módulo, revisar a CSP (`script-src` e `worker-src`), atualizar `ARQUIVOS_CDN` do sw.js e usar nos testes a mesma versão do site.
- Aplicar S1d: refazer a leitura de PDFs com espaçamento entre letras pelas instruções de desenho (`getOperatorList`). Só os espaços mudam, nunca as letras, e só nas linhas espaçadas.

## 3. Aceite (S1e)
- `npm run check`.
- Arquivos reais de teste (EPUB convertido pelo Calibre e PDF com espaçamento entre letras) com o mesmo resultado de hoje.
- PDFs do app e do Caderno reabertos com o JSON idêntico.
- Recuperação do JSON a partir do PDF (Prompt 11, arquivos em tests/fixtures/recuperar/) com o mesmo resultado nos testes.
- Prova de que a versão escolhida desenha páginas e a camada de texto, que os Prompts 25 e 33 vão usar (um teste simples ou uma página de verificação no navegador).

## 4. Navegadores reais (S3)
Rodar os testes de ponta a ponta do Prompt 18 em Chromium, Firefox e WebKit com a versão nova do pdf.js e acrescentar um teste que desenha uma página e a camada de texto. Gerar a lista de verificação manual (Chrome, Edge, Firefox, Safari no macOS e no iOS, incluindo iOS antigo, se houver) para importação e exportação de PDF e EPUB. Não marcar S3 sem teste real; o teste em si é feito no Prompt 45.

## Validação
`npm run check` e os testes de ponta a ponta nos três motores, com o teste novo de página e camada de texto passando.

## Git
- Branch: `fix/pdfjs-piso-navegadores`.
- Commit: `fix: upgrade pdf.js and define the supported browser floor`.
- Abrir PR contra a main, com a versão nova e o CHANGELOG (Decisão 15). Não fazer push sem autorização.

## Relatório final
Piso medido por fluxo, saída escolhida para o pdf.js, mudanças na CSP e no sw.js, testes, lista de verificação manual e limitações.
```
