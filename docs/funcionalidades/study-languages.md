# Idiomas de estudo e escritas

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível, com limites                                                                                                                                                                                                        |
| Acesso   | Seletor de idioma das telas de estudo e do editor; idioma do Caderno e de cada conteúdo                                                                                                                                        |
| Módulos  | `LANGUAGES`, `BASE_LANGUAGES` e `baseLanguage` em [`config.js`](../../js/config.js), [`text/language.js`](../../js/text/language.js), [`text/extract.js`](../../js/text/extract.js), [`pdf/raster.js`](../../js/pdf/raster.js) |
| Testes   | [`language.test.js`](../../tests/language.test.js), [`extract.test.js`](../../tests/extract.test.js), [`pdf-idiomas.test.js`](../../tests/pdf-idiomas.test.js), [`raster.test.js`](../../tests/raster.test.js)                 |
| Formatos | [FORMATO-CADERNO](../FORMATO-CADERNO.md) (idioma-base e variante), [FORMATO-PDF, "Layout visível"](../FORMATO-PDF.md#layout-visível)                                                                                           |
| Decisões | 41 (todas as culturas; forma latina em cima), 22 (idioma-base e variante), 64 (idioma por conteúdo fora de Idiomas), 81(h), 12, 18, 35, 36, 40, 59                                                                             |
| Origem   | [Prompt 12 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/12-criar-converter-e-incrementar-o-caderno.md)                                                 |

## Objetivo

Estudar idiomas e tradições de todos os povos com o mesmo cuidado.

## Comportamento

- **Idiomas de estudo:** português (Brasil e Portugal), inglês (EUA e Reino Unido), espanhol, francês, alemão, italiano, japonês, coreano, chinês (mandarim) e russo. O padrão é o inglês dos EUA.
- **Idioma-base e variante:** o Caderno de Idiomas guarda a base (`en`); cada conteúdo guarda a variante (`en-GB`).
- **Detecção:** ao abrir arquivos de outras fontes, o app detecta o idioma no navegador, sem serviço externo: primeiro pelo sistema de escrita (japonês, coreano, chinês, russo), depois pelas palavras funcionais típicas do alfabeto latino.
- **Divisão:** palavras e frases saem com `Intl.Segmenter` quando o navegador tem (japonês e chinês, sem espaços); sem ele, pelos espaços.

## Regras e limites

- A tradução vai embaixo de cada linha, nunca em outra coluna. A escolha de "tradução ao final" vem no Prompt 7.
- A forma latina em cima do texto em escrita não latina é regra do projeto (Decisão 41), mas ainda não existe no app: chega com o Prompt 24.
- No PDF, a escrita não latina é desenhada como imagem com as fontes do aparelho. Por isso a recuperação pelo PDF perde esse texto ([Refazer o Caderno](notebook-recovery.md)).
- Idiomas escritos da direita para a esquerda ficam fora do projeto (Decisão 41).

## Acessibilidade

No EPUB, o livro e cada parágrafo do original e da tradução levam `xml:lang` e `lang` do idioma, para o leitor de tela e o e-reader pronunciarem certo.

## Evolução

Fonética e IPA ([Prompts 14 a 16](../../prompts/abertos/14-dicionarios-de-fonetica-ipa-e-consulta-no.md)), rōmaji ([Prompt 18](../../prompts/abertos/18-romaji-como-entrada-ler-e-digitar.md)), coreano ([Prompt 22](../../prompts/abertos/22-coreano-romanizacao-na-leitura-nas-letras-e-na-entrada.md)), idiomas novos ([Prompt 23](../../prompts/abertos/23-idiomas-novos-grego-latim-turco-indonesio-e-malaio.md)) e camadas do texto ([Prompt 24](../../prompts/abertos/24-camadas-do-texto-forma-latina-original-e-traducao.md)).
