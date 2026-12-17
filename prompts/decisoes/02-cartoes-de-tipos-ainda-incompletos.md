# Decisão pendente 02 — Cartões de tipos que ainda não existem por inteiro

- [x] Respondida

Origem: Decisão 80 (c) e (g). Questão aberta, listada pela própria decisão.

## Contexto

A parte de baixo da tela inicial ganha "Criar conteúdo", com um cartão por tipo: Idiomas, Documentação, Ler, Diário e Música, mais "Mais tipos" (Receita, Poema, Roteiro, Trecho de livro, Frases). Alguns cartões dependem de etapas que ainda não foram feitas:

- **Documentação:** o editor Markdown no estilo do Joplin, com o menu de atalhos e os comandos com "/", é a E05 (ampliada pela 80 (e)). Hoje existe só o Markdown simples das notas (E02, `js/core/markdown.js`), e não existe o tipo de lição (questão 07).
- **Ler:** o visualizador de arquivos é a E15, a leitura com narração e os destaques são a E18, e os quadrinhos são a E19. Hoje, abrir um arquivo leva à tela Revisar (`openFileTarget`, `js/study/home-actions.js`).
- **Música:** a tablatura e a partitura em blocos são a E08. Hoje há a Letra com cifra em texto, e a ajuda do atalho diz "Letra e cifra" (`SHORTCUT_HELP`, o lugar único que a E08 troca).
- **Diário:** não existe o tipo de lição (questão 07).

A regra das etapas é não prometer na tela o que ainda não existe (E15, item 3.3), e nenhum caminho de hoje pode se perder (Decisão 74).

## Quadro

- **Estado:** respondida em 17/12/2026 (ver "Resposta do dono"); antes, aberta.
- **Evidência:** Decisão 80 (c) e (g); demo `fluxo-por-conteudo-demo.png`; `js/study/home-actions.js` (`FILE_KINDS`, `openFileTarget`, `SHORTCUT_HELP`, `VISIBLE_SHORTCUTS`); `LESSON_TYPE_CATALOG` em `js/config.js`; prompts E05, E08, E15, E18 e E19.
- **Alternativas e consequências:**

| Alternativa                                                                                                                       | Consequências                                                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A. Manter como está até tudo existir: a parte de baixo da tela inicial só muda quando todos os tipos estiverem prontos            | Nenhuma promessa vazia, mas a Decisão 80 só chega à tela no fim do Bloco B (depois da E09). As E14, E15, E19 e E20 são feitas sobre os painéis que vão sair (questão 03).                                                                                                            |
| B. Todos os cartões desde já, cada um levando ao que já existe, com a ajuda dizendo só o que existe                               | Ler abre o arquivo como hoje e, depois, o visualizador da E15. Música abre o editor com Letra e cifra. Documentação abre o editor com o Markdown simples da E02. Cada etapa só troca o destino e a ajuda do próprio cartão. O Diário e a Documentação precisam do tipo (questão 07). |
| C. Só os cartões dos tipos prontos (Idiomas e "Mais tipos"). Ler, Documentação, Música e Diário aparecem na etapa que os completa | A tela nunca promete nada, mas muda a cada etapa, e o "Abrir arquivo" precisa continuar em algum lugar até o cartão Ler chegar, para nenhum caminho se perder.                                                                                                                       |
| D. Todos os cartões desde já, com selo "em breve" nos incompletos                                                                 | A pessoa vê para onde o app vai, mas a tela mostra o que ainda não funciona, contra a regra de não prometer o que não existe.                                                                                                                                                        |

- **Recomendação:** B. A tela fica igual à demo aprovada desde a etapa da Decisão 80, nenhum caminho se perde (o Ler herda o "Abrir arquivo"), e cada etapa seguinte melhora o destino do próprio cartão, num lugar único em `home-actions.js`, como já acontece com a ajuda da Música.
- **Bloqueio ou retomada:** bloqueia o plano da etapa da Decisão 80. Depende da questão 07 (os tipos Documentação e Diário). Retomada: antes da reescrita da fila.
- **Critério de aceite:** a escolha registrada em `DECISOES.md`. Na etapa: cada cartão leva a um destino que funciona, e a ajuda de cada cartão só cita o que existe (teste dos textos dos cartões).

## Prompts afetados

Etapa da Decisão 80, E05, E08, E15, E18, E19 e 43.

## Resposta do dono

Respondida em 17/12/2026. **Alternativa B:** todos os cartões aparecem desde a etapa da Decisão 80, cada um levando ao que já funciona, com a ajuda dizendo só o que existe. Cada etapa seguinte troca o destino e a ajuda do próprio cartão.
