# PROMPT 68 — Adiar lições e modo férias

**Critério da revisão de qualidade (Decisão 94)** — Testar retorno de férias, data local, conteúdo sem revisão e compatibilidade com modos anteriores.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Prever a regra do modo de intervalo fixo e do modo "nenhum" (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: (1) adiar uma lição ou as de hoje para amanhã ou para uma data; (2) modo férias: empurrar todas as datas de um Caderno em N dias, sem quebrar a sequência de estudo. Fica fora: mudar a escada de revisão e apagar o histórico.

Contexto: Projeto SkillHNotes. Decisões 9, 21, 37, 44 e 45. Os prompts anteriores a este na fila já estão concluídos. O Gerenciar já muda a data de revisão de uma lição (`definirDataRevisao`, Prompt 24 (feito)), e a sequência de estudo zera quando um dia passa sem estudo. A vida acontece: uma viagem, uma semana de provas, um dia doente. A pessoa decide quando estudar, e o app não pune uma pausa avisada. Easter egg: o Brainiac de _Super Choque_ diria que adiar só atrasa o inevitável; aqui, a revisão espera por você.

Tarefa: Criar o adiar e o modo férias.

## 1. Levantamento antes de editar
- Ler `definirDataRevisao` (24, feito), o cálculo da sequência (js/study/caderno-estudo.js), o calendário do painel, o vencimento por dia em `reviewCalendar` (`js/study/review-calendar.js`), o histórico (Prompt 52) e a revisão adaptativa (70, se integrada). Apresentar o plano e aguardar aprovação.

## 2. Adiar
- Na lição e na fila do dia (Prompt 66): "Adiar para amanhã" e "Escolher data". Nas revisões de hoje: "Adiar todas para amanhã". A etapa não muda; só a data.
- Com a revisão adaptativa (Prompt 55) ligada, adiar segue a regra dela (registrar o atraso, sem inventar uma revisão).

## 3. Modo férias
- No Gerenciar: "Pausar por N dias" (ou de uma data a outra). Todas as datas de revisão do Caderno andam N dias, e a pausa entra num campo opcional (`pausas`, com início e fim) para a sequência não zerar e o calendário mostrar os dias de pausa de outro jeito.
- Encerrar a pausa antes da hora devolve as datas que ainda não chegaram.
- Não conta como dia de estudo (Decisão 9), e a versão nova sai no download (Decisão 21). Campo opcional no formato, atualizando o JSON Schema e os arquivos de referência (Prompt 31); o PDF e o EPUB mostram a pausa no calendário.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o docs/FORMATO-CADERNO.md, o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: adiar uma lição e todas as de hoje, data no passado recusada, etapa mantida, adiar com a revisão adaptativa, pausa de N dias e de datas, sequência mantida na pausa, pausa encerrada antes, pausas sobrepostas, calendário no app, no PDF e no EPUB, Caderno sem o campo, schema, textos nos 8 idiomas e teste de ponta a ponta (uma semana de férias).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir a sequência e o calendário depois de uma pausa simulada.

## Git
- Branch: `feat/adiar-e-modo-ferias`.
- Commit: `feat: postpone lessons and pause a notebook`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Adiar, modo férias, regra da sequência, campo novo, testes e limitações.
```
