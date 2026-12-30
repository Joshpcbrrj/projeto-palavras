# Abrir arquivo (Ler)

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Acesso   | Tela inicial, cartão "Ler" (escolhe o formato: PDF, EPUB, SRT ou TXT); tela Revisar (`#/revisar?area=pdf` e `?area=epub`); "Abrir arquivo" das telas de estudo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Módulos  | `FILE_KINDS` e `openFileTarget` em [`study/home-actions.js`](../../js/study/home-actions.js), [`files/importer.js`](../../js/files/importer.js), [`files/shn-importer.js`](../../js/files/shn-importer.js), [`files/legacy.js`](../../js/files/legacy.js), [`pdf/importer.js`](../../js/pdf/importer.js), [`epub/importer.js`](../../js/epub/importer.js), [`text/subtitles.js`](../../js/text/subtitles.js), [`text/language.js`](../../js/text/language.js), [`screens/review/files.js`](../../js/screens/review/files.js)                                                                                                                                                                                                       |
| Testes   | [`importer.test.js`](../../tests/importer.test.js), [`shn-open.test.js`](../../tests/shn-open.test.js), [`pdf-libs.test.js`](../../tests/pdf-libs.test.js), [`epub-importer.test.js`](../../tests/epub-importer.test.js), [`legacy.test.js`](../../tests/legacy.test.js), [`subtitles.test.js`](../../tests/subtitles.test.js), [`review-screen.test.js`](../../tests/review-screen.test.js), [`review-screen-areas.test.js`](../../tests/review-screen-areas.test.js), [`e2e/home.spec.js`](../../e2e/home.spec.js), [`e2e/files.spec.js`](../../e2e/files.spec.js)                                                                                                                                                               |
| Formatos | [FORMATO-PDF, "Leitura (ordem de tentativas)"](../FORMATO-PDF.md#leitura-ordem-de-tentativas), [FORMATO-EPUB, "Leitura de EPUBs"](../FORMATO-EPUB.md#leitura-de-epubs)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Decisões | 6 (arquivo antigo não cai calado no texto livre), 74 (painel de arquivos), 83(i) (cartão Ler)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Origem   | [Prompt 23 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/beb7c14178a89dee081ce4e34e8225db41fadb2e/prompts/feitos/23-bibliotecas-de-pdf-e-piso-de-navegadores.md), [Prompt 32 (encerrado)](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md), [Prompt 33 (encerrado)](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md), [Estabilização 04](https://github.com/Joshpcbrrj/projeto-palavras/blob/be636210831942699f8079eca0cbf5ec4f34e4c7/prompts/estabilizacao/feitos/04-acessibilidade.md) |

## Objetivo

Ler ou estudar um arquivo da pessoa: um arquivo gerado pelo app ou de outra fonte.

## Fluxo normal

1. "Ler" mostra os formatos: PDF (Caderno ou texto), EPUB (Caderno ou livro), SRT (legendas; também VTT) e TXT (texto puro; também MD).
2. O arquivo vai para a tela Revisar, na área do formato. Um Caderno vai para o card "Cadernos abertos"; um material avulso, para a lista.
3. Um arquivo do app retoma a revisão ([Reabrir material avulso](material-reopen.md)). Um arquivo de outra fonte vira texto: ouvir, estudar as frases ou extrair as palavras.

## Ordem de leitura

1. O pacote do app (PDF: propriedades `Keywords`, depois `Subject`; EPUB: `ap:pacote` no OPF).
2. Os formatos antigos do app (PDFs das versões 1 e 2), reconstruídos do texto.
3. Texto livre.

## Regras e limites

- Legendas SRT e VTT viram texto simples, na ordem dos trechos. O resultado nunca é HTML.
- EPUB de outra fonte: segue o `spine`, sem o sumário; o idioma declarado é conferido com o detectado no texto.
- A área de PDF da tela Revisar aceita também TXT, MD, SRT, VTT, JSON e o `.shn` do Caderno, que vai para "Cadernos abertos" ([Abrir Caderno](notebook-open.md)). O cartão "Ler" não oferece o `.shn`.
- Só os arquivos de texto do EPUB são descompactados.
- Abrir PDF pede Chrome/Edge 103, Firefox 115 ou Safari 16.4 (pdf.js 4.10.38 legacy). No iOS 15, PDFs não abrem.

## Erros

- PDF digitalizado ou só com imagens: sem texto para estudar.
- EPUB que não é EPUB, ZIP corrompido, estrutura não reconhecida, com DRM ou só com imagens: mensagem no idioma da interface.
- Um arquivo avulso da versão 3 mostra o aviso de que, na 4.0.0, os Cadernos (`.shn` e JSON), PDFs, EPUBs e Marcadores desta versão deixam de abrir e não são convertidos (Decisão 97).

## Privacidade

O arquivo é lido no navegador e não sai do aparelho. O app não busca conteúdo de terceiros.

## Evolução

Visualizador de arquivos, com escolha de trecho: [Prompt 5](../../prompts/abertos/05-visualizador-de-arquivos.md). Livros e quadrinhos: [Prompts 8](../../prompts/abertos/08-leitura-de-livros-com-narracao-e-destaques.md) e [9](../../prompts/abertos/09-quadrinhos-e-mangas-cbz.md). Fim da leitura dos formatos antigos: [Prompt 33](../../prompts/abertos/33-remover-a-leitura-de-formatos-antigos.md).
