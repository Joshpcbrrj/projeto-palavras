# PROMPT 18 — Rōmaji como entrada: ler com a voz japonesa e responder digitando

**Critério da revisão de qualidade (Decisão 94)** — Verificar ambiguidade de entrada e troca de voz sem alterar o texto guardado.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** A resposta digitada em rōmaji é aproveitada pelo [Prompt 18a](18a-digitar-a-resposta.md), que traz "digitar a resposta" a todos os idiomas (Decisão 100j): deixar a conversão numa função pura que ele possa chamar. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

```txt
Escopo: converter rōmaji para kana, ler texto em rōmaji com a voz japonesa e aceitar respostas digitadas em rōmaji no ditado e no quiz. Fica fora: gerar kanji, rōmaji automático a partir de texto com kanji (Decisão 35) e qualquer mudança nos formatos.

Contexto: Projeto "Aprendendo Palavras". Decisões 18, 35 e 36. Os prompts anteriores a este na fila já estão concluídos: o japonês tem leitura em kana (`leituraKana`) no modo Palavras, com a escrita em IPA, hiragana, katakana ou rōmaji Hepburn (função `kanaToRomaji` do Prompt 15), e a interface pode ser escrita em kanji, hiragana ou katakana (Prompt 17). Muita gente aprende japonês com letras de música e textos escritos em rōmaji e digita no teclado comum. Hoje, um texto em rōmaji com o idioma japonês é lido pela voz como letras soltas, e o ditado de uma palavra japonesa só aceita a resposta em kana. Converter rōmaji para kana é uma tabela, sem dicionário, como faz o teclado japonês ao digitar "ka" e aparecer か.

Tarefa: Ler texto em rōmaji com a pronúncia japonesa e aceitar respostas digitadas em rōmaji, sem guardar nada novo.

## 1. Levantamento antes de editar
- Ler a função do Prompt 15 (kana → rōmaji), a escolha da escrita do japonês, os modos Texto e Frases (preparo do texto para a voz, js/audio/speaker.js), o ditado e o quiz (js/screens/StudyScreen.js e js/screens/ReviewScreen.js, conferir os nomes em prompts/nomes.md) e a comparação de respostas que já existe.
- Conferir como as vozes japonesas dos navegadores (Windows, macOS, Android, iPhone) leem hiragana puro e texto latino. Apresentar o plano e aguardar aprovação.

## 2. Conversão rōmaji → kana (função pura, por exemplo `romajiToKana` em js/text/)
- Entrada tolerante: Hepburn com e sem mácron (tōkyō, toukyou, tokyo), wāpuro (ou, uu), Kunrei e Nihon-shiki (si, ti, tu, hu, zi), n, nn e n' para ん, consoante dobrada para っ (kitte → きって, matcha → まっちゃ), sons combinados (kya, sha, cha, ja, jya), vogais longas com mácron virando a vogal dobrada (ō → おう; registrar a escolha entre おう e おお), maiúsculas e pontuação.
- Saída em hiragana, mantendo espaços e pontuação. Trecho que não é rōmaji válido (palavra em inglês, número) fica como está e é marcado, sem travar a leitura.
- Partículas escritas wa, o e e viram わ, お e え (o som é o mesmo). A tela avisa uma vez que a escrita oficial seria は, を e へ.
- Ida e volta com a função do Prompt 15: kana → rōmaji → kana igual ao original nos casos sem ambiguidade, com testes; os casos ambíguos (おう e おお, じ e ぢ) ficam listados nos testes.

## 3. Ler texto em rōmaji
- Com o idioma japonês e um texto em letras latinas nos modos Texto e Frases, o app pergunta uma vez: "Este texto está em rōmaji. Ler com a pronúncia japonesa?" A escolha vale para o material aberto e vai nas preferências de estudo do arquivo gerado (Decisão 20), sem campo novo de conteúdo.
- A voz recebe o hiragana convertido; a tela mostra o rōmaji original, o hiragana ou os dois (opção junto da escolha de escrita do japonês). O realce da frase ou palavra falada continua alinhado ao texto mostrado.
- O texto do material não muda: o PDF, o EPUB e o JSON guardam o rōmaji colado, como hoje.
- O MP3 usa o que o app já tem hoje: se não houver voz japonesa no MP3, o botão explica isso, sem erro. O Prompt 27, que roda depois, revê o MP3 em japonês conforme a prova de conceito das vozes (Prompt 26).

## 4. Responder digitando em rōmaji
- No ditado e no quiz com palavras em japonês, a resposta pode ser digitada em kana ou em rōmaji. A resposta em rōmaji passa por `romajiToKana` e é comparada com `leituraKana`, aceitando as variantes de vogal longa (おう e おお; com e sem a vogal dobrada) e as grafias tolerantes da seção 2.
- O resultado mostra a forma certa em kana e em Hepburn, para a pessoa aprender as duas.
- Sem `leituraKana` (palavra fora do dicionário e sem edição à mão), a comparação continua como hoje.
- Vale também na revisão de uma lição do Caderno (Prompt 22, feito), que usa as mesmas telas.

## 5. Textos, documentação e testes
- Textos nos 8 idiomas de IDIOMAS_INTERFACE (pergunta do rōmaji, aviso das partículas, opção de exibição, resultado do ditado). Atualizar docs/ARQUITETURA.md (conversão e onde é usada), o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Registrar a Decisão 36 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: tabela completa da conversão (cada sílaba, っ, ん antes de vogal e de consoante, sons combinados, vogais longas, mácron, Kunrei, maiúsculas, pontuação, trecho inválido), ida e volta com `kanaToRomaji`, pergunta só para japonês em letras latinas, voz recebendo hiragana, exibição nas três formas, material salvo sem mudança, ditado e quiz aceitando kana, Hepburn, wāpuro e Kunrei, palavra sem leitura, revisão do Caderno, textos nos 8 idiomas e teste de ponta a ponta (colar um texto em rōmaji, ouvir e fazer o ditado digitando).

## Validação
`npm run check`. Conferir com a voz japonesa do Windows, do Android e do iPhone (se houver aparelho) lendo um trecho em rōmaji, e o ditado digitando no teclado comum. Registrar o resultado.

## Git
- Branch: `feat/romaji-entrada`.
- Commit: `feat: read and accept typed romaji for Japanese`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tabela de conversão, escolhas nos casos ambíguos, vozes testadas, comportamento no ditado e no quiz, testes e limitações.
```
