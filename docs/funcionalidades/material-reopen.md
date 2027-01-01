# Reabrir e revisar material avulso

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha    |                                                                                                                                                                                                                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                       |
| Acesso   | Tela Revisar (`#/revisar`), depois de abrir um PDF ou EPUB exportado pelo app                                                                                                                                                                                                                                    |
| Módulos  | [`study/open-materials.js`](../../js/study/open-materials.js), [`screens/ReviewScreen.js`](../../js/screens/ReviewScreen.js) e [`screens/review/`](../../js/screens/review/), [`files/importer.js`](../../js/files/importer.js)                                                                                  |
| Testes   | [`open-materials.test.js`](../../tests/open-materials.test.js), [`review-screen.test.js`](../../tests/review-screen.test.js), [`review-screen-epub.test.js`](../../tests/review-screen-epub.test.js), [`review-state.test.js`](../../tests/review-state.test.js), [`e2e/files.spec.js`](../../e2e/files.spec.js) |
| Formatos | [FORMATO-PDF, "Revisão espaçada"](../FORMATO-PDF.md#revisão-espaçada)                                                                                                                                                                                                                                            |
| Decisões | 2 (revisão espaçada), 5                                                                                                                                                                                                                                                                                          |
| Origem   | [Prompt 2 (feito, 3.13.1)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/02-publicar-a-3-13-1-e-alinhar.md)                                                                                                                                        |

## Objetivo

Continuar a revisão de um material avulso pelo próprio arquivo, sem agenda guardada no site.

## Comportamento

- Os arquivos avulsos ficam logo abaixo da área "Abrir arquivo" ou, com um Caderno aberto, depois dos Cadernos.
- A tela lista os materiais abertos nesta visita, com a fila "Para hoje" e os itens fracos e vencidos de cada um. Os botões de cada material ficam embaixo do nome, em qualquer largura de tela.
- Abrir um material leva à tela do modo com os itens, para estudar de novo. O link do topo volta para os arquivos abertos, com o foco no botão usado.
- **Combinar:** arquivos do mesmo tipo e idioma podem virar uma lista só, com os contextos e os metadados juntos.
- Ao concluir o estudo de um material aberto, a revisão avança uma etapa em memória. Baixar um arquivo novo grava a data.
- "Converter em Caderno" num PDF ou EPUB do formato atual ([Caderno a partir de um material](notebook-from-material.md)).

## Regras

- A data salva no arquivo é a referência. Não há agenda local entre visitas.
- Nenhum aviso de arquivos do Caderno aparece para materiais avulsos.

## Privacidade

Os materiais ficam só na memória. Para guardar o novo progresso, a pessoa baixa um arquivo novo.

## Evolução

A partir da 4.0.0, nada da versão 3 abre, nem os PDFs, EPUBs e Marcadores avulsos, nem os Cadernos, e nada é convertido. O README e a tela Revisar já avisam (Decisões 24 e 97).
