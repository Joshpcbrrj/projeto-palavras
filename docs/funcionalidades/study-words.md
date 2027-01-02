# Palavras

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                   |
| Acesso   | Subpágina Idiomas, "Palavras" (`#/palavras`); "Estudar palavras capturadas" na tela Texto; arquivo aberto em "Ler"; conteúdo de Palavras em revisão                                                                                                                                                                                                          |
| Módulos  | [`screens/StudyScreen.js`](../../js/screens/StudyScreen.js) e [`screens/study/`](../../js/screens/study/) (`quiz.js` e os passos comuns), [`study/quiz-options.js`](../../js/study/quiz-options.js), [`study/session.js`](../../js/study/session.js), [`text/extract.js`](../../js/text/extract.js), [`text/common-words.js`](../../js/text/common-words.js) |
| Testes   | [`study-screen.test.js`](../../tests/study-screen.test.js), [`study-round.test.js`](../../tests/study-round.test.js), [`study-pure-steps.test.js`](../../tests/study-pure-steps.test.js), [`session.test.js`](../../tests/session.test.js), [`extract.test.js`](../../tests/extract.test.js), [`e2e/study.spec.js`](../../e2e/study.spec.js)                 |
| Formatos | [FORMATO-PDF](../FORMATO-PDF.md) e [FORMATO-PROGRESSO, "`sessao` em Palavras e Frases"](../FORMATO-PROGRESSO.md#sessao-em-palavras-e-frases)                                                                                                                                                                                                                 |
| Decisões | 19, 126(e) e 129                                                                                                                                                                                                                                                                                                                                             |
| Origem   | [Prompt 2a (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/d6044e6ebbd34e59736b6e1ed7e5e8bf3e560983/prompts/feitos/02a-correcoes-do-estudo.md), [Prompt 87 (encerrado)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3986c54938c8a83207e5d5b7b7b0f56a4ecae5cd/prompts/feitos/87-ouvir-e-lembrar-revisao-por-audio-em.md)                 |

## Objetivo

Estudar vocabulário em flashcards, com significado, nota e contexto.

## Fluxo normal

Os mesmos quatro passos de [Frases](study-sentences.md): material, configurar, estudar e resultado. Quantidade padrão: até 100. Pausa padrão entre os itens: 2 s.

## Modos

- **Quiz de reconhecimento:** palavra → significado ou significado → palavra. Até quatro opções: a resposta certa sempre entra, com até três distratores sorteados. Pede significados em pelo menos duas palavras ("Para usar o quiz, adicione significados a pelo menos duas palavras.").

As palavras erradas no quiz podem ser treinadas de novo no resultado, com "Repetir só o que faltou". As regras estão em [Frases](study-sentences.md#repetir-só-o-que-faltou).

## Regras e limites

- Palavras informadas diretamente ficam, mesmo as comuns do idioma. Quando as palavras saem de um texto (na tela Texto ou num arquivo da tela Revisar), as muito comuns (artigos, pronomes, preposições) ficam de fora por padrão (`ignorarComuns`). A lista própria existe só para o inglês; nos outros idiomas, nada é filtrado.
- Japonês e chinês são divididos com `Intl.Segmenter` quando o navegador tem; sem ele, pelos espaços.
- A palavra capturada no Texto leva a frase de origem como contexto, no cartão e no PDF.

## Alternativas

Exportar para o Anki: [TSV](anki-export.md). Revisão de um conteúdo de Palavras do Caderno: [Revisar um conteúdo](notebook-review.md).

## Privacidade

A sessão fica só na memória. Para continuar depois: [Marcador](bookmark.md).

## Acessibilidade e idiomas

Espaço e Enter usam as mesmas funções dos botões. Com um diálogo aberto, os atalhos não agem no estudo por trás dele. A recusa do quiz acontece antes de mudar o estado. Textos nos 8 idiomas.

## Evolução

Quiz como opção de cada conteúdo, em Palavras e Frases: [Prompt 7](../../prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md) (Decisão 129d). Fonética no modo Palavras: [Prompt 15](../../prompts/abertos/15-fonetica-no-modo-palavras-opcao-tela-e.md).
