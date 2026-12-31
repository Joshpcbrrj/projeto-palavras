# Aviso de voz ausente

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Áudio

| Ficha    |                                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                           |
| Acesso   | Telas de estudo, quando falta voz para o idioma do material ou não há nenhuma voz                                                                                    |
| Módulos  | [`audio/voice-help.js`](../../js/audio/voice-help.js), [`audio/voices.js`](../../js/audio/voices.js), [`ui/components.js`](../../js/ui/components.js)                |
| Testes   | [`voice-status.test.js`](../../tests/voice-status.test.js), [`e2e/study.spec.js`](../../e2e/study.spec.js), [`e2e/focus.spec.js`](../../e2e/focus.spec.js)           |
| Decisões | Prompt 19 (feito)                                                                                                                                                    |
| Origem   | [Prompt 19 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/55b0af5d63800777bc423db27a01a125bcddb268/prompts/feitos/19-verificar-se-ha-voz-instalada.md) |

## Objetivo

Explicar por que não há áudio e como instalar uma voz, sem sair do estudo.

## Comportamento

- Sem voz para o idioma: os botões de áudio continuam, e o aviso diz que falta a voz.
- Sem nenhuma voz no navegador: a tela deixa de dizer "Carregando" e mostra como instalar uma voz.
- Os passos são os do sistema detectado (Windows, macOS, Android, iOS, Linux…), com os outros sistemas logo abaixo.

## Regras

- **Na configuração do estudo, o aviso fica abaixo de "Iniciar estudo".** Ele só aparece quando a busca por vozes termina, e acima do botão o empurrava sob o clique.
- O seletor de voz, em "Mais opções", mostra só uma frase curta, com duas linhas reservadas. Em telas estreitas, um texto de três linhas ainda pode descer o botão em uma linha.
- Nessa etapa a rolagem automática do navegador (`overflow-anchor`) fica desligada, porque o Chromium movia a página quando o aviso aparecia.
- No estudo e em Textos, o aviso fica acima do conteúdo. Quando ele aparece ou some, `keepFocusInPlace` rola a página na mesma medida, e o controle em foco continua no lugar.

Os passos ficam no app, e não num link, para funcionar sem sair do estudo.

## Evolução

Conferir os passos e os nomes de menu traduzidos em aparelhos reais: [Prompt 30](../../prompts/abertos/30-validacao-manual-em-aparelhos-e-leitores-reais.md).
