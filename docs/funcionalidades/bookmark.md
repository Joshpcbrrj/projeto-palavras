# Marcador

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                        |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                             |
| Acesso   | "🔖 Salvar marcador" no cartão de exportação das telas Textos, Frases e Palavras; "Abrir marcador" na tela inicial (seção "Continuar") e na subpágina Idiomas          |
| Módulos  | [`study/progress.js`](../../js/study/progress.js), [`ui/exportActions.js`](../../js/ui/exportActions.js), [`ui/homeActions.js`](../../js/ui/homeActions.js)            |
| Testes   | [`progress.test.js`](../../tests/progress.test.js), [`progress-screens.test.js`](../../tests/progress-screens.test.js), [`e2e/files.spec.js`](../../e2e/files.spec.js) |
| Formatos | [FORMATO-PROGRESSO](../FORMATO-PROGRESSO.md)                                                                                                                           |
| Decisões | 77 ("Marcador" é o progresso salvo)                                                                                                                                    |

## Objetivo

Continuar o estudo de onde parou em outra visita, sem conta e sem guardar nada no site.

## Fluxo normal

1. "Salvar marcador" baixa um JSON com o material e o ponto em que a pessoa parou: item atual, itens vistos, marcações e palavras capturadas.
2. Em outra visita, "Abrir marcador" lê o arquivo e abre a tela do modo, no mesmo ponto.

## Regras e limites

- O material vai no mesmo pacote do PDF e do EPUB. O Marcador só acrescenta o estado da sessão.
- Até 5 MB por arquivo e até 1.000 palavras capturadas.
- Formato `progresso`, versão 1. Outra versão é recusada.

## Erros

Arquivo inválido, grande demais, de outra versão ou que não é um Marcador: recusado com a mensagem de `PROGRESS_MESSAGES`. Um Caderno ou um conteúdo salvo aberto no lugar errado indica o botão certo.

## Privacidade

O site não guarda o arquivo. Sair de uma sessão sem salvar pergunta antes.

## Evolução

Arquivo `.shn` com o progresso dentro ([questão 13](../../prompts/decisoes/13-formato-shn.md)). A partir da 4.0.0, os Marcadores de material avulso da versão 3 deixam de abrir (Decisão 51).
