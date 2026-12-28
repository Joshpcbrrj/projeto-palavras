# PROMPT 70 — Estudo rápido de 5 minutos e continuar de onde parei

**Critério da revisão de qualidade (Decisão 94)** — Conferir interrupção e retomada sem armazenamento permanente. Explicitar quando baixar o progresso.

- [ ] Feito

> **Ajuste da Decisão 81 (17/12/2026):** O "continuar de onde parei" aparece em "Continuar", na tela inicial (Decisão 80c, [Prompt 3](../feitos/03-fluxo-por-conteudo-etapa-base.md)), junto do "Abrir marcador". Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: (1) estudo rápido: uma rodada curta com itens das lições atrasadas e de hoje, para a fila do banco ou o ônibus; (2) continuar de onde parei: a posição do último estudo vai no arquivo baixado e o app oferece retomar. Fica fora: guardar a posição no navegador e mudar a etapa das lições pela rodada rápida.

Contexto: Projeto SkillHNotes. Decisões 9, 23, 37, 44 e 45. Os prompts anteriores a este na fila já estão concluídos: a fila do dia (Prompt 66) junta as revisões dos Cadernos abertos. No dia a dia, muitas vezes só há cinco minutos, e quem fecha o navegador no meio de uma lição quer voltar ao mesmo ponto.

Tarefa: Criar o estudo rápido e o continuar de onde parei.

## 1. Levantamento antes de editar
- Ler a fila do dia (Prompt 66), os níveis "Entendi" e "Revisar" por item (Decisão 23), a revisão (22, feito) e o que o arquivo baixado já guarda da sessão. Apresentar o plano e aguardar aprovação.

## 2. Estudo rápido
- Botão "5 minutos" (a pessoa pode trocar por 3 ou 10) na fila do dia e no painel do Caderno: itens das lições atrasadas e de hoje, primeiro os marcados "Revisar", com voz e as camadas do texto.
- Os itens podem ser marcados "Entendi" ou "Revisar", e o dia conta como dia de estudo (Decisão 9). A etapa e a data das lições não mudam: a revisão da lição inteira continua com "Lembrei" e "Preciso rever".

## 3. Continuar de onde parei
- Ao baixar o Caderno ou o material avulso, a última lição e a posição (item ou parágrafo) vão num campo opcional. Ao abrir o arquivo, "Continuar de onde parei" leva ao mesmo ponto.
- Campo opcional no formato, atualizando o JSON Schema e os arquivos de referência (Prompt 31). Nada é guardado no navegador.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), o docs/FORMATO-CADERNO.md, o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: rodada de 3, 5 e 10 minutos, escolha dos itens (atrasadas, "Revisar" primeiro), vários Cadernos, Caderno sem atrasadas, níveis por item, dia de estudo registrado, etapa e data mantidas, posição salva no download e retomada, posição de uma lição apagada, arquivo sem o campo, schema, textos nos 8 idiomas e teste de ponta a ponta (cinco minutos no celular).

## Validação
`npm run check`. Conferir no celular: rodada de 5 minutos, baixar, reabrir e continuar.

## Git
- Branch: `feat/estudo-rapido-e-continuar`.
- Commit: `feat: add a five-minute session and resume where you left off`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Rodada rápida (escolha dos itens, regras), posição salva, campo novo, testes e limitações.
```
