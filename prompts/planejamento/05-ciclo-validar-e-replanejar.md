# PLANEJAMENTO 05 — Ciclo: validar e replanejar

Em cada marco, conferir os IDs previstos na [revisão individual da Decisão 96](otimizacao-desenvolvimento-ia.md), a partir da [rastreabilidade dos 74 IDs](saidas/estabilizacao-13c-rastreabilidade.md), e reescrever o prompt pelo [modelo](../MODELO.md). Registrar por arquivo a recomendação original, decisões posteriores, requisito e teste incorporados, estado e evidência ou justificativa de superação, atualizando a linha do ID na rastreabilidade. Preservar a matriz histórica, a ordem e as divisões aprovadas. A conferência do 3 antecede a retomada de 2b. O ciclo continua após o merge da última parte.

**Marcos da Decisão 94.** Retomar o ciclo após a parte 2b mesclada, depois da [estabilização](../estabilizacao/README.md). Após 6 revisar navegação e acessibilidade. Após 9 preparar o contrato Markdown do 10. Após 10 encaminhar obrigatoriamente a comparação por linhas antes do 11. Após 13 seguir para 13a. Após 13a revisar viabilidade, licenças e contratos antes de 13b. Após 13c preparar o Bloco C, inclusive 19–21 e 24. Usar a [matriz individual](contexto/auditoria-tecnica-2026-12-18.md) na reescrita de cada bloco. Conferir mapas e achados em 29, contratos em 31 e pendências antes do lançamento. Atualizar o diário e conferir os resumos do Notion após os merges.

