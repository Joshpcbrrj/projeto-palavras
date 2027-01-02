# Tradução opcional

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha    |                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                             |
| Acesso   | Opção de tradução em "Opções dos arquivos", no cartão "Guardar este estudo" (PDF e EPUB)                                                                            |
| Módulos  | [`pdf/translate.js`](../../js/pdf/translate.js), [`services/export.js`](../../js/services/export.js), [`services/export-epub.js`](../../js/services/export-epub.js) |
| Testes   | [`translate.test.js`](../../tests/translate.test.js), [`export-epub.test.js`](../../tests/export-epub.test.js)                                                      |
| Formatos | [FORMATO-PDF, "Layout visível"](../FORMATO-PDF.md#layout-visível) (página "Tradução (português)")                                                                   |
| Decisões | 42, 81(h)                                                                                                                                                           |
| Origem   | Anterior à fila de prompts ([PLANO-DE-MELHORIAS](../../PLANO-DE-MELHORIAS.md))                                                                                      |

## Objetivo

Levar a tradução para o português junto do material, sem conta e sem enviar o texto a um serviço do app.

## Comportamento

- Usa a API de tradução nativa do navegador, quando existe para o par de idiomas.
- No PDF, a tradução sai numa página extra no fim, "Tradução (português)", com a mesma numeração da lista ou os mesmos parágrafos do texto.
- A tradução que a pessoa escreve no Texto ou no [Texto com tradução](content-create.md#texto-com-tradução) vai embaixo de cada trecho (essa é a camada do texto, não esta tradução automática).

## Regras e limites

- O suporte depende do navegador e do par de idiomas. Sem suporte, o arquivo sai sem a tradução, e o app avisa.
- A preparação do tradutor tem limite de 45 segundos (`SETUP_TIMEOUT_MS`).
- Uma tradução de lista só é aceita com um item para cada item da lista.
- O idioma de destino é o português do Brasil.

## Privacidade

O app não envia o texto a nenhum serviço próprio. O tradutor é do navegador, que pode baixar o modelo do idioma.

## Evolução

Tradução embaixo ou ao final por conteúdo: [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md).
