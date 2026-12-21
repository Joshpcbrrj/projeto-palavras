# Palavras repetidas entre conteúdos

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                       |
| Acesso   | Automático: lista de conteúdos do card, estudo, PDF e EPUB do Caderno                                                                                                                                                                                                                            |
| Módulos  | [`study/notebook-repeated.js`](../../js/study/notebook-repeated.js)                                                                                                                                                                                                                              |
| Testes   | [`notebook-repeated.test.js`](../../tests/notebook-repeated.test.js), [`notebook-repeated-screen.test.js`](../../tests/notebook-repeated-screen.test.js), [`notebook-repeated-files.test.js`](../../tests/notebook-repeated-files.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js) |
| Formatos | [FORMATO-CADERNO, "Palavras repetidas entre conteúdos"](../FORMATO-CADERNO.md#palavras-repetidas-entre-conteúdos-p5f-prompt-14-feito)                                                                                                                                                            |
| Decisões | 19, 22                                                                                                                                                                                                                                                                                           |
| Origem   | [Prompt 14 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/14-palavras-repetidas-entre-licoes-do-caderno.md)                                                                                                                |

## Objetivo

Mostrar que uma palavra ou frase já foi estudada num conteúdo anterior, sem tirá-la do conteúdo novo.

## Comportamento

- A palavra ou a frase que já está num conteúdo mais antigo do mesmo modo ganha outra cor, o aviso "Palavra já estudada no Conteúdo X" e um link para esse conteúdo, no app, no PDF e no EPUB.
- Nenhuma palavra é retirada: cada conteúdo continua independente.
- Ao incrementar, a versão nova avisa quantos itens repetidos entraram.
- Apagar o conteúdo de origem faz o link passar para o próximo conteúdo mais antigo.

## Regras

A marca é calculada na hora a partir do Caderno. Não há campo gravado: o JSON não muda.

## Acessibilidade e idiomas

A marca não depende só da cor: o aviso escrito acompanha. Textos nos 8 idiomas.
