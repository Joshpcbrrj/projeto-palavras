# PROMPT 66 — Fila do dia nos Cadernos abertos e meta escolhida pela pessoa

**Critério da revisão de qualidade (Decisão 94)** — Reutilizar classificação de 4 e revisar escopo da meta quando um Caderno for fechado.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** A fila do dia só traz lições marcadas como "Estudar esta lição", de Cadernos com modo de revisão (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 74 (12/12/2026):** O calendário de revisões dos Cadernos abertos chega antes, na [Prompt 4](04-calendario-de-revisoes.md), com o módulo puro das lições de cada dia. A fila do dia usa esse módulo e acrescenta o tempo estimado, a ordem, o limite e a meta, sem refazer o calendário.

```txt
Escopo: (1) fila do dia: as revisões de hoje e as atrasadas de todos os Cadernos abertos numa lista só, com tempo estimado, na ordem e no limite que a pessoa escolher; (2) meta escolhida pela pessoa: lições ou minutos por dia, opcional, nas preferências do Caderno. Fica fora: notificações, pontos, rankings e guardar algo no navegador.

Contexto: Projeto SkillHNotes. Decisões 9, 20, 37, 44 e 45. Os prompts anteriores a este na fila já estão concluídos. A tela Revisar já abre vários Cadernos ao mesmo tempo e mostra as revisões de hoje de cada um, e as estatísticas (Prompt 53) e o histórico (Prompt 52) já existem. Com vários Cadernos (Decisão 44), a pessoa precisa ver num lugar só o que tem para hoje e decidir quanto vai estudar. A meta é um combinado da pessoa com ela mesma, sem cobrança.

Tarefa: Criar a fila do dia e a meta opcional.

## 1. Levantamento antes de editar
- Ler a tela Revisar com vários Cadernos, a situação das revisões (Prompt 20, feito), o registro dos dias de estudo (Decisão 9), as estatísticas (Prompt 53), o histórico (Prompt 52) e as preferências de estudo (Decisão 20). Conferir se o app já mede o tempo de estudo; se não mede, a estimativa sai da quantidade de itens. Apresentar o plano e aguardar aprovação.

## 2. Fila do dia
- Uma lista única com as lições de hoje e as atrasadas de todos os Cadernos abertos, cada uma com o nome do Caderno, a etapa e o tempo estimado.
- A pessoa escolhe a ordem (atrasadas primeiro, por Caderno, as mais curtas primeiro ou arrastando) e um limite ("hoje, 10 minutos" ou "3 lições"). O que passar do limite fica visível como "para depois", sem mudar data nenhuma.
- Estudar pela fila abre a revisão de cada lição no próprio Caderno, e cada Caderno estudado ganha a versão nova no download, como hoje. A ordem e o limite valem só para a visita, sem nada guardado.

## 3. Meta escolhida pela pessoa
- Campo opcional nas preferências do Caderno: lições por dia ou minutos por dia (se o tempo for medido). Vazio, não aparece nada.
- O painel mostra o andamento do dia em relação à meta, num tom leve ("2 de 3 lições hoje"), sem aviso de falha, e o PDF e o EPUB do Caderno trazem a meta no painel de estudo.
- Campo opcional no formato, atualizando o JSON Schema e os arquivos de referência (Prompt 31).

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: fila com um e vários Cadernos, atrasadas e de hoje, cada ordem, limite por lições e por minutos, "para depois" sem mudar datas, estimativa de tempo, meta vazia e preenchida, andamento do dia, meta no PDF e no EPUB, Caderno sem o campo, schema, textos nos 8 idiomas e teste de ponta a ponta (três Cadernos abertos, fila de 10 minutos).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir a fila no celular com três Cadernos abertos.

## Git
- Branch: `feat/fila-do-dia-e-meta`.
- Commit: `feat: add the daily queue across notebooks and an optional goal`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Fila (ordens, limites, estimativa), meta, campo novo, testes e limitações.
```
