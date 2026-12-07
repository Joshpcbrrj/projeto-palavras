# PLANEJAMENTO 05 — Ciclo: validar e replanejar

Prompt que se repete: executar depois do merge de cada etapa E0N (e, se o dono quiser, antes de cada prompt da fila 14–89). Não tem caixa "Feito"; cada execução fica registrada no "Diário de aprendizado" do PLANO-EVOLUCAO.md.

```txt
Escopo: validar a etapa que acabou de ser mesclada, registrar o aprendizado e deixar pronta só a próxima etapa. Sem código. Arquivos que este prompt grava: PLANO-EVOLUCAO.md, o próximo prompt (novo E0N ou ajuste do próximo prompt da fila), prompts/README.md, DECISOES.md se o dono decidir algo e, se preciso, CLAUDE.md.

Contexto: SkillHNotes (Decisão 47), desenvolvimento iterativo (Decisão 48). Ler a seção "Próximas etapas" e o "Diário de aprendizado" do PLANO-EVOLUCAO.md para saber qual etapa acabou.

Tarefa: Fechar o ciclo da última etapa e preparar a seguinte.

## 1. Validar o resultado
- main atualizada; `npm run check` passa (rodar e mostrar os números).
- Conferir no navegador do app (npm run dev; claro, escuro, celular) o que a etapa prometeu nos critérios de conclusão. Para fluxos de arquivo, gerar e reabrir PDF, EPUB e JSON.
- Comparar o relatório final do PR da etapa com o prompt dela: o que ficou de fora, o que foi além, pendências manuais.
- Usar superpowers:verification-before-completion: nada de "pronto" sem evidência.

## 2. Registrar o aprendizado
No "Diário de aprendizado" do PLANO-EVOLUCAO.md, uma entrada com data, etapa, versão, o que funcionou, o que surpreendeu, o que a arquitetura precisa ajustar e as pendências. Se a arquitetura ou o modelo de dados mudarem, atualizar a seção correspondente e dizer por quê.

## 3. Replanejar
- Reavaliar "Próximas etapas" e "Horizonte" com o que se aprendeu: manter, juntar, dividir, adiar ou descartar. Mudança de escopo ou de prioridade é decisão do dono: perguntar antes.
- Manter sempre de 2 a 3 etapas detalhadas à frente: escrever o próximo E0N se faltar (no formato do prompt 04, passo 3) ou ajustar o próximo prompt da fila existente se ele for o próximo a rodar.
- Se o próximo da fila for um prompt antigo (14–89), conferir com um subagente Explore se ele ainda bate com o código e com as decisões novas, e ajustar só ele.
- Atualizar a lista "Ordem" do prompts/README.md.

## Validação
`npm run check`. O PLANO-EVOLUCAO.md tem a entrada nova no diário, e a próxima etapa tem um prompt pronto, com caminhos reais.

## Git
- Branch: `docs/ciclo-<etapa>` (por exemplo, `docs/ciclo-e01`). Versão: terceiro número, entrada no CHANGELOG.
- Commit: `docs: close <etapa> cycle and plan the next stage`.
- Abrir PR com o template. Não fazer push sem autorização.

## Relatório final
Resultado da validação (com números), aprendizado em três linhas, o que mudou no plano e qual prompt executar em seguida.
```
