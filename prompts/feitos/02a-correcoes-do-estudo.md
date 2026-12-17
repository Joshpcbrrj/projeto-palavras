# PROMPT 2a — Correções do estudo achadas na revisão do Prompt 2

- [x] Feito

```txt
Escopo: corrigir os quatro bugs antigos da tela de estudo que o `/code-review` achou nos PRs do Prompt 2 (#108 e #109) e que aquele PR, sem mudança de comportamento, não podia corrigir. Correção, sem tela nova, sem texto novo e sem mudança de formato. Fica para depois: qualquer outra melhoria do quiz, da escuta ou dos atalhos (vai para o relatório).

Contexto: Projeto SkillHNotes. Prompt de correção criado no ciclo 05 do Prompt 2 (17/12/2026), por escolha do dono do projeto, antes do Prompt 3; não pede ciclo 05 depois (não é etapa). Os bugs foram conferidos no código da `main` 9cb2605 (3.42.3):
1. **Quiz sem a resposta certa:** `quizOptions` (js/study/quiz-options.js) embaralha a correta com todos os distratores e corta em 4 (`shuffle([...correct, ...distractors]).slice(0, 4)`). Com 5 ou mais significados, a correta pode ficar de fora, e a sessão trava se a pessoa errar (o quiz espera o acerto para avançar).
2. **Espaço não para a escuta:** o atalho Espaço (`' ': () => s.alternar()`, js/screens/study/session.js) pausa a sessão, mas não chama `screen.listeningControl?.abort()`, como o botão Pausar faz. O áudio da escuta ativa continua.
3. **Estado mudado antes da recusa do quiz:** `startSession` (js/screens/study/session.js) chama `screen.setPendingChanges(true)` e limpa `screen.marcacoesEscuta` antes de recusar a seleção sem significado ("Nenhuma palavra selecionada tem significado para o quiz."). A recusa deixa a tela com alterações pendentes e sem as marcações da escuta retomada.
4. **Enter sem destravar o áudio:** o atalho Enter chama `screen.pronounce` (ou `listenActiveSentence`) sem `speaker.unlock()`, ao contrário do botão Ouvir. No Safari e no celular, o primeiro Enter pode não tocar.

Tarefa: Corrigir os quatro, cada um com um teste que falha antes e passa depois.

## 1. Pré-condições
- O ciclo 05 do Prompt 2 está mesclado na `main`, e `npm run check` passa.
- Quadro de decisões no início (CLAUDE.md). Questão a decidir no quadro: na 1, a regra das opções (proposta: a correta sempre entra, mais até 3 distratores escolhidos ao acaso, e depois embaralha; a lista de opções nunca passa de 4).

## 2. Como corrigir
- Usar superpowers:systematic-debugging e superpowers:test-driven-development: reproduzir cada bug num teste antes de mexer.
- 1: a regra fica em js/study/quiz-options.js (puro, 100% de cobertura). Teste com 5, 6 e 10 significados e o embaralhamento substituído, nas duas direções do quiz.
- 2 e 4: no atalho do teclado, repetir o que o botão faz (pausar a escuta; destravar o áudio). Preferir uma função só, chamada pelo botão e pelo atalho, para não divergirem de novo.
- 3: recusar antes de mudar qualquer estado da tela.
- Não mudar ids, seletores, textos, chaves de tradução nem formatos.

## 3. Testes
- Unitários para os quatro (o 2, o 3 e o 4 no teste da tela de estudo, com o `speaker` e o `listeningControl` simulados).
- Ponta a ponta: o e2e/study.spec.js continua passando; no WebKit, `--project=webkit --repeat-each=5` só desse arquivo.

## Validação
`npm run check`. No navegador (computador e celular): quiz com 6 palavras de significados diferentes, errar de propósito e ver a sessão seguir; escuta ativa, pausar com Espaço e conferir que o áudio para; tocar com Enter na primeira palavra.

## Git
- Branch: `fix/correcoes-do-estudo`. Versão: terceiro número (3.42.4), com a entrada no CHANGELOG (e as entradas de "Não lançado" levadas para ela).
- Commit: `fix: keep the right quiz answer and align study shortcuts with buttons`.
- Marcar "Feito" e mover este arquivo para prompts/feitos/, atualizando os links (prompts/README.md e PLANO-EVOLUCAO.md).

## Relatório final
Os quatro bugs, a causa e o teste de cada um; o que mais a investigação achou (para o relatório, não para este PR). Próximo: o Prompt 3, sem ciclo 05 entre os dois.
```
