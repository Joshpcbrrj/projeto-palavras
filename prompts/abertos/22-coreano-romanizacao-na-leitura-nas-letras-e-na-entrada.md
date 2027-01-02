# PROMPT 22 — Coreano: romanização na leitura, nas letras e na entrada

**Critério da revisão de qualidade (Decisão 94)** — Definir precedência entre romanização informada e gerada. Testar pontuação e versos.

- [ ] Feito

```txt
Escopo: romanização revisada do coreano (Revised Romanization) calculada a partir do hangul, exibida nos modos Palavras, Frases e Texto, no PDF e no EPUB; letras com a romanização linha a linha (como nos sites de letras de K-pop); e respostas digitadas em romanização no ditado e no quiz. Fica fora: gerar hangul a partir de texto só em romanização, interface do app em coreano e IPA do coreano.

Contexto: Projeto "Aprendendo Palavras". Decisões 18, 35, 36, 37, 38 e 40. Os prompts anteriores a este na fila já estão concluídos. O coreano já é idioma de estudo (`ko-KR` em IDIOMAS): o app reconhece o hangul (js/text/idioma.js) e desenha o coreano como imagem no PDF (js/pdf/raster.js). O japonês ganhou rōmaji na leitura (Prompts 15 e 16) e na entrada (Prompt 18), e os materiais com origem (Prompts 19 a 21) trouxeram as letras de música. Muita gente aprende coreano com K-pop: os sites de letras trazem cada linha em hangul seguida da romanização, com linhas em inglês repetidas, vocais de apoio entre parênteses e palavras em inglês no meio do coreano. Diferente do japonês com kanji, o hangul é fonético: a romanização sai por regras, sem dicionário, e vale também em Frases e Texto.

Tarefa: Mostrar a romanização do coreano onde hoje aparece o hangul, aproveitar a romanização que vem junto da letra e aceitar respostas digitadas em romanização.

## 1. Levantamento antes de editar
- Ler a detecção de idioma, o rasterizador do PDF, a escolha da escrita da leitura do japonês (Prompts 15 e 16), o rōmaji como entrada (Prompt 18), o tipo "Letra de música" (Prompt 19) e a comparação de respostas do ditado e do quiz. Conferir os nomes em prompts/nomes.md.
- Conferir como as vozes coreanas dos navegadores (Windows, macOS, Android, iPhone) leem hangul, hangul com palavras em inglês e texto entre parênteses. Apresentar o plano e aguardar aprovação.

## 2. Romanização (função pura, por exemplo `hangulToRomanization` em js/text/)
- Romanização revisada oficial da Coreia do Sul (2000): decompor cada sílaba (Unicode) em inicial, vogal e final, com a tabela completa (eo, eu, ae, oe, wi, ui; g/k, d/t, b/p no começo e no fim da sílaba).
- Regras de pronúncia, como nos materiais de estudo: ligação da consoante final com a vogal seguinte, nasalização (있네 → inne), lateralização (ㄴ e ㄹ → ll), aspiração com ㅎ e palatalização (같이 → gachi). Hífen só onde a romanização ficaria ambígua (a pessoa pode desligar).
- Sem dicionário: os casos que dependem da palavra (inserção de ㄴ em palavras compostas, por exemplo) ficam listados nos testes como diferenças conhecidas.
- Trecho que não é hangul (palavras em inglês, números, pontuação) fica como está.

## 3. Exibição
- Com material em coreano, a escolha da escrita da leitura (o mesmo lugar do japonês) oferece: hangul, romanização ou os dois, com "os dois" como padrão: a romanização em cima de cada linha ou de cada palavra (princípio da Decisão 41; o Prompt 24 unifica a exibição para todas as escritas não latinas). Vale nos modos Palavras, Frases e Texto, no leitor com realce e nos flashcards.
- PDF e EPUB, avulsos e do Caderno: a forma escolhida. No PDF, o hangul continua desenhado como imagem e a romanização sai como texto selecionável; no EPUB, as duas como texto, com lang="ko" e lang="ko-Latn".
- A voz sempre recebe o hangul. Os vocais de apoio entre parênteses podem aparecer menores e ser pulados na leitura (opção).

## 4. Letras com a romanização linha a linha
- Ao colar uma letra em que cada linha em hangul vem seguida de uma linha em letras latinas, o app reconhece os pares e pergunta uma vez: "Esta letra traz a romanização em cada linha. Usar como leitura?". Cada par vira uma frase: o hangul é o texto, e a romanização da pessoa é a leitura, no lugar da calculada.
- Linhas em inglês repetidas (a linha e a "romanização" iguais) viram uma linha só. Linhas em branco separam estrofes (Prompt 19), palavras em inglês dentro de uma linha coreana ficam como estão, e um par que não bate (linhas em quantidade diferente) é mostrado para a pessoa ajustar.
- Texto só em romanização, sem hangul: o app avisa que a voz coreana precisa do hangul. A conversão romanização → hangul é ambígua e fica fora.
- Combina com o tipo "Letra de música" (Artista e Música) e com os complementos do Prompt 21 (tradução embaixo de cada linha, completar o texto).

## 5. Responder digitando em romanização
- No ditado e no quiz com coreano, a resposta pode ser digitada em hangul ou em romanização. A comparação normaliza as duas romanizações (minúsculas, sem espaços, hífens e apóstrofos) e aceita variantes comuns (ŏ e eo, ŭ e eu, McCune-Reischauer sem diacríticos).
- O resultado mostra a forma certa em hangul e em romanização.

## 6. Formato
- A romanização calculada não é guardada. A romanização trazida pela letra fica num campo opcional por frase (o Caderno v1 permite), e o Prompt 32 (formato final) o mantém. O texto do material não muda.

## 7. Textos, documentação e testes
- Textos nos 8 idiomas de IDIOMAS_INTERFACE (opção de escrita, pergunta dos pares, aviso de texto só em romanização, resultado do ditado). Atualizar docs/ARQUITETURA.md, os docs/FORMATO-*.md, o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Registrar a Decisão 40 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: tabela de iniciais, vogais e finais, cada regra de pronúncia, hífen, diferenças conhecidas, trecho não hangul, exibição nas três formas nos três modos, PDF e EPUB, voz recebendo só hangul, parênteses, detecção dos pares (inglês repetido, estrofes, par que não bate, palavras em inglês no meio), texto só em romanização, ditado e quiz em hangul e em romanização com variantes, campo opcional no Caderno, textos nos 8 idiomas e teste de ponta a ponta (colar uma letra com hangul e romanização, estudar e fazer o ditado digitando a romanização).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir com a voz coreana do Windows, do Android e do iPhone (se houver aparelho) e o PDF e o EPUB de uma letra num leitor real. Registrar o resultado.

## Git
- Branch: `feat/coreano-romanizacao`.
- Commit: `feat: add Korean romanization for reading, lyrics and typed answers`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Tabela e regras da romanização, diferenças conhecidas, vozes testadas, detecção dos pares, comportamento no ditado e no quiz, testes e limitações.
```
