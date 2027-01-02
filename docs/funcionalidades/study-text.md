# Textos: leitura e shadowing

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                             |
| Acesso   | Subpágina Idiomas, "Textos" (`#/texto`); arquivo aberto em "Ler"; conteúdo de Texto em revisão                                                                                                                                                                                                                                                         |
| Módulos  | [`screens/TextScreen.js`](../../js/screens/TextScreen.js) e [`screens/text/`](../../js/screens/text/) (`editor.js`, `reader.js`, `playback.js`, `vocabulary.js`, `cloze.js`, `export.js`), [`audio/reader.js`](../../js/audio/reader.js), [`text/extract.js`](../../js/text/extract.js), [`study/study-result.js`](../../js/study/study-result.js)     |
| Testes   | [`text-screen.test.js`](../../tests/text-screen.test.js), [`e2e/text-speech.spec.js`](../../e2e/text-speech.spec.js), [`text-router.test.js`](../../tests/text-router.test.js), [`text-export.test.js`](../../tests/text-export.test.js), [`extract.test.js`](../../tests/extract.test.js), [`study-result.test.js`](../../tests/study-result.test.js) |
| Formatos | Pacote v3 do Texto: [FORMATO-PDF](../FORMATO-PDF.md#pacote-de-dados-versão-3); progresso: [FORMATO-PROGRESSO, "`sessao` em Texto"](../FORMATO-PROGRESSO.md#sessao-em-texto)                                                                                                                                                                            |
| Decisões | 41 e 42 (camadas do texto), 81(h) (tradução embaixo ou ao final)                                                                                                                                                                                                                                                                                       |
| Origem   | Anterior à fila de prompts ([PLANO-DE-MELHORIAS](../plans/PLANO-DE-MELHORIAS.md))                                                                                                                                                                                                                                                                      |

## Objetivo

Ouvir um texto frase a frase e praticar a pronúncia, com o texto da própria pessoa.

## Fluxo normal

1. **Editar:** colar, digitar ou abrir um `.txt` ou `.md`; título, fonte, nível e a tradução alinhada (opcional).
2. **Ouvir:** o leitor fala frase a frase, com destaque da frase atual, velocidade ajustável, pausa, repetição, voltar e avançar, repetição A–B e escada de velocidade.
3. **Shadowing:** oculta o texto e deixa revelar quando quiser, com pausa para repetir.
4. Marcar trechos "Revisar" enquanto ouve.
5. Em "Praticar este texto", estudar as palavras ou as frases dele. Em "Guardar este estudo", criar um Caderno ou adicionar a um, [baixar os arquivos](material-export.md) ou salvar o [Marcador](bookmark.md).

## Alternativas

- **Guardar vocabulário com contexto:** selecionar uma palavra ou expressão no leitor e "Adicionar seleção". A palavra entra com a frase de origem e fica destacada no texto. Links para o Cambridge Dictionary e o YouGlish (inglês). "Estudar palavras capturadas" abre Palavras.
- **Cloze:** exercício de lacuna com uma palavra capturada ou com a frase atual.
- **Vindo do editor:** "Estudar agora", no [Texto com tradução](content-create.md#texto-com-tradução), abre o texto aqui, com a tradução. O conteúdo ainda não foi salvo, e sair pergunta antes.
- Revisão de um conteúdo de Texto do Caderno: [Revisar um conteúdo](notebook-review.md).

## Regras e limites

- O texto é dividido em trechos curtos para a fala (o Chrome corta falas longas e o pausar é instável no Android).
- A tradução alinhada vai embaixo de cada trecho. A forma latina em cima da escrita não latina chega com o Prompt 24.
- Trocar de aba ou sair da tela silencia tudo: a leitura, a tradução, o teste de voz e a frase da lacuna.
- O fim da leitura agenda a próxima revisão do material.

## Erros

Sem voz para o idioma: [Aviso de voz ausente](voice-status.md). Se a frase da lacuna falhar, um aviso aparece; interrompê-la com outra fala, ao trocar de aba ou ao sair não é falha.

## Privacidade

O texto fica só na memória da página. Sair com uma sessão não salva pergunta antes ([Privacidade](privacy.md)).

## Acessibilidade e idiomas

Controles por teclado, que esperam enquanto há um diálogo aberto. Destaque da frase atual não depende só da cor. Textos nos 8 idiomas.

## Evolução

Camadas ligáveis (forma latina, original e tradução): [Prompt 24](../../prompts/abertos/24-camadas-do-texto-forma-latina-original-e-traducao.md). Livros com narração e Destaques: [Prompt 8](../../prompts/abertos/08-leitura-de-livros-com-narracao-e-destaques.md).
