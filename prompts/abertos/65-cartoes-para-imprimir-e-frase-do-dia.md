# PROMPT 65 — Cartões para imprimir e frase do dia do Caderno

**Critério da revisão de qualidade (Decisão 94)** — Conferir margens, cortes e pilha de frente e verso com impressão real antes de marcar como concluído.

- [ ] Feito

```txt
Escopo: (1) cartões para imprimir: um PDF de flashcards para recortar, com as camadas do texto; (2) frase do dia: ao abrir o Caderno, uma frase de uma lição da pessoa, com áudio. Fica fora: notificações, guardar algo no navegador e escolher frases fora do Caderno aberto.

Contexto: Projeto SkillHNotes. Decisões 37, 42 e 43. Os prompts anteriores a este na fila já estão concluídos: as camadas do texto (Prompt 24) mostram forma latina, original e tradução, e o Caderno tem o jardim de lições (Prompt 59) e o estilo escolhido pela pessoa (Prompt 60). Muita gente revisa melhor longe da tela, com cartões de papel; e um convite leve ao abrir o Caderno ajuda a voltar a estudar sem cobrança.

Tarefa: Gerar cartões para imprimir e mostrar a frase do dia ao abrir o Caderno.

## 1. Levantamento antes de editar
- Ler a geração do PDF (jsPDF e o rasterizador), as camadas (Prompt 24), o estilo do Caderno (Prompt 60) e a abertura do Caderno. Apresentar o plano e aguardar aprovação.

## 2. Cartões para imprimir
- No download de uma lição, de várias ou do Caderno: "Cartões para imprimir". Um PDF A4 ou Carta com 8 ou 10 cartões por folha, linhas de corte e frente e verso alinhados para impressão dos dois lados (a frente com o original e a forma latina em cima; o verso com a tradução e, nos textos sagrados, a referência).
- Modo Palavras: a palavra na frente, o significado e a frase de origem no verso. A cor de destaque do Caderno (Prompt 60) entra discretamente.
- Escrita não latina desenhada como imagem, como no PDF de hoje; conferir a qualidade na impressão.

## 3. Frase do dia
- Ao abrir um Caderno, o painel mostra uma frase de uma lição dele, escolhida de forma determinística pela data (a mesma frase o dia inteiro, sem guardar nada), de preferência das lições atrasadas ou de hoje. Botões: ouvir e revisar a lição.
- Nada é guardado no navegador nem no arquivo, e não há notificação: o convite aparece só quando a pessoa abre o Caderno.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: cartões por folha nos dois tamanhos, frente e verso alinhados, modos Palavras e Frases, escrita não latina, referência dos textos sagrados, cor de destaque, escolha da frase do dia pela data (mesma frase no mesmo dia, preferência pelas atrasadas, Caderno sem lições), ouvir e revisar, textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check`. Imprimir uma folha de cartões frente e verso e conferir o alinhamento e o corte.

## Git
- Branch: `feat/cartoes-e-frase-do-dia`.
- Commit: `feat: add printable cards and the notebook phrase of the day`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Layout dos cartões, impressão conferida, regra da frase do dia, testes e limitações.
```
