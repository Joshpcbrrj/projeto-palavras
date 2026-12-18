# PROMPT 72 — Capturar expressões no leitor sem interromper a leitura

**Critério da revisão de qualidade (Decisão 94)** — Preservar posição no leitor e permitir cancelar a captura sem criar conteúdo parcial.

- [ ] Feito

```txt
Escopo: capturar expressões de várias palavras, com a frase e uma nota opcional, no leitor de Textos. Fica fora: significado automático, API de dicionário, tradução de conteúdo.

Contexto: Projeto SkillHNotes. O leitor já captura palavras com a frase de origem (D5), abre links de dicionário (D3) e oferece "Estudar palavras capturadas". As capturas viajam no pacote do material e na lição de Texto do Caderno. O glossário (Prompt 56) mostra os itens do Caderno.

Tarefa: Permitir capturar uma expressão inteira e anotar o significado sem parar a leitura.

## 1. Levantamento antes de editar
- Ler a captura atual (como a palavra é escolhida, onde fica, como entra no pacote e na lição), o A–B por seleção (H7, que também usa seleção) e o glossário. Apresentar o plano e aguardar aprovação.

## 2. Capturar
- Selecionar várias palavras da frase e "Capturar expressão", sem conflito com o A–B por seleção (escolha clara entre as duas ações).
- Alternativa pelo teclado, sem mouse: escolher o início e o fim da expressão na frase atual.
- Nota ou significado opcional, digitado num campo pequeno, sem pausar o áudio.
- A expressão entra nas capturas, com a frase, e segue o mesmo caminho até o pacote, o Caderno e o glossário. Sem campo novo se o formato atual comportar; se não, campo opcional (Decisão 13), com o schema do Prompt 31.

## 3. Textos, documentação e testes
- Textos nos 8 idiomas. Formatos, guia de uso, CHANGELOG com a versão nova. Marcar no plano.
- Testes: seleção de várias palavras, japonês e chinês (sem espaços), seleção sobre texto bilíngue (só o original), conflito com o A–B, teclado, nota, ida e volta pelo PDF e pelo EPUB, glossário mostrando a expressão, textos nos 8 idiomas e ponta a ponta.

## Validação
`npm run check`. Conferir no navegador, no celular (seleção por toque) e no painel lateral da extensão.

## Git
- Branch: `feat/capturar-expressoes`.
- Commit: `feat: capture multi-word expressions in the reader`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Como a captura funciona, formato, conflito com o A–B, testes e limitações.
```
