# Decisões pendentes do dono do projeto (Decisão 80)

A Decisão 80 (f) pede que as questões que só o dono do projeto pode decidir fiquem aqui, um arquivo por questão, e venham **antes de tudo** na ordem da fila. A análise de cada prompt pendente sob o layout da Decisão 80 está em [../planejamento/saidas/80-analise-da-fila.md](../planejamento/saidas/80-analise-da-fila.md).

## Como responder

1. Ler o arquivo da questão: o contexto, o quadro (no formato 79-22: estado, evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite) e os prompts afetados.
2. Escrever a escolha na seção "Resposta do dono", com as observações, e marcar `- [x] Respondida`. A resposta pode ser uma das alternativas, uma combinação ou outra solução.
3. Quando todas as questões que bloqueiam estiverem respondidas, as respostas viram uma decisão em `DECISOES.md`, os prompts pendentes são reescritos sob o layout da Decisão 80 e a fila é renumerada em sequência direta (1, 2, 3…), com a tabela "número antigo → número novo" no `prompts/README.md`. Até lá, nada é renumerado e os prompts continuam como estão.

**Estado (17/12/2026):** as nove questões foram respondidas e viraram a [Decisão 81](../../DECISOES.md). O Bloco B foi reescrito, os Blocos C a G ganharam um ajuste curto, e a renumeração com a pasta `prompts/abertos/` sai num PR próprio.

As respostas e as observações do dono são preservadas. Uma questão respondida só é reaberta diante de conflito real ou evidência nova, com a divergência identificada.

## Questões

A ordem sugere a sequência de leitura: as primeiras definem o formato e a fila, e as outras dependem delas.

| #   | Questão                                                                                                    | Estado                                                      | Bloqueia                                                           |
| --- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| 01  | [Formato do conteúdo avulso para todos os tipos](01-formato-do-conteudo-avulso.md)                         | respondida                                                  | A etapa da Decisão 80, os Prompts 46, 65 e 76                      |
| 02  | [Cartões de tipos que ainda não existem por inteiro](02-cartoes-de-tipos-ainda-incompletos.md)             | respondida                                                  | A etapa da Decisão 80                                              |
| 03  | [Posição e divisão da etapa da Decisão 80 na fila (telas antes ou depois)](03-posicao-da-etapa-na-fila.md) | respondida                                                  | A renumeração e a reescrita das E14 a E20                          |
| 04  | ["Lição" → "Conteúdo" no PDF, no EPUB e na recuperação](04-licao-conteudo-nos-arquivos.md)                 | respondida                                                  | A etapa da Decisão 80 e o Prompt 46                                |
| 05  | [A Nota de cada conteúdo e as "Notas" do Destaque](05-nota-de-cada-conteudo.md)                            | respondida                                                  | A etapa da Decisão 80 e as E18 e E19                               |
| 06  | [A E04 (notas como páginas) depois da Nota de cada conteúdo](06-e04-notas-como-paginas.md)                 | respondida                                                  | A reescrita da E04 e o Prompt 46                                   |
| 07  | [Tipos novos Documentação e Diário: catálogo, corpo em Markdown e data](07-tipos-documentacao-e-diario.md) | respondida                                                  | A etapa da Decisão 80 (cartões) e a E05                            |
| 08  | [O Prompt 76 ("Lição para mandar a alguém") e o conteúdo avulso](08-prompt-76-e-o-conteudo-avulso.md)      | respondida                                                  | A reescrita do Bloco G (não bloqueia o Bloco B)                    |
| 09  | [Quando reescrever os Prompts 34 a 36 (Decisão 72 × Decisão 80)](09-reescrita-dos-prompts-34-a-36.md)      | respondida                                                  | A reescrita do Bloco C (não bloqueia o Bloco B)                    |
| 10  | [Tipos de conteúdo criados pela pessoa](10-tipos-criados-pela-pessoa.md)                                   | em parte (o resto no ciclo 05 do Prompt 3)                  | O plano do Prompt 12 e o Prompt 13a                                |
| 11  | [Tipos Diagrama XML e Mapa mental](11-diagrama-xml-e-mapas-mentais.md)                                     | respondida (Decisão 84; revista pela 98)                    | Os Prompts 13b e 13c e a parte 1c do Prompt 3                      |
| 12  | [Modo de visualização de cada conteúdo](12-modo-de-visualizacao.md)                                        | em parte (Decisão 85i; o resto no ciclo 05 do Prompt 3)     | O plano do Prompt 7 e os miolos dos 10, 11, 13b e 13c              |
| 13  | [Formato próprio `.shn` para salvar os Cadernos](13-formato-shn.md)                                        | respondida (Decisão 97; o Marcador no ciclo 05 do Prompt 3) | Os prompts com imagens (5, 8, 9, 10, 13b e 13c), o 31, o 32 e o 40 |
| 14  | [Música: cifra, som, prática e gravação](14-musica.md)                                                     | em parte (Decisão 114; o resto no quadro do Prompt 11)      | Os Prompts 11 a 11f                                                |

## Adiadas (com marco de retomada)

- O nome do campo `sessoes` no formato final (`lessons` ou outro): decidido na Decisão 80 (a) que fica para o Prompt 46, que o retoma.
- O desenho de cada editor (Documentação, Música, Diário, Ler e Idiomas): Decisão 80 (e), com a demo aprovada na etapa de cada um.
