# Idiomas da interface

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Interface

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Acesso   | Seletor de idioma no cabeçalho                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Módulos  | [`services/i18n.js`](../../js/services/i18n.js) e [`services/i18n/`](../../js/services/i18n/), catálogos em [`js/i18n/`](../../js/i18n/), `UI_LANGUAGES` em [`config.js`](../../js/config.js)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Testes   | [`i18n.test.js`](../../tests/i18n.test.js), [`i18n-screens.test.js`](../../tests/i18n-screens.test.js), [`i18n-on-demand.test.js`](../../tests/i18n-on-demand.test.js), [`e2e/app.spec.js`](../../e2e/app.spec.js), [`e2e/narrow-screens.spec.js`](../../e2e/narrow-screens.spec.js)                                                                                                                                                                                                                                                                                                                                                                                                           |
| Decisões | 92 (internacionalização sob demanda), 41                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Origem   | [Prompt 0 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/00-fechar-as-pendencias-de-limpeza.md), [Prompt 15 1/2 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md), [Estabilização 04](https://github.com/Joshpcbrrj/projeto-palavras/blob/be636210831942699f8079eca0cbf5ec4f34e4c7/prompts/estabilizacao/feitos/04-acessibilidade.md), [Estabilização 10](https://github.com/Joshpcbrrj/projeto-palavras/blob/575c0976ec801dd07ac5c4f363faad67ed6e0843/prompts/estabilizacao/feitos/10-idiomas.md) |

## Objetivo

Usar o app na língua da pessoa.

## Comportamento

- Oito idiomas: português, inglês, espanhol, francês, japonês, chinês simplificado, russo e italiano. O padrão é o português do Brasil.
- O código escreve os textos em português. Cada catálogo traz a tradução, com o texto em português como chave.
- Os catálogos carregam sob demanda: só o idioma escolhido é baixado. Em trocas rápidas, vale o último escolhido.
- O `lang` da página acompanha o idioma.
- No cabeçalho, o seletor mostra o código do idioma inteiro também em telas estreitas. A seta é desenhada pelo app, porque a do navegador ocupa um espaço diferente em cada um.
- O texto e os atributos `aria-label`, `title`, `placeholder`, `alt` e `label` trocam juntos, sempre a partir do original em português guardado para cada elemento. Trocar de idioma várias vezes não deixa um nome acessível no idioma anterior (Estabilização 04).
- Os espaços do HTML nunca mudam. Em português, abrir uma tela não regrava nenhum texto.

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
