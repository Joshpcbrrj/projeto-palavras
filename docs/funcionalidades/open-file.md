# Abrir arquivo (Ler)

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Acesso   | Tela inicial, cartão "Ler" (escolhe o formato: PDF, EPUB, SRT ou TXT); tela Revisar (`#/revisar?area=pdf` e `?area=epub`); "Abrir arquivo" das telas de estudo; o visualizador fica em `#/arquivo`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Módulos  | `FILE_KINDS` e `openFileTarget` em [`study/home-actions.js`](../../js/study/home-actions.js), [`files/importer.js`](../../js/files/importer.js), [`files/shn-importer.js`](../../js/files/shn-importer.js), [`files/legacy.js`](../../js/files/legacy.js), [`pdf/importer.js`](../../js/pdf/importer.js), [`epub/importer.js`](../../js/epub/importer.js), [`text/subtitles.js`](../../js/text/subtitles.js), [`text/language.js`](../../js/text/language.js), [`screens/review/files.js`](../../js/screens/review/files.js), [`screens/FileViewerScreen.js`](../../js/screens/FileViewerScreen.js) e [`screens/file-viewer/`](../../js/screens/file-viewer/), [`study/file-parts.js`](../../js/study/file-parts.js), [`study/file-viewer-texts.js`](../../js/study/file-viewer-texts.js), [`services/external-file.js`](../../js/services/external-file.js), [`ui/fileViewerLink.js`](../../js/ui/fileViewerLink.js) |
| Testes   | [`importer.test.js`](../../tests/importer.test.js), [`shn-open.test.js`](../../tests/shn-open.test.js), [`pdf-libs.test.js`](../../tests/pdf-libs.test.js), [`epub-importer.test.js`](../../tests/epub-importer.test.js), [`legacy.test.js`](../../tests/legacy.test.js), [`subtitles.test.js`](../../tests/subtitles.test.js), [`review-screen.test.js`](../../tests/review-screen.test.js), [`review-screen-areas.test.js`](../../tests/review-screen-areas.test.js), [`e2e/home.spec.js`](../../e2e/home.spec.js), [`e2e/files.spec.js`](../../e2e/files.spec.js), [`file-parts.test.js`](../../tests/file-parts.test.js), [`external-file.test.js`](../../tests/external-file.test.js), [`file-viewer-link.test.js`](../../tests/file-viewer-link.test.js), [`file-viewer-screen.test.js`](../../tests/file-viewer-screen.test.js), [`e2e/file-viewer.spec.js`](../../e2e/file-viewer.spec.js)                    |
| Formatos | [FORMATO-PDF, "Leitura (ordem de tentativas)"](../FORMATO-PDF.md#leitura-ordem-de-tentativas), [FORMATO-EPUB, "Leitura de EPUBs"](../FORMATO-EPUB.md#leitura-de-epubs)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Decisões | 6 (arquivo antigo não cai calado no texto livre), 14 e 74(f) (visualizador e escolha do trecho), 74 (painel de arquivos), 83(i) (cartão Ler)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Origem   | [Prompt 23 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/beb7c14178a89dee081ce4e34e8225db41fadb2e/prompts/feitos/23-bibliotecas-de-pdf-e-piso-de-navegadores.md), [Prompt 32 (encerrado)](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md), [Prompt 33 (encerrado)](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md), [Estabilização 04](https://github.com/Joshpcbrrj/projeto-palavras/blob/be636210831942699f8079eca0cbf5ec4f34e4c7/prompts/estabilizacao/feitos/04-acessibilidade.md)                                                                                                                                                                                    |

## Objetivo

Ler ou estudar um arquivo da pessoa: um arquivo gerado pelo app ou de outra fonte.

## Fluxo normal

1. "Ler" mostra os formatos: PDF (Caderno ou texto), EPUB (Caderno ou livro), SRT (legendas; também VTT) e TXT (texto puro; também MD).
2. Um TXT, MD, SRT ou VTT de fora do app abre no visualizador (abaixo). O PDF e o EPUB vão para a tela Revisar, na área do formato. Um Caderno vai para o card "Cadernos abertos"; um material avulso, para a lista.
3. Um arquivo do app retoma a revisão ([Reabrir material avulso](material-reopen.md)). Um arquivo de outra fonte vira texto: ouvir, estudar as frases ou extrair as palavras.

## Visualizador

Abre um TXT, MD, SRT ou VTT escolhido no cartão "Ler", na tela Revisar ou no "Abrir arquivo" das telas de estudo. No computador são três colunas: as partes, o conteúdo e "Usar o trecho". No celular é uma coluna, com a contagem e o botão "Usar o trecho" fixos embaixo.

- **Partes:** o MD, pelos títulos; o TXT, pelos parágrafos; o SRT e o VTT, pelas falas, com o tempo. A lista mostra 50 partes por página.
- **Seleção:** caixas de marcar, "Selecionar tudo", "Intervalo…" (por número ou, na legenda, pelo tempo) e a seleção livre no texto, com a contagem de palavras. Um arquivo de até 300 palavras abre com tudo selecionado.
- **Estudar o arquivo inteiro:** Texto, Frases ou Palavras. Nesta etapa, o estudo usa o texto todo, e não só a seleção; usar o trecho é a parte 2 do Prompt 5.
- **Aberto numa tela de estudo:** estudar no mesmo modo põe o texto no campo dela, para conferir antes. Voltar traz de volta o que estava escrito. Ir para outra tela com um texto não salvo pede confirmação.
- **Vários arquivos de uma vez** na tela Revisar continuam indo para a lista, onde podem ser combinados.
- **Arquivo do app** (Caderno, conteúdo avulso ou Marcador, inclusive em `.shn`) não entra no visualizador: abre no lugar dele, com um aviso.
- O MD aparece com formatação simples. Nada do arquivo é executado, e nenhum endereço dele é buscado. O TXT mantém os espaços e as quebras de linha.
- O arquivo fica só na memória da tela. Trocar de arquivo, cancelar ou sair descarta a leitura anterior. Ao recarregar a página, a tela pede o arquivo de novo.

## Ordem de leitura

1. O pacote do app (PDF: propriedades `Keywords`, depois `Subject`; EPUB: `ap:pacote` no OPF).
2. Os formatos antigos do app (PDFs das versões 1 e 2), reconstruídos do texto.
3. Texto livre.

## Regras e limites

- Legendas SRT e VTT viram texto simples, na ordem dos trechos. O resultado nunca é HTML.
- EPUB de outra fonte: segue o `spine`, sem o sumário; o idioma declarado é conferido com o detectado no texto.
- A área de PDF da tela Revisar aceita também TXT, MD, SRT, VTT, JSON e o `.shn` do Caderno, que vai para "Cadernos abertos" ([Abrir Caderno](notebook-open.md)). O cartão "Ler" não oferece o `.shn`, mas reconhece um escolhido por ele e o abre em "Cadernos abertos".
- Só os arquivos de texto do EPUB são descompactados.
- Abrir PDF pede Chrome/Edge 103, Firefox 115 ou Safari 16.4 (pdf.js 4.10.38 legacy). No iOS 15, PDFs não abrem.

## Erros

- PDF digitalizado ou só com imagens: sem texto para estudar.
- EPUB que não é EPUB, ZIP corrompido, estrutura não reconhecida, com DRM ou só com imagens: mensagem no idioma da interface.
- Um arquivo avulso da versão 3 mostra o aviso de que, na 4.0.0, os Cadernos (`.shn` e JSON), PDFs, EPUBs e Marcadores desta versão deixam de abrir e não são convertidos (Decisão 97).

## Privacidade

O arquivo é lido no navegador e não sai do aparelho. O app não busca conteúdo de terceiros.

## Evolução

PDF e EPUB no visualizador e uso do trecho escolhido (estudar, criar conteúdo e copiar): [Prompt 5](../../prompts/abertos/05-visualizador-de-arquivos.md). Livros e quadrinhos: [Prompts 8](../../prompts/abertos/08-leitura-de-livros-com-narracao-e-destaques.md) e [9](../../prompts/abertos/09-quadrinhos-e-mangas-cbz.md). Fim da leitura dos formatos antigos: [Prompt 33](../../prompts/abertos/33-remover-a-leitura-de-formatos-antigos.md).
