# Marcador

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                                                   |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                        |
| Acesso   | "🔖 Salvar marcador" no cartão de exportação das telas Textos, Frases e Palavras; "Abrir marcador" na tela inicial (seção "Continuar") e na subpágina Idiomas                                                                                                                                                                     |
| Módulos  | [`study/progress.js`](../../js/study/progress.js), [`ui/exportActions.js`](../../js/ui/exportActions.js), [`ui/homeActions.js`](../../js/ui/homeActions.js)                                                                                                                                                                       |
| Testes   | [`progress.test.js`](../../tests/progress.test.js), [`progress-screens.test.js`](../../tests/progress-screens.test.js), [`e2e/files.spec.js`](../../e2e/files.spec.js)                                                                                                                                                            |
| Formatos | [FORMATO-PROGRESSO](../FORMATO-PROGRESSO.md)                                                                                                                                                                                                                                                                                      |
| Decisões | 77 ("Marcador" é o progresso salvo)                                                                                                                                                                                                                                                                                               |
| Origem   | [Prompt 3 (feito, Marcador)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/03-progresso-da-sessao-em-json.md), [E20](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/E20-marcador-o-progresso-salvo.md) |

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

O [Verificar arquivo](file-check.md) reconhece um Marcador e diz onde abri-lo, sem mudar nada.

## Privacidade

O site não guarda o arquivo. Sair de uma sessão sem salvar pergunta antes.

## Evolução

O [`.shn`](notebook-save.md) do Caderno já leva o progresso de cada item, mas não o ponto em que a pessoa parou: ele continua só no Marcador, em `.json`, e entra no `.shn` no [Prompt 70](../../prompts/abertos/70-estudo-rapido-e-continuar-de-onde-parei.md) (Decisões 102 e 109). No [Prompt 27c](../../prompts/abertos/27c-estudo-avulso-em-shn.md), o estudo avulso também passa a ser salvo em `.shn`, com esse ponto; no 28, os nomes viram "Marcador com imagens" (`.shn`) e "Marcador sem imagens" (JSON) (Decisão 119). A partir da 4.0.0, nenhum arquivo da versão 3 abre, nem os Marcadores (Decisões 51 e 97).
