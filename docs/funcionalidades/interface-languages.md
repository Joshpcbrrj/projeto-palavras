# Idiomas da interface

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Interface

| Ficha    |                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                         |
| Acesso   | Seletor de idioma no cabeçalho                                                                                                                                                                                     |
| Módulos  | [`services/i18n.js`](../../js/services/i18n.js) e [`services/i18n/`](../../js/services/i18n/), catálogos em [`js/i18n/`](../../js/i18n/), `UI_LANGUAGES` em [`config.js`](../../js/config.js)                      |
| Testes   | [`i18n.test.js`](../../tests/i18n.test.js), [`i18n-screens.test.js`](../../tests/i18n-screens.test.js), [`i18n-on-demand.test.js`](../../tests/i18n-on-demand.test.js), [`e2e/app.spec.js`](../../e2e/app.spec.js) |
| Decisões | 92 (internacionalização sob demanda), 41                                                                                                                                                                           |

## Objetivo

Usar o app na língua da pessoa.

## Comportamento

- Oito idiomas: português, inglês, espanhol, francês, japonês, chinês simplificado, russo e italiano. O padrão é o português do Brasil.
- O código escreve os textos em português. Cada catálogo traz a tradução, com o texto em português como chave.
- Os catálogos carregam sob demanda: só o idioma escolhido é baixado. Em trocas rápidas, vale o último escolhido.
- O `lang` da página acompanha o idioma.

## Erros e recuperação

Se o catálogo não carregar, a interface continua no idioma anterior, o seletor volta, e um aviso permite tentar de novo.

## Regras

- Todo texto novo da interface entra nos 8 idiomas, com teste.
- O conteúdo da pessoa (títulos, textos) não é traduzido (`data-i18n-ignore`).
- A escolha vale durante a visita.

## Formatos

Os rótulos do PDF e do EPUB saem no idioma da interface em que foram gerados, e a recuperação reconhece os 8. Com a interface em japonês, chinês ou russo, os rótulos do PDF saem como imagem.

## Evolução

Escrita da interface em japonês: [Prompt 17](../../prompts/abertos/17-escrita-da-interface-em-japones-ou.md).
