# Frases

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Estudo e revisão

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Acesso   | Subpágina Idiomas, "Frases" (`#/frases`); "Mais tipos" → Frases (citações); arquivo aberto em "Ler"; conteúdo de Frases em revisão                                                                                                                                                                                                                                                                                                                             |
| Módulos  | [`screens/StudyScreen.js`](../../js/screens/StudyScreen.js) e [`screens/study/`](../../js/screens/study/) (`source.js`, `settings.js`, `session.js`, `listening.js`, `dictation.js`, `result.js`, `round.js`, `export.js`), [`study/session.js`](../../js/study/session.js), [`study/dictation-compare.js`](../../js/study/dictation-compare.js), [`study/practice-round.js`](../../js/study/practice-round.js), [`text/extract.js`](../../js/text/extract.js) |
| Testes   | [`study-screen.test.js`](../../tests/study-screen.test.js), [`study-round.test.js`](../../tests/study-round.test.js), [`practice-round.test.js`](../../tests/practice-round.test.js), [`session.test.js`](../../tests/session.test.js), [`study-pure-steps.test.js`](../../tests/study-pure-steps.test.js), [`extract.test.js`](../../tests/extract.test.js), [`e2e/study.spec.js`](../../e2e/study.spec.js)                                                   |
| Formatos | [FORMATO-PDF](../FORMATO-PDF.md) e [FORMATO-PROGRESSO, "`sessao` em Palavras e Frases"](../FORMATO-PROGRESSO.md#sessao-em-palavras-e-frases)                                                                                                                                                                                                                                                                                                                   |
| Decisões | 19 (comparação de itens), 41, 126(e) e 129 (repetir só o que faltou)                                                                                                                                                                                                                                                                                                                                                                                           |
| Origem   | [Prompt 2a (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/d6044e6ebbd34e59736b6e1ed7e5e8bf3e560983/prompts/feitos/02a-correcoes-do-estudo.md), [Prompt 87 (encerrado)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3986c54938c8a83207e5d5b7b7b0f56a4ecae5cd/prompts/feitos/87-ouvir-e-lembrar-revisao-por-audio-em.md)                                                                                                                   |

## Objetivo

Praticar frases completas em flashcards, ouvindo e repetindo.

## Fluxo normal

1. **Material:** colar um texto com frases completas ou abrir um arquivo. As frases são extraídas respeitando a pontuação do idioma.
2. **Configurar:** idioma, quantidade (padrão: até 30), embaralhar (ligado por padrão), áudio, velocidade, repetições e pausa entre os itens (padrão 3 s, de 0,5 a 30 s).
3. **Estudar:** o laço mostra o item, fala, espera o intervalo e avança. Pausar, voltar e avançar cancelam o laço atual antes de outro.
4. **Resultado:** números da sessão, itens com favoritos, significado e nota, "Repetir só o que faltou", "Estudar de novo", "Ver lista", "Novo estudo" e "Início". Depois, o cartão "Guardar este estudo" ([Exportar material](material-export.md)).

## Modos

- **Escuta ativa:** ouvir antes de revelar e marcar cada frase "Entendi" ou "Revisar".
- **Shadowing** (dentro da escuta ativa): repetir junto, com o texto oculto.
- **Ditado:** escrever o que ouviu. A comparação é palavra a palavra, sem diferenciar maiúsculas, acentos e pontuação; um travessão solto não conta como palavra. Ditado e escuta ativa não ligam juntos.

## Repetir só o que faltou

Uma rodada de treino, em Frases e em [Palavras](study-words.md), só com o que faltou na primeira passada (Decisões 126e e 129).

- **O que entra:** a frase marcada "Preciso revisar" na escuta ativa, a palavra errada no quiz e a frase do ditado com erro ou com a resposta revelada. Vale a primeira resposta de cada item. Sem nada disso, o botão não aparece; nos cartões simples, sem pergunta, ele nunca aparece.
- **No fim da rodada, completa ou encerrada no meio:** um resumo, com "Repetir o que ainda falta" e "Voltar ao resultado". O que ficou sem resposta ou sem classificação continua faltando.
- **O que não muda:** as marcas, o progresso, as datas, o Marcador e os arquivos são os da sessão original, com todos os itens. Quem marcou "Revisar" e entendeu na rodada revê a frase em 1 dia do mesmo jeito.
- **Limite:** os erros do quiz e do ditado ficam só na memória. Um estudo continuado pelo [Marcador](bookmark.md) não lembra os erros de antes.

## Alternativas

Recebe itens prontos da tela Revisar (material reaberto ou listas combinadas) e da tela Texto. Revisão de um conteúdo de Frases do Caderno: [Revisar um conteúdo](notebook-review.md).

## Privacidade

A sessão fica só na memória. Sair no meio pergunta antes. Para continuar depois: [Marcador](bookmark.md).

## Acessibilidade e idiomas

Espaço e Enter usam as mesmas funções dos botões. Com um diálogo aberto, os atalhos não agem no estudo por trás dele. Controles com rótulo. Textos nos 8 idiomas.
