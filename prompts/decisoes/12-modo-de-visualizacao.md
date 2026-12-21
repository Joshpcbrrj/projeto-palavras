# Decisão pendente 12 — Modo de visualização de cada conteúdo

- [ ] Respondida (em parte em 18/12/2026, na [Decisão 85(i)](../../DECISOES.md); o resto no ciclo 05 depois do Prompt 3)

Origem: pedido do dono do projeto em 18/12/2026, durante o Prompt 3 (parte 1c).

## Contexto

Palavras do dono: "Quando eu abro o livro, vejo as lições. Quando eu passo pelas lições, eu tenho que ter um modo de visualização. Inicialmente pensei em ter esse modo apenas para o Mind maps, mas seria interessante ter uma visualização para cada tipo de conteúdo? No caso das lições de idiomas, a visualização seria estudar, conforme já temos assim que eu abrir o modo de visualizar a lição. Acho que ficaria mais organizado."

E, na mesma sessão: "O modo de visualização adequado também seria interessante para os conteúdos avulsos. O modo de visualização pode seguir o tipo do conteúdo, que é uma tag que já temos."

## Quadro

- **Confirmado pelo pedido (18/12/2026):** cada conteúdo tem um modo de visualização, escolhido pelo tipo do conteúdo (o `tipo` da lição no Caderno e o `tipoConteudo` do pacote avulso). Vale para o conteúdo de um Caderno e para o conteúdo avulso. Nos tipos de Idiomas (Palavras, Frases e Texto), a visualização é o estudo que já existe.
- **Recomendação da avaliação, registrada com o pedido:** uma tela só de visualização, com o miolo escolhido pelo tipo, como o editor geral (uma rota e um módulo por tipo, não uma tela inteira por tipo). Cabeçalho comum, "← Caderno" (ou "← Início", no avulso) e, no Caderno, "Lição anterior" e "Próxima lição" para passar pelas lições sem voltar à lista. O miolo de cada tipo: Idiomas → o estudo; Documentação, Diário e Conteúdo livre → a página do livro (a mesma da prévia do editor e do PDF/EPUB); Música → a letra com os blocos (Prompt 11); Diagrama XML → o desenho com zoom e "ajustar à tela" (13b); Mapa mental → a visualização como a do Miro, com zoom fácil e slides das partes (13c, Decisão 85h). Nas lições marcadas para estudo, "Lembrei" e "Preciso rever" podem ficar no rodapé (só as marcadas entram na revisão).
- **Evidência:** a lista de lições do card (`js/ui/openNotebooks/`) só tem "Editar"; a prévia em livro do editor geral (`js/screens/content/form.js`); o estudo dos tipos de Idiomas (`openProgress`); o "Abrir conteúdo salvo" (`ui/homeActions.js`), que hoje leva o avulso ao editor.

| #   | Questão                   | Alternativas                                                                                                                                                                                | Resposta do dono |
| --- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| V1  | Onde entra a base         | A. No Prompt 7 (a lista do Caderno e a revisão por lição). B. Num prompt próprio logo depois do 7. C. Manter como está (só o Mapa mental tem visualização, no 13c).                         | ciclo 05         |
| V2  | O que a base traz         | A. A tela, o anterior/próximo, Idiomas → estudo e a página do livro para os tipos de texto; cada tipo novo traz o seu miolo no próprio prompt (10, 11, 13b, 13c). B. Todos os tipos juntos. | ciclo 05         |
| V3  | O avulso                  | A. "Abrir conteúdo salvo" abre a visualização, com "Editar" nela. B. Continua abrindo o editor, com "Ver" no editor.                                                                        | ciclo 05         |
| V4  | A revisão na visualização | A. "Lembrei" e "Preciso rever" no rodapé das lições marcadas. B. A revisão continua só na fila e no calendário.                                                                             | ciclo 05         |

- **Bloqueio:** não bloqueia o Prompt 3 (parte 2). Bloqueia o plano do Prompt 7 e os miolos dos Prompts 10, 11, 13b e 13c.
- **Critério de aceite:** a pessoa abre qualquer conteúdo (do Caderno ou avulso) e vê no modo do tipo, passa às lições vizinhas sem voltar à lista e chega ao editor por "Editar"; nos tipos de Idiomas, o estudo abre direto.

## Prompts afetados

3 (o ciclo 05 depois dele), 4, 7, 10, 11, 13b, 13c e 28.

> **Ajuste de 20/12/2026 ([Decisão 98](../../DECISOES.md)):** a Documentação, o Diagrama XML e o Mapa mental ganham slides com modo de apresentação, que entra no miolo da visualização de cada um (recomendação: um módulo só, feito no 13b e reaproveitado pelos três).
