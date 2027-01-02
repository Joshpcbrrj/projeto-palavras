# Apoie o projeto

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Interface

| Ficha    |                                                                                                                                                                  |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                       |
| Acesso   | Linha "Apoie" no rodapé; `#/apoie`                                                                                                                               |
| Módulos  | [`screens/SupportScreen.js`](../../js/screens/SupportScreen.js)                                                                                                  |
| Testes   | [`languages-support-screens.test.js`](../../tests/languages-support-screens.test.js), [`e2e/home.spec.js`](../../e2e/home.spec.js)                               |
| Decisões | 74 (o "Apoie" numa linha do rodapé)                                                                                                                              |
| Origem   | [E13](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/E13-tela-inicial-organizada-pelos-cadernos.md) |

## Comportamento

A página mostra os QR codes, os links e o botão que copia o endereço de Bitcoin. "Voltar ao início" leva à tela inicial, com o foco na linha "Apoie" do rodapé.

## Regras

Sem anúncios e sem rastreio (Filosofia). O app é gratuito: apoiar é opcional e não libera nada.

## Acessibilidade e idiomas

Os QR codes têm texto alternativo, e os mesmos destinos existem como links. Em 320 px de largura, nada passa da tela. Textos nos 8 idiomas.
