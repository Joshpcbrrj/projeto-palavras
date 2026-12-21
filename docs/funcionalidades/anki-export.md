# Exportar para o Anki (TSV)

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Arquivos

| Ficha   |                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------ |
| Estado  | Disponível                                                                                                   |
| Acesso  | Cartão de exportação do resultado das telas Frases e Palavras                                                |
| Módulos | [`services/tsv.js`](../../js/services/tsv.js), [`screens/study/export.js`](../../js/screens/study/export.js) |
| Testes  | [`tsv.test.js`](../../tests/tsv.test.js)                                                                     |
| Origem  | Anterior à fila de prompts ([PLANO-DE-MELHORIAS](../../PLANO-DE-MELHORIAS.md))                               |

## Objetivo

Levar a lista estudada para o Anki, para quem já usa o programa.

## Comportamento

"📋 Exportar TSV para Anki" baixa `anki_<título>.tsv`: UTF-8 com BOM, cabeçalho `Frente`, `Verso` e `Contexto`, uma linha por item (o item, a tradução e o contexto).

## Regras

- Tabulações e quebras de linha dentro de um campo viram espaço.
- Sem itens, nada é gerado ("Não há itens para exportar.").
- O PDF continua sendo o arquivo principal de revisão. O TSV não volta para o app.

## Privacidade

Gerado no navegador, sem guardar nada.
