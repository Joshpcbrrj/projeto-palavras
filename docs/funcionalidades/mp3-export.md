# MP3

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Áudio

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Acesso   | Cartão "Guardar este estudo", grupo "Baixar": só o MP3 ou os kits PDF + MP3 e EPUB + MP3                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Módulos  | [`audio/export/`](../../js/audio/export/) (`index.js`, `plan.js`, `engines.js`, `mp3.js`, `id3.js`, `preview.js` e os workers), [`ui/mp3Dialog.js`](../../js/ui/mp3Dialog.js)                                                                                                                                                                                                                                                                                                                                                            |
| Testes   | [`audio-export.test.js`](../../tests/audio-export.test.js), [`audio-preview.test.js`](../../tests/audio-preview.test.js), [`audio-cache.test.js`](../../tests/audio-cache.test.js), [`mp3-dialog.test.js`](../../tests/mp3-dialog.test.js), [`mp3-dialog-flow.test.js`](../../tests/mp3-dialog-flow.test.js), [`mp3-worker-client.test.js`](../../tests/mp3-worker-client.test.js), [`mp3-worker-runtime.test.js`](../../tests/mp3-worker-runtime.test.js), [`kokoro-worker-runtime.test.js`](../../tests/kokoro-worker-runtime.test.js) |
| Formatos | [FORMATO-PDF, "Nome dos arquivos"](../FORMATO-PDF.md#nome-dos-arquivos) (nome e tags ID3)                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Origem   | Anterior à fila de prompts ([PLANO-DE-MELHORIAS](../plans/PLANO-DE-MELHORIAS.md))                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

## Objetivo

Levar o áudio do material para ouvir fora do app.

## Comportamento

- Usa a voz neural Kokoro no navegador. WebGPU quando existe; senão, WASM.
- Presets, estimativa de duração e tamanho, prévia enquanto gera, progresso e cancelamento.
- A síntese, o preparo e a codificação rodam em Workers, para a tela continuar respondendo. Cancelar interrompe os Workers ativos.
- O arquivo é mono, otimizado para voz, com tags ID3 (título, app, tipo e ano; o comentário traz o idioma e a data "Revisar em", quando escolhida).
- No kit, o MP3 e o PDF ou o EPUB têm o mesmo nome-base.

## Regras e limites

- **Só inglês.** Em outros idiomas, o app avisa que a pronúncia terá sotaque inglês.
- Na primeira vez, o modelo pode baixar de 90 a 330 MB.
- A ordem aleatória do áudio não muda a lista do PDF.

## Erros

Falha no modelo ou na codificação: mensagem no idioma da interface, sem arquivo pela metade. O cancelamento não deixa Worker rodando.

## Privacidade

A síntese acontece no navegador. O modelo e o codificador vêm de CDN com versão fixa; o texto não sai do aparelho.

## Acessibilidade

Mudar uma opção redesenha o diálogo, com a estimativa nova, e o foco continua na mesma opção.

## Evolução

Vozes em outros idiomas: [Prompts 26](../../prompts/abertos/26-prova-de-conceito-das-vozes-em-outros.md) e [27](../../prompts/abertos/27-vozes-em-outros-idiomas-integrar-o-que.md).
