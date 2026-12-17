# PROMPT 33 — Escolher o trecho de arquivos externos: EPUB e PDF

- [x] Feito (encerrado)

> **Encerrado sem execução própria (Decisão 81 (l), 17/12/2026):** substituído pela [E15](../abertos/05-visualizador-de-arquivos.md) (visualizador de arquivos, Decisão 74f), que cobre o que este prompt pedia. O texto abaixo é o registro do pedido.

> **Ajuste da Decisão 74 (f) (12/12/2026):** Substituído pela [E15](../abertos/05-visualizador-de-arquivos.md) (visualizador de arquivos), que cobre a escolha do trecho de todos os formatos e leva o trecho também para lições de qualquer tipo. Não executar como está: o PR da E15 marca "Feito" com a nota "coberto pela E15" e move este arquivo para `prompts/feitos/`.

```txt
Escopo: escolher o trecho de EPUB e PDF, reutilizando os visualizadores dos Prompts 25 e 26.

Contexto: Projeto "Aprendendo Palavras". Fase P12 do PLANO-DE-MELHORIAS.md e Decisão 14. Decisão 6: o app continua abrindo arquivos externos como texto. Os Prompts 4 a 32 já estão concluídos: a tela de escolha e o módulo de partes existem desde o Prompt 32, e os visualizadores de PDF (Prompt 25) e de EPUB (Prompt 26) existem, com a decisão de segurança e a técnica do iframe tomadas lá.

Tarefa: Levar a escolha do trecho aos EPUBs e PDFs externos, com a pessoa vendo o próprio arquivo para escolher. O trecho escolhido segue para os modos Texto, Frases ou Palavras como hoje.

## 1. Levantamento antes de editar
- Ler js/epub/importer.js (hoje lê cada capítulo na ordem do livro, reconhece o sumário com alvosDeSumario e tituloDeSumario e depois junta tudo num texto só), js/pdf/importer.js (extrairTextoPdf extrai página por página e junta tudo; interpretarTexto cria o material), o módulo de partes e a tela do Prompt 32 e os visualizadores dos Prompts 25 e 26.
- EPUB externo não é o EPUB do Caderno: pode ter imagens, CSS e fontes próprios, e o XHTML não foi gerado pelo app. Conferir se o visualizador do Prompt 26 mostra esse conteúdo sem executar scripts e sem buscar nada fora do arquivo (limpar o XHTML antes, se a técnica escolhida no Prompt 26 exigir); o que não couber, propor.

## 2. Partes por formato
- EPUB: capítulos na ordem de leitura, com o título do sumário (ou o primeiro título do capítulo) e o tamanho (número de palavras).
- PDF: intervalo de páginas (da página X à Y). Se o PDF tiver marcadores de capítulo (pdf.getOutline), oferecer também a lista de capítulos.
- Arquivo pequeno: o limite definido no Prompt 32.

## 3. Ver o arquivo na tela e selecionar
- EPUB: os capítulos reais no visualizador do Prompt 26.
- PDF: as páginas desenhadas com o pdf.js, com a camada de texto para selecionar, no visualizador do Prompt 25.
- Seleção por partes (capítulo ou página) e por trecho livre ("Usar a seleção"), inclusive na camada de texto do PDF. O app lê a seleção feita no visualizador pela técnica aprovada no Prompt 26.
- PDF escaneado (só imagem): as páginas aparecem, mas não há texto para selecionar (o app não faz OCR); recusar com a mensagem atual.

## 4. Tela de escolha
- A tela do Prompt 32, com intervalo de capítulos e de páginas (do capítulo 3 ao 5, da página 10 à 25). O título do material indica o trecho (por exemplo, "Livro — capítulos 3 a 5").
- Textos novos nos 8 idiomas de IDIOMAS_INTERFACE.

## 5. Desempenho e privacidade
- Em livros grandes, ler só a lista de partes e montar só o texto escolhido, sem processar o livro inteiro para estudo.
- Nada sai do navegador. Arquivo com DRM ou sem texto continua recusado com a mensagem atual.

## 6. Documentação e testes
- Atualizar o README, docs/ARQUITETURA.md e o CHANGELOG com a versão nova; marcar no PLANO-DE-MELHORIAS.md os itens de P12.
- Testes: partes do EPUB com e sem sumário, título de cada capítulo, intervalo de páginas do PDF, PDF com e sem marcadores, visualização sem executar scripts do arquivo, seleção por partes e por trecho livre (inclusive na camada de texto do PDF), texto montado só com as partes marcadas, título do trecho, EPUB e PDF do app (pacote e Caderno) abrindo direto sem a tela de escolha, DRM e arquivo sem texto recusados, textos nos 8 idiomas.

## Validação
`npm run check`. Conferir no navegador (computador e celular) com um EPUB de livro real e um PDF longo.

## Git
- Branch: `feat/escolher-trecho-epub-pdf`.
- Commit: `feat: let users choose which part of an EPUB or PDF to study`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Formatos cobertos, visualizadores reutilizados, seleção livre, desempenho em livro grande, arquivos, testes e limitações.
```