**Ciclo depois da parte 2b (Decisão 100).** Além do marco acima, este ciclo reescreve a fila e os prompts que a [Decisão 100](../../DECISOES.md#decisões-em-vigor-por-tema) cita (10, 13b, 13c, 50, 51, 52, 55, 66, 70 e os novos), com as condições de entrada e os aceites de cada um, e põe na fila o que ela decidiu e ainda não tem prompt: o `.shn`, a imagem da palavra, a fila do dia básica, digitar a resposta, os distratores em degraus, a importação de TSV, o Caderno de exemplo e o salvar no mesmo arquivo. Põe também na fila, cada um com prompt próprio: os pares que a pessoa confunde, marcados à mão (100i), junto dos distratores em degraus; o piloto do Context7 e o do Chrome DevTools MCP, com os critérios de (g) fixados no plano antes de começar; e o PR de ferramenta do agente de documentação, medido em dois PRs (100n). Leva ao dono, um item por vez, a escolha de quais itens da segunda trilha de lógica pura andam e em que ordem (100f), só entre os que já têm entrada, saída e invariantes definidas. No mesmo ciclo, levar ao dono, uma pergunta por decisão e com o lugar sugerido na fila, as ideias da proposta de 24/12/2026 que ainda não têm decisão:

1. Dica de memória: campo opcional com o truque da pessoa, mostrado depois da correção; avaliar junto do contrato do Prompt 31.
2. Atalhos de teclado nas telas de estudo, com o painel "?" e atalhos de uma letra que dá para desligar (WCAG 2.1.4); junto do redesign (28).
3. Leitura confortável: fonte, tamanho, espaçamento, altura da linha, largura da coluna e contraste, guardados no Caderno (Decisão 100o), sem apresentar fonte como tratamento de dislexia; junto do Prompt 60.
4. Modo foco: um item por tela, em tela cheia, em Palavras, Frases e letras; junto do redesign (28).
5. Capa com imagem própria no PDF e no EPUB; Prompt 60, depois do `.shn`.
6. Desenho à mão como imagem da palavra; depois do 1.0.
7. "Salvar meu Caderno" (com progresso e preferências) × "Compartilhar uma cópia" (só o conteúdo e as imagens escolhidos); Prompt 61.
8. Estudo voluntário para medir a memória (palavras escritas certo, sem ajuda, sete dias depois, por minuto de estudo), com os resultados só nos arquivos da pessoa; depois dos Prompts 52 e 54.
9. Demos em lote: uma sessão faz as demos das telas dos Prompts 6 a 9, cada uma aprovada antes do código; decidir antes do Prompt 6.
10. Modelo mais barato para traduções e conferências mecânicas, com revisão do modelo principal antes do PR; decidir junto do piloto da Decisão 100(g).

O contexto de cada ideia está no Notion ("Implementação de ideias", seção 8.3), que não é fonte: vale o que estiver aqui e no DECISOES.

**Pendências da Estabilização 14c** ([relatório](saidas/estabilizacao-14c-relatorio.md#7-pendências-e-marcos)), no mesmo ciclo e obrigatórias: fixar a posição na fila do PR de verificação de I-23 (HTML só pela tag `html`) e de I-42/D-33 (nada guardado no navegador nem enviado), com caso válido e inválido; decidir o experimento de leitura por seção dos `FORMATO-*`, com o protocolo isolado da [14b, 6.6](saidas/estabilizacao-14b-comparacao.md#66-investigação-do-gasto-nas-sessões); decidir 12.2 (verificar arquivo) e 12.4 (resumo de exportação); e reavaliar item a item os concluídos 00, 06 e 07 da rodada e o E20, sem retirar nada sem aprovação.

Prompt que se repete: executar depois do merge de cada etapa do Bloco B (Prompts 1 a 13c, as antigas etapas E), antes de cada bloco seguinte (C a G), para reescrever os prompts dele (Decisão 81j), e, se o dono quiser, antes de cada prompt da fila. Não tem caixa "Feito"; cada execução fica registrada no "Diário de aprendizado" do PLANO-EVOLUCAO.md.

```txt
Antes de cada prompt e de cada parte, apresentar um único quadro de decisões. Para cada questão, indicar estado (confirmada, aberta ou adiada), evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite. Preservar as respostas e observações do dono. Só reabrir uma confirmação diante de conflito real ou evidência nova, identificando a divergência. Indicar o marco de retomada das adiadas e pedir decisão apenas sobre as abertas que bloqueiam o trabalho. Aplicar também aos prompts preparados no ciclo. Executar depois do merge da última parte de cada etapa. Depois da E13 (feita) preparar o Prompt 1, depois do Prompt 1 o Prompt 2, depois do Prompt 2 o Prompt 3, e assim por diante. A passagem ao Bloco C ocorre só após o Prompt 13, e o ciclo antes de cada bloco reescreve os prompts dele, com os ajustes da Decisão 81 no corpo (Decisão 81j).

Escopo: validar a etapa que acabou de ser mesclada, registrar o aprendizado e deixar pronta só a próxima etapa. Sem código. Arquivos que este prompt grava: PLANO-EVOLUCAO.md, o próximo prompt (novo, em prompts/abertos/, ou ajuste do próximo prompt da fila), prompts/README.md, DECISOES.md se o dono decidir algo, se preciso CLAUDE.md e, só com autorização, a página do plano no Notion (passo 4).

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
- Manter sempre de 2 a 3 etapas detalhadas à frente: escrever o próximo prompt se faltar, em prompts/abertos/ com o número da posição dele (renumerar só em momento combinado, Decisão 80f), (pelo modelo, prompts/MODELO.md, partindo da linha do ID em prompts/planejamento/saidas/estabilizacao-13c-rastreabilidade.md; no Bloco B, seguindo o "Padrão das etapas E" do prompts/CONTRATO.md: o prompt diz "Segue o padrão das etapas E" e escreve só o que for diferente) ou ajustar o próximo prompt da fila existente se ele for o próximo a rodar. Se o próximo prompt tiver blocos "Ajuste…" no topo, reescrevê-lo com os ajustes no corpo e apagar os blocos (contrato, item 3; Decisão 78).
- Se o próximo da fila for um prompt dos Blocos C a G (Prompts 14 a 73), conferir com um subagente Explore, partindo da classificação sugerida em saidas/01-diagnostico.md: o objetivo ainda vale; a funcionalidade já existe (situação por categoria do README do planejamento); outro prompt já cobre; respeita as decisões novas; o escopo cabe num PR; as dependências estão prontas; os critérios são verificáveis; diz quando parar. Classificar (manter, revisar, dividir, juntar, mover, substituir, descartar, aguardar decisão) e ajustar só ele. Ao ajustar, trocar os nomes antigos de funções, arquivos e constantes pelos atuais (tabela em prompts/nomes.md); os campos dos formatos só mudam depois do Prompt 32. Descartar, juntar ou mover é decisão do dono: perguntar antes.
- Atualizar a lista "Ordem" do prompts/README.md.
- Fim de rodada (antes do 42, do 50 ou depois de uma mudança de arquitetura): em vez de replanejar só a próxima etapa, fazer uma auditoria do que mudou desde a última (Metodologia, seção 5): etapas feitas, decisões que mudaram, prompts que perderam validade, tarefas novas. Não repetir o 01 inteiro.

## 4. Notion (só com autorização)
Se o dono pedir, depois do merge e conforme a decisão C10 do 02, atualizar a página do Plano de Desenvolvimento no Notion (endereço no README do planejamento) com o estado: decisões novas, etapas feitas, próximas etapas. Mostrar o texto antes de gravar. Sem autorização, registrar no relatório o que o Notion deixou de refletir.

## Validação
`npm run check`. O PLANO-EVOLUCAO.md tem a entrada nova no diário, e a próxima etapa tem um prompt pronto, com caminhos reais.

## Git
- Branch: `docs/ciclo-<etapa>` (por exemplo, `docs/ciclo-e01`). Só documentação: entrada na seção "Não lançado" do CHANGELOG, sem subir a versão (Decisão 62).
- Commit: `docs: close <etapa> cycle and plan the next stage`.
- Abrir PR com o template. Não fazer push sem autorização.

## Relatório final
Resultado da validação (com números), aprendizado em três linhas, o que mudou no plano, se o Notion foi atualizado (ou o que ficou desatualizado nele) e qual prompt executar em seguida.
```
