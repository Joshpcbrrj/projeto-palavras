# PROMPT 53 — Estatísticas de estudo no app, no PDF e no EPUB

**Critério da revisão de qualidade (Decisão 94)** — Distinguir falta de histórico de uma contagem zero e conferir igualdade entre tela e arquivos.

- [ ] Feito

```txt
Escopo: estatísticas calculadas do Caderno, sem campo novo. Fica para depois: revisão adaptativa (Prompts 54 e 55).

Contexto: Projeto SkillHNotes. O painel do Caderno (P9b) já mostra dias de estudo, sequência, recorde e o calendário (P9c). Desde o Prompt 52, cada lição tem o histórico das revisões. PDF e EPUB andam juntos, e o painel fica antes do sumário nos dois.

Tarefa: Mostrar estatísticas de estudo calculadas na hora a partir do Caderno, no card do app e no painel do PDF e do EPUB.

## 1. Levantamento antes de editar
- Ler o painel e o calendário (app, PDF e EPUB), a classificação das revisões, as palavras repetidas (Prompt 14, feito) e o histórico (Prompt 52).
- Propor a lista final de números, com a definição exata de cada um, e o desenho no app e nos arquivos. Apresentar e aguardar aprovação.

## 2. Números (definições exatas, sem promessa)
- Itens distintos no Caderno (palavras e frases, sem repetir, pela comparação do Prompt 14 (feito)).
- Itens marcados "Entendi" e "Revisar" na última revisão de cada lição. Não usar "palavras aprendidas".
- Taxa de "Lembrei" nas revisões registradas e revisões feitas no dia ou com atraso.
- Revisões e aberturas de cada conteúdo: usar os números do Prompt 7 (PR 1c), sem outra contagem.
- Evolução por semana e por mês: dias de estudo e revisões concluídas.
- Cadernos sem histórico mostram só o que dá para calcular, com a nota "Revisões feitas antes da versão X não entram".

## 3. Onde aparece
- App: seção "Estatísticas" no card do Caderno, recolhível, com tabela legível por leitor de tela. Gráfico, se houver, em SVG com texto equivalente e tokens de css/settings/tokens.css.
- PDF e EPUB: os mesmos números no painel, com a data de cálculo ("Situação em"). Montagem única para os dois formatos.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Formato do Caderno (o que é calculado), guia de uso (o que cada número significa), CHANGELOG com a versão nova. Marcar no plano.
- Testes: cada número com Caderno pequeno e grande, sem histórico, com atraso, semana e mês na virada do ano, itens repetidos contados uma vez, PDF e EPUB com os mesmos números, EPUBCheck, leitor de tela (axe) e textos nos 8 idiomas. Ponta a ponta: abrir um Caderno e conferir a seção.

## Validação
`npm run check`. Conferir no navegador (claro, escuro e celular), num PDF e num EPUB.

## Git
- Branch: `feat/caderno-estatisticas`.
- Commit: `feat: show study statistics for notebooks`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Números e definições, onde aparecem, desempenho em Caderno grande, testes e limitações.
```
