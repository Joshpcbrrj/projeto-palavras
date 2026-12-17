# Decisão pendente 03 — Posição e divisão da etapa da Decisão 80 na fila (telas antes ou depois)

- [x] Respondida

Origem: Decisão 80 (g), e a pergunta do dono do projeto em 17/12/2026: "Seria mais elegante passar as telas para a frente e criar elas primeiro para depois mexer nas funcionalidades, ou o mais coerente é deixar na ordem que está?"

## Contexto

A ordem confirmada na Decisão 79 (16 B) é: E06, E07, E14 a E20, E04, E05, E08 e E09, com o ciclo 05 depois de cada etapa E completa. A Decisão 80 não diz em que ponto entra a etapa que a implementa. Vários prompts da fila foram escritos sobre a tela inicial da Decisão 74, e a 80 (c) muda essa tela:

- **E14:** a faixa do calendário fica "logo abaixo dos três cartões" e aparece mesmo sem Caderno aberto ("Abra seus Cadernos para ver as revisões"). Na 80 (c), o calendário vai para "Continuar" e aparece quando há Caderno aberto.
- **E15:** entra pelo painel "Abrir arquivo" e cria "Nova lição de (tipo)". Na 80 (c), o painel sai, os arquivos vão para o cartão Ler, e o conteúdo nasce avulso, com "Adicionar ao caderno".
- **E19:** o botão "CBZ" fica no painel "Abrir arquivo", que sai.
- **E20:** troca o texto do painel "Lições e progresso", que sai. O "Abrir marcador" passa para "Continuar".
- **E16:** organiza as subtelas com os nomes "Nova lição" e "Editar lição", que mudam.

A etapa da Decisão 80 é grande: a parte de baixo da tela inicial, o layout geral do editor (rota própria, barra com "Salvar avulso" e "Adicionar ao caderno", título, tipo, campos, conteúdo, Nota e a prévia no livro), a Nota (questão 05), o formato avulso (questão 01) e a troca de "Lição" por "Conteúdo" (questão 04). Os editores de cada tipo são desenhados na etapa de cada um (80 (e)).

## Avaliação da pergunta do dono: telas primeiro ou funcionalidades primeiro

- **Manter a ordem** faz as E14, E15, E19 e E20 construírem algo em lugares que a etapa da Decisão 80 desmonta logo depois: retrabalho já visível hoje.
- **Todas as telas primeiro** cria editores sem a funcionalidade: Documentação sem o editor da E05, Música sem os blocos da E08, Ler sem o visualizador da E15. Isso é contra a regra de não prometer na tela o que não existe, e as demos seriam aprovadas sem saber como cada funcionalidade se comporta.
- **Estrutura das telas primeiro** (o meio-termo): a moldura comum entra cedo, e cada editor específico nasce junto com a funcionalidade dele. Cada funcionalidade já chega no lugar certo, e nenhuma tela promete o que não existe.

## Quadro

- **Estado:** respondida em 17/12/2026 (ver "Resposta do dono"); antes, aberta. Revê em parte a 79 (16 B) diante de evidência nova (a Decisão 80). A 79 (15 A), E14 antes da E17, continua valendo em todas as alternativas.
- **Evidência:** Decisões 79 (16 B) e 80 (c), (e) e (g); prompts E14 (3.2), E15 (3.1 e 3.3), E16 (3.2), E19 (3.1) e E20 (item 2); `js/study/home-actions.js` (`LESSON_ACTIONS`, `FILE_KINDS`, `openFileTarget`), que a etapa da Decisão 80 substitui.
- **Alternativas e consequências:**

| Alternativa                                                                                                                                                                                                                                                                                             | Consequências                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Manter a ordem (E06, E07, E14 a E20, E04, E05, E08 e E09) e a etapa da Decisão 80 no fim do Bloco B                                                                                                                                                                                                  | Nenhuma reescrita da ordem. As E14, E15, E19 e E20 são feitas sobre os painéis que saem e refeitas depois. A tela da Decisão 80 só chega no fim do Bloco B.                                                                                                                                                                                                       |
| B. Todas as telas primeiro: a tela inicial e todos os editores (Idiomas, Documentação, Ler, Diário, Música) logo depois da E07, e as funcionalidades depois                                                                                                                                             | Uma tela só, coerente, desde cedo. Os editores ficam vazios ou provisórios até as E05, E08, E15, E18 e E19, e as demos são aprovadas antes de se saber como cada funcionalidade funciona. Revê a 80 (e) ("cada editor é desenhado na própria etapa").                                                                                                             |
| C. Estrutura primeiro: E06 e E07; depois a etapa base da Decisão 80 (tela inicial, editor geral com a rota, avulso, "Adicionar ao caderno", Nota e "Conteúdo"); depois E14 a E20, E04, E05, E08 e E09, reescritas para entrar na estrutura nova, cada editor específico junto com a funcionalidade dele | Sem retrabalho nas E14, E15, E19 e E20. Nenhuma tela promete o que não existe (com a questão 02, B). A etapa base é grande: sugestão de duas partes, 1/2 a tela inicial, o editor geral e o avulso, e 2/2 a Nota e a troca de "Lição" por "Conteúdo" nos arquivos (questões 04 e 05). A E20 pode entrar na 1/2, porque o "Abrir marcador" já fica em "Continuar". |
| D. Todas as demos primeiro (só documentação: a tela inicial e todos os editores desenhados e aprovados de uma vez), e o código na ordem da alternativa C                                                                                                                                                | A visão inteira aprovada antes do código, com a coerência de B, sem tela vazia no app. Atrasa o código pelo tempo das demos, e as demos dos editores podem precisar de ajuste quando a funcionalidade chegar. Revê a 80 (e).                                                                                                                                      |

- **Recomendação:** C. Responde à pergunta do dono com o meio-termo: a estrutura das telas vem primeiro, as funcionalidades depois, e os editores de cada tipo com a funcionalidade deles. A E06 e a E07 continuam antes, porque a E07 já separa as telas em módulos, e o editor geral nasce com uma rota e um módulo próprios (80 (e)). D é a alternativa se o dono quiser ver todos os editores antes de qualquer código.
- **Bloqueio ou retomada:** bloqueia a renumeração e a reescrita das E14 a E20, E04, E05, E08 e E09. Não bloqueia a E06 nem a E07, que vêm primeiro em qualquer alternativa. Retomada: antes da reescrita da fila.
- **Critério de aceite:** a ordem nova registrada em `DECISOES.md` e na lista "Ordem" do `prompts/README.md`, com a etapa da Decisão 80 e as partes dela. Nenhum prompt reescrito constrói sobre um painel que a Decisão 80 tira.

## Prompts afetados

E06 e E07 (posição mantida), E14, E15, E16, E17, E18, E19, E20, E04, E05, E08, E09 e 43.

## Resposta do dono

Respondida em 17/12/2026. **Alternativa C (estrutura primeiro):** E06 e E07; depois a etapa base da Decisão 80, em duas partes (1/2 tela inicial, editor geral e avulso, com a E20; 2/2 a Nota e "Conteúdo" nos arquivos); depois E14 a E19, E04, E05, E08 e E09, reescritas para a estrutura nova, cada editor específico junto com a funcionalidade dele. A E14 continua antes da E17 (79-15).
