# Leitura em voz

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Áudio

| Ficha    |                                                                                                                                                                                                                                                     |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                                                                                                             |
| Acesso   | Telas Textos, Frases e Palavras; seletor de voz e "Testar voz" na configuração                                                                                                                                                                      |
| Módulos  | [`audio/voices.js`](../../js/audio/voices.js), [`audio/speaker.js`](../../js/audio/speaker.js), [`audio/reader.js`](../../js/audio/reader.js), [`audio/index.js`](../../js/audio/index.js), [`services/settings.js`](../../js/services/settings.js) |
| Testes   | [`audio.test.js`](../../tests/audio.test.js), [`settings.test.js`](../../tests/settings.test.js), [`text-screen.test.js`](../../tests/text-screen.test.js), [`study-screen.test.js`](../../tests/study-screen.test.js)                              |
| Decisões | 89 (qualidade e consentimento), 54 (sem promessa sem rede)                                                                                                                                                                                          |
| Origem   | Anterior à fila de prompts ([PLANO-DE-MELHORIAS](../../PLANO-DE-MELHORIAS.md))                                                                                                                                                                      |

## Objetivo

Ouvir o material com a melhor voz disponível no aparelho, sem servidor de áudio nem custo.

## Comportamento

- Usa a Web Speech API do navegador e do sistema.
- O app classifica as vozes de cada idioma e escolhe a melhor (as "Natural", "Neural", "Online", "Premium" e as do Google costumam soar melhor). A pessoa pode escolher outra.
- Velocidade de 0,5 a 1,5 (padrão 0,9), repetições e pausa entre os itens.
- Contorna problemas dos navegadores: guarda a fala até terminar (o Chrome perde o `onend`), divide o texto em trechos curtos (o Chrome corta falas longas) e não depende do pausar e retomar do Android.

## Regras e limites

- A disponibilidade e a qualidade variam por aparelho e idioma. O app não usa uma voz de outro idioma em silêncio quando não acha uma compatível.
- A melhor voz pode ser online: antes de usá-la, o app pede autorização ([Autorização de vozes online](voice-consent.md)).
- As preferências valem só durante a visita.

## Erros

Sem voz para o idioma, ou nenhuma voz: [Aviso de voz ausente](voice-status.md).

## Privacidade

Uma voz online pode enviar o texto falado ao fornecedor da voz (Decisão 89). O app não envia o texto a nenhum serviço próprio.

## Evolução

Vozes em outros idiomas: [Prompts 26](../../prompts/abertos/26-prova-de-conceito-das-vozes-em-outros.md) e [27](../../prompts/abertos/27-vozes-em-outros-idiomas-integrar-o-que.md). Funcionamento sem rede prometido: [Prompt 40](../../prompts/abertos/40-app-instalado-pelo-navegador-instalacao-arquivos-e.md).
