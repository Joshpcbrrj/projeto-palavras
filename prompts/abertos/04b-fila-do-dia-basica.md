# PROMPT 4b — Fila do dia básica: o que revisar agora, em todos os Cadernos abertos

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78).

## Objetivo

A pessoa abre os Cadernos, vê numa lista só o que venceu e revisa um conteúdo depois do outro, até o limite que escolher.

## Estado atual

O Prompt 4 (feito) entregou `reviewCalendar` (`js/study/review-calendar.js`), a função pura com os conteúdos de cada dia. `lessonQueue` dá a fila de um Caderno, e a revisão abre por `lessonStudyParams` (`js/study/lesson-review-flow.js`). Falta juntar os Cadernos e seguir de um conteúdo para o próximo.

- `lessonQueue` repete a regra de vencimento com um filtro próprio; o card e `startOpenReview` (`js/ui/openNotebooks.js`) dependem dela.
- `finishLessonReview` (`js/ui/lessonReview.js`) sempre volta a "Cadernos abertos", também quando a revisão começou no calendário.
- `limitDay` já corta um dia com os mais atrasados primeiro, entre todos os Cadernos.
- Cada Caderno aberto lembra os conteúdos revisados na visita (`reviewed`, em `applyOpenReview`), mas sem a data nem o fuso.

## Pré-condições e dependências

Depende dos Prompts 4 e 4a e da correção do filtro do calendário, que não deve listar o Caderno de recordação (PR `fix/` próprio, ciclo do Prompt 4). Demo da fila aprovada pelo dono antes do código.

## Decisões

Valem 9, 20, 37, 44, 50, 53, 100(k, o, p), 102 e 106. Abertas, para o quadro, com exemplos de entrada, estado antes e resultado:

- a ordem entre os vencidos (recomendação: mais atrasados primeiro e, no empate, a ordem do Caderno);
- o limite inicial e os valores oferecidos;
- quantos itens a sessão de erros leva e a proporção entre "Revisar", vencidos e já sabidos;
- se a sessão de erros cabe neste PR ou vira uma segunda parte.

## Escopo e exclusões

**Entra:** a fila, a ordem, o limite e a sessão de erros da 100(k).

**Fica para o Prompt 66:** tempo estimado, meta, histórico, adaptação e reordenar arrastando. Fora: avisos, pontos e qualquer coisa guardada no navegador.

## Requisitos

- **Decidido (100k):** usa o módulo do calendário, sem outra regra de vencimento. Entram os atrasados e os de hoje de todos os Cadernos abertos. `lessonQueue` passa a partir de `reviewCalendar`, sem mudar a ordem nem o resultado no card.
- **Decidido (53, 100p):** Caderno de recordação e conteúdo fora da revisão não entram. A prática livre deles continua permitida e não muda datas.
- **Decidido (106e, f):** Cadernos em conflito ou à espera do JSON ficam fora, com o mesmo aviso e link do calendário.
- **Decidido:** cada linha mostra o Caderno, o conteúdo e o atraso. O que passa do limite fica visível como "para depois", sem mudar data nenhuma.
- **Decidido:** estudar pela fila abre a revisão normal no próprio Caderno, com "Lembrei" e "Preciso rever". Ao concluir, a pessoa vê o próximo e escolhe seguir ou parar. A revisão começada na fila volta à fila; as outras voltam para onde voltam hoje.
- **Decidido (100p):** um conteúdo revisado hoje não volta à fila hoje, nem com a troca do fuso do aparelho na mesma visita. O calendário e o card seguem a mesma regra, sem campo novo. Entre visitas, o arquivo não guarda a data da revisão de cada conteúdo, e o caso fica para o Prompt 52.
- **Decidido (100k, p):** a sessão de erros mistura itens marcados "Revisar", vencidos e já sabidos, com o limite fixado antes de começar e um fim claro. Ela usa a mesma regra de elegibilidade e não muda a etapa nem a data do conteúdo.
- **Parar e perguntar:** campo novo em arquivo; mudança na regra de conclusão da revisão.

## Contratos e fluxos

- Nenhum formato muda. A ordem, o limite e a posição na fila valem só na visita.
- Cada Caderno estudado ganha a versão nova uma vez por download, como hoje.
- Sair no meio não perde o que já foi concluído. Um conteúdo abandonado continua vencido.
- Se um Caderno é fechado ou um conteúdo apagado durante a fila, ele sai da lista e a fila segue.
- Ao reabrir os arquivos noutro momento, a fila é recalculada do que estava salvo, e o app diz isso.

## Privacidade e acessibilidade

Nada guardado no navegador. Lista com cabeçalho e quantidade anunciada; foco no próximo conteúdo ao concluir; "para depois" e "atrasado" em texto, não só em cor; 320 px; 8 idiomas com plural.

## Testes e aceite

- **Módulo:** um e vários Cadernos, atrasados e de hoje, empate na ordem, limite menor, igual e maior que a fila, "para depois" sem mudar datas, recordação fora, revisado hoje fora, virada do dia, Caderno em conflito e à espera do JSON fora. Revisado às 22h em São Paulo e visto uma hora depois no fuso de Tóquio, na mesma visita: fora da fila de hoje, do calendário de hoje e do card. Sem troca de fuso, com a aba aberta até a data marcada: dentro.
- **`lessonQueue`:** o mesmo resultado de antes nos testes que já existem.
- **Sessão de erros:** com e sem itens "Revisar", limite, fim, datas e etapas iguais antes e depois.
- **Fluxo:** concluir e seguir, parar, abandonar, Caderno fechado no meio; volta à fila só quando a revisão começou nela.
- **Ponta a ponta com axe:** três Cadernos abertos, limite de dois conteúdos, revisar os dois, ver o terceiro em "para depois" e baixar.
- **Aceite:** a contagem de hoje da fila é igual à do calendário em todos os casos de teste.

## Documentação

Página nova em `docs/funcionalidades/`, FUNCIONALIDADES, ARQUITETURA, CHANGELOG e a nota no Prompt 66 do que já existe.

## Rastreabilidade

ID novo das Decisões 100(k) e [102](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): uma única regra de vencimento para o calendário e a fila. Ajustado no ciclo 05 do Prompt 4 (28/12/2026).

## Encerramento

Branch `feat/fila-do-dia`; commit `feat: daily review queue across the open notebooks`. Medir o agente de documentação pelo [protocolo do 4a](../planejamento/saidas/04a-agente-de-documentacao.md) e registrar o resultado nele. Depois do merge, o ciclo 05 e o Prompt 4c.
