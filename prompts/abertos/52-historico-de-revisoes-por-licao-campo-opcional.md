# PROMPT 52 — Histórico de revisões por conteúdo: campo opcional e funções puras

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Sem tela nova.

## Objetivo

O Caderno passa a lembrar quando cada conteúdo foi revisado e com que resultado, para as estatísticas e a revisão adaptativa terem de onde sair.

## Estado atual

Cada conteúdo guarda a etapa e a próxima data. O Caderno guarda os dias de estudo e a última revisão. A revisão é registrada por `recordLessonReview` (`js/study/lesson-review.js`) e aplicada por `applyOpenReview` (`js/study/lesson-review-flow.js`). Falta o histórico.

## Pré-condições e dependências

Depende dos Prompts 31, 50 e 51. A unidade da revisão está decidida no 50 (Decisão 100f).

## Decisões

Valem 13, 23, 29, 33, 53, 75, 97 e 100(c, l, o, p). Abertas, para o quadro:

- o nome e o formato do campo, em inglês (proposta: `reviewLog`);
- o limite por conteúdo (proposta: 100 registros, saindo os mais antigos), com o tamanho medido no maior Caderno;
- se o registro guarda os resultados separados de significado e escrita (18a);
- como evitar, entre visitas, que um conteúdo revisado hoje volte no mesmo dia pela troca do fuso do aparelho (100p): só a data do registro não basta para distinguir esse caso. O 4b cobre a mesma visita.

## Escopo e exclusões

**Entra:** o campo, a gravação ao concluir a revisão e as funções de leitura.

**Fica para depois:** estatísticas (53), FSRS (54 e 55) e detectar pares confundidos. **Fora:** horário exato e tempo gasto.

## Requisitos

- **Decidido:** cada registro guarda a data, "Lembrei" ou "Preciso rever", a etapa antes e depois, a contagem de "Entendi" e "Revisar" e o modo de revisão usado (53).
- **Decidido:** só a revisão concluída escreve. Editar, criar, mover, o Gerenciar, a sessão de erros e a prática livre não escrevem (100p).
- **Decidido:** arquivo sem histórico abre como antes e não ganha registros inventados. A ausência do campo é diferente da lista vazia.
- **Decidido:** registrar devolve um Caderno novo sem mexer na versão do conteúdo, que sobe uma vez no download (`newNotebookVersion`).
- **Decidido (97e):** o histórico viaja no `.shn` e no JSON. O PDF e o EPUB levam só o conteúdo, e a perda do histórico entra na lista de quem recria o Caderno por eles.
- **Parar e perguntar:** mudança incompatível no formato; validador publicado que recuse o campo.

## Contratos e fluxos

- Duas revisões do mesmo conteúdo no mesmo dia seguem a regra atual da revisão, sem registro duplicado.
- Ao comparar cópias do mesmo Caderno, o plano diz como juntar os históricos sem repetir nem perder registros.
- Copiar um conteúdo para outro Caderno mantém o que o Gerenciar já decide sobre o progresso.

## Privacidade e acessibilidade

O histórico fica só no arquivo da pessoa. O resumo de exportação (4c) diz que ele vai junto.

## Testes e aceite

- Registro ao concluir em cada modo; nada registrado nas outras ações.
- Limite no valor exato e um acima; Caderno sem o campo; lista vazia; registro inválido recusado.
- Ida e volta `.shn` e JSON campo a campo; recriação pelo PDF e pelo EPUB sem histórico e com a perda listada.
- Schema e validador concordam; um arquivo de referência novo, sem regravar os antigos.
- **Aceite:** revisar, baixar e reabrir mostra o registro certo no arquivo.
- **Pendência registrada no Prompt 49:** abrir o arquivo na extensão publicada, com e sem o campo.

## Documentação

O formato do Caderno e do `.shn`, o schema, [notebook-review](../../docs/funcionalidades/notebook-review.md) ou o destino dela depois do 34, a arquitetura, o PLANO-APRENDIZAGEM e o CHANGELOG.

## Rastreabilidade

ID 52 da matriz. Critério da revisão de qualidade (Decisão 94): arquivo sem histórico não ganha eventos inventados. Incorporados: o ajuste da Decisão 53 e a troca da ida e volta pelo PDF e pelo EPUB (100c).

## Encerramento

Branch `feat/review-history`; commit `feat: record review history in notebook contents`. Depois do merge, o Prompt 53.
