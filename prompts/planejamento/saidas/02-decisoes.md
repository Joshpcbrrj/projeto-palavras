# 02 — Decisões do dono do projeto

Saída do planejamento 02 ([../02-visao-e-decisoes.md](https://github.com/Joshpcbrrj/projeto-palavras/blob/6dd2c881285167c6b5422c569ccbdf30f3bfd561/prompts/planejamento/02-visao-e-decisoes.md)), em 10/12/2026, a partir do [diagnóstico](01-diagnostico.md). O texto completo de cada decisão está no [DECISOES.md](../../../DECISOES.md); aqui fica o resumo de cada linha de [CONFLITOS-E-SOBREPOSICOES.md](../contexto/CONFLITOS-E-SOBREPOSICOES.md) e o que ficou para depois.

## Conflitos e ideias

| #      | Assunto                  | Decisão                                                                                                    | Onde         |
| ------ | ------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------ |
| C1     | Nome do app              | SkillHNotes                                                                                                | 47           |
| C2     | Para que serve o app     | Estudar e organizar o que se aprende; "gastos" fica de fora; "Roteiro" é um tipo; "Diário" é nota livre    | 50           |
| C3     | Cadernos existentes      | O v1 é convertido para a v2 na 4.0.0; o Prompt 65 vem antes do 46                                          | 51           |
| C4     | Imagens por URL          | Só imagens do aparelho                                                                                     | 61(b)        |
| C5     | Histórico de atividade   | Nada guardado no site                                                                                      | 61(b)        |
| C6     | Mídias dentro do Caderno | Horizonte                                                                                                  | 49(d), 61(b) |
| C7     | Partituras e metrônomo   | Horizonte                                                                                                  | 55(c), 61(b) |
| C8     | Marcação "Difícil"       | Etiquetas livres; os termos da revisão continuam                                                           | 55(e)        |
| C9     | "SkillHNotes v1.0"       | 4.0.0, apresentada como "SkillHNotes 1.0"                                                                  | 52           |
| C10    | Notion e repositório     | O repositório decide; o Notion é atualizado a cada ciclo, com autorização                                  | 49(b)        |
| N1     | Revisão configurável     | Modo por Caderno (escada, intervalo fixo de 1 a 360 dias, nenhum; FSRS se aprovado) e "Estudar esta lição" | 53           |
| N2     | Sem rede                 | O app instalado funciona sem rede, com limites escritos e teste (Prompts 18 e 54)                          | 54           |
| N3     | Biblioteca               | ZIP com os Cadernos individuais; limite por teste                                                          | 58           |
| N4, N5 | Editor e notas           | Notas em Markdown simples, com barra de formatação e links internos no mesmo Caderno (E02)                 | 57           |
| N6     | Matemática               | Depois dos tipos de Caderno; calculadora só em Matemática e Exatas                                         | 60           |
| N7     | Tailandês e laosiano     | Tailandês com a romanização da pessoa; laosiano como tradução; várias traduções por linha                  | 59           |
| N8     | Referências novas        | Arquivo `docs/FILOSOFIA-DO-APP.md`; Decisão 46 reaberta; sem trechos de letras                             | 63           |
| N9     | Prompt 16                | Mantido                                                                                                    | 61(c)        |
| N10    | Discografia              | Modelo do tipo Música, com artistas por gênero, álbuns, faixas, estrelas e link para a letra               | 56           |
| —      | Versão a cada PR         | Só quando o app muda; documentação vai para "Não lançado"                                                  | 62           |

## Respostas às perguntas complementares

1. Discografia: Decisão 56, com vários artistas por Caderno e gênero escolhido pela pessoa.
2. Roteiro como tipo; diário como nota livre (50).
3. Só modelos prontos; modelos da pessoa no horizonte (55).
4. Campos guardados ao trocar o tipo; a E03 mede o tamanho do JSON (55).
5. Trocar o modo mantém as datas; "nenhum" tira o Caderno da fila e do jardim (53).
6. Notas não contam como estudo e vêm ligadas (57). O estudo é uma opção de cada lição (53).
7. Avisos só pela extensão e pelo `.ics` (61).
8. Links internos no mesmo Caderno na E02; páginas dentro de páginas e links entre Cadernos no horizonte (57, 49).
9. Lado a lado depois do redesign (58).
10. Calculadora só em Matemática e Exatas (60).
11. Filosofia em arquivo próprio, com as referências novas (63).
12. O laosiano do exemplo é tradução (59).
13. Identidade visual ajustada no planejamento 03 (61).
14. Arquivo `docs/FILOSOFIA-DO-APP.md`; branch antiga apagada depois da conferência (61, 63).

## Para o planejamento 03

- O modelo de dados precisa prever, como campos opcionais: modo de revisão do Caderno, "Estudar esta lição", tipo do Caderno e da lição, seção de notas (com os dados de cada nota), links internos (identificador, número e título), etiquetas, a estrutura da discografia e várias traduções por linha.
- Tudo isso entra **antes** do formato final (Prompt 46), e a conversão do v1 (Decisão 51) marca todas as lições como "Estudar".
- A identidade visual (`contexto/04-identidade-visual.md`) é ajustada aos vários tipos de Caderno.
- Criar o `PLANO-EVOLUCAO.md` com a sequência da Decisão 49 e o horizonte.

## Adiado (horizonte)

Organização em blocos; páginas dentro de páginas; links entre Cadernos; modelos criados pela pessoa; editor Markdown completo; partituras e metrônomo; Caderno de Matemática com LaTeX; imagens e mídias dentro do Caderno.
