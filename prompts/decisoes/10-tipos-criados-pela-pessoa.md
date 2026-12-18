# Decisão pendente 10 — Tipos de conteúdo criados pela pessoa

- [ ] Respondida (em parte: o modelo, os formatos, a ligação com o Prompt 12 e a ordem foram respondidos em 17/12/2026; os pontos abertos ficam para o ciclo 05 do Prompt 3)

Origem: pedido do dono do projeto em 17/12/2026, durante o Prompt 3 (1/2).

## Contexto

Os tipos de conteúdo hoje vêm só do catálogo do app (`LESSON_TYPE_CATALOG` e `LESSON_FIELDS`, em `js/config.js`): cada um tem o nome, o modo do corpo e os campos do catálogo. O Prompt 3 acrescenta Documentação, Diário (com o campo de data) e Conteúdo livre, e o Prompt 12 deixa cada Caderno acrescentar campos próprios, mas deixa de fora "tipos criados do zero" e "modelos compartilháveis entre Cadernos".

Palavras do dono: "Esses tipos de lição, que agora chamamos de conteúdo, devem ter um modelo. Quero que, futuramente, possa ser feita uma ferramenta para criar novos tipos e que esses novos tipos possam entrar fácil na ideia. Isso deixaria o app ainda mais completo para a proposta do usuário poder ter o poder de personalizar." E, no refinamento: "Temos o tipo diário que tem data, o tipo cifra que não tem esses campos, o tipo documentação que só tem título, que fica em H1. O usuário deve ter o poder de criar um tipo de conteúdo nesse caminho. Algo como: conteúdo de notícia com os campos Título, Data e Local de onde fala. Esses 3 campos aparecem quando a pessoa criar esse tipo de material." (A notícia é só um exemplo.)

## Quadro

- **Estado:** em parte respondida (17/12/2026). Abertos: onde a definição do tipo mora, os ids e o que acontece ao apagar um tipo.
- **Evidência:** `js/config.js` (o catálogo é dado, não código); `js/study/notebook-types.js`; o validador, o PDF, o EPUB, a recuperação e o editor geral leem do catálogo; Prompt 12 (campos próprios); Prompt 7 (etiquetas de funcionalidade); regra "Formatos" do `CLAUDE.md` (só campos opcionais até o formato final).

### Respondido em 17/12/2026

| Questão                     | Resposta do dono                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| O modelo de tipo            | **Tipo = nome + lista de campos** (rótulo escrito pela pessoa, formato, ordem e valor inicial opcional, como a data de hoje) **+ modo do corpo**. O Título sempre existe. Ao criar um conteúdo do tipo, o editor mostra exatamente esses campos. Os tipos do app (Diário, Documentação, Receita, Cifra…) passam a ser descritos do mesmo jeito, num caminho só. |
| Formatos de campo no começo | Texto curto, data e ano (os que o app já valida, desenha e recupera). Outros formatos depois, cada um com o seu teste.                                                                                                                                                                                                                                          |
| Ligação com o Prompt 12     | **Mesmo modelo de campo:** o Prompt 12 cria o modelo de campo (rótulo, formato, ordem, valor inicial) e os campos próprios; o 13a junta campos num tipo com nome, reutilizável e levável a outro Caderno.                                                                                                                                                       |
| Ordem na fila               | **Prompt 13a**, depois do 13 (fecha o Bloco B) e antes dos Prompts 31 e 32 (o tipo entra no formato final sem migração).                                                                                                                                                                                                                                        |

### Ainda aberto (retomada: ciclo 05 do Prompt 3, antes do plano do Prompt 12)

| Questão                                        | Alternativas                                                                                                                                                                   | Recomendação                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Onde a definição mora (nada fica no navegador) | A. No Caderno (campo opcional), copiada no conteúdo avulso e num arquivo de modelo `.json` para levar a outro Caderno. B. Só no Caderno. C. Só num arquivo de modelo separado. | A: o conteúdo avulso e o Caderno ficam completos sozinhos, e o modelo leva o tipo adiante. |
| Ids dos tipos e dos campos da pessoa           | A. Com prefixo (`p:noticia`, `p:local`), sem colidir com o catálogo. B. Gerados (`generateId`).                                                                                | A: legível no JSON e sem colisão com tipos futuros do app.                                 |
| Apagar um tipo com conteúdos                   | A. Os conteúdos passam ao tipo de origem do modo do corpo, com os campos guardados (como a Decisão 55d). B. Recusar enquanto houver conteúdo.                                  | A: nada se perde.                                                                          |

- **Bloqueio:** bloqueia o plano do Prompt 12 (o modelo de campo) e o Prompt 13a.
- **Critério de aceite:** as escolhas registradas em `DECISOES.md`; no 13a, um tipo da pessoa (por exemplo, Notícia com Título, Data e Local de onde fala) é criado, usado num conteúdo, adicionado a um Caderno, baixado, reaberto e levado a outro Caderno.

## Prompts afetados

3 (o editor geral e a tela inicial só leem o catálogo), 7, 12, 13, 13a, 28, 31 e 32.

## Resposta do dono

Respondida em parte em 17/12/2026 (ver "Respondido em 17/12/2026"). Os pontos de "Ainda aberto" esperam o ciclo 05 do Prompt 3.
