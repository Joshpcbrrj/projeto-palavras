# PROMPT 19 — Verificar se há voz instalada para o idioma do material

- [ ] Feito

> **Achado do Prompt 18 (10/12/2026):** num navegador com síntese de voz mas sem nenhuma voz instalada (`getVoices()` vazio), o aviso da configuração fica para sempre em "Carregando vozes do dispositivo…". Tratar aqui: depois do tempo de espera das vozes, avisar que não há voz e como instalar. O teste de ponta a ponta `e2e/estudo.spec.js` ("sem voz para o idioma do material") ganha esse caso.

```txt
Escopo: conferir, ao escolher o idioma do material e ao começar a ouvir, se o navegador tem voz para ele e, se não tiver, explicar como instalar. Fica fora: trocar o motor de voz do site e o MP3 (41 e 42).

Contexto: Projeto "Aprendendo Palavras". Decisão 34 e item A1b do PLANO-DE-MELHORIAS.md ("instruções quando faltar voz"). A experiência central é ouvir, e a voz do site vem da Web Speech API: a lista e a qualidade das vozes mudam com o sistema, o navegador e as vozes instaladas. Hoje a pessoa só descobre a falta de voz quando nada toca, ou ouve uma voz de outro idioma. Princípio 7 do plano: nunca trocar de voz ou de motor sem a pessoa saber.

Tarefa: Avisar com clareza quando não houver voz para o idioma do material e mostrar como instalar uma no sistema da pessoa.

## 1. Levantamento antes de editar
- Ler js/audio/voices.js, js/audio/speaker.js, a escolha do idioma de origem (configurações e telas), as mensagens que já existem para voz ausente e tests/helpers/fakeSpeech.js. Os nomes estão em inglês desde o Prompt 16 (prompts/nomes.md).
- Conferir como cada navegador entrega as vozes (`getVoices()` vazio na primeira chamada, evento `voiceschanged`, vozes online com `localService: false`). Apresentar o plano e aguardar aprovação.

## 2. Regra
- Função pura que recebe a lista de vozes e o idioma do material (com a variante, como `en-GB`) e devolve: voz da variante, voz do idioma-base (outra variante, com o aviso "Voz em inglês dos EUA"), só voz online, ou nenhuma.
- Esperar o `voiceschanged` por um tempo curto antes de concluir que não há voz, para não dar alarme falso no Chrome.
- Nunca usar voz de outro idioma em silêncio.

## 3. Aviso e instruções
- Sem voz: aviso na tela de estudo e ao escolher o idioma, com "Como instalar uma voz" para o sistema detectado (Windows, macOS, Android, iPhone e iPad, Linux com speech-dispatcher e espeak-ng), em passos curtos, e o link para as instruções dos outros sistemas. Lembrar que o MP3 com o Kokoro funciona em inglês sem voz instalada.
- Só voz online: aviso discreto de que a voz precisa de internet.
- Variante diferente: aviso discreto com o nome da variante usada.
- Nada é guardado: o aviso volta na próxima visita enquanto faltar a voz.
- Acessível por teclado e leitor de tela, com os tokens de css/base.css.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas de IDIOMAS_INTERFACE. Atualizar docs/ARQUITETURA.md (voz) e o CHANGELOG com a versão nova. Marcar no PLANO-DE-MELHORIAS.md a parte do A1b comprovada por teste.
- Testes: cada resultado da regra (variante, idioma-base, só online, nenhuma), lista vazia que chega depois pelo `voiceschanged`, idiomas com escrita não latina, instruções por sistema, aviso que some quando a voz aparece, textos nos 8 idiomas e teste de ponta a ponta (Prompt 18) com o navegador sem vozes.

## Validação
`npm run check`. Conferir num Windows sem a voz de um idioma, num Android e num Linux sem speech-dispatcher, se houver, e registrar o resultado.

## Git
- Branch: `feat/verificar-voz`.
- Commit: `feat: warn when no voice is installed for the material language`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Regra, avisos, instruções por sistema, sistemas conferidos, testes e limitações.
```
