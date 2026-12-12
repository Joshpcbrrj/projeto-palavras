# PROMPT E11 — Criar Caderno na tela inicial, escrever as lições no app e o que cada tipo aceita

- [ ] Feito

```txt
Escopo: o botão "Criar Caderno" na tela inicial, que abre a escolha do tipo do Caderno e deixa a pessoa escrever ali a primeira lição, sem precisar abrir um material antes; o Caderno criado já aberto para continuar (escrever lições novas no app, editar, notas, renomear e baixar); as regras de quais tipos de lição cada tipo de Caderno aceita, aplicadas nas telas e nas operações; trocar o tipo do Caderno, se o plano mostrar que é preciso. Fica para depois: o Caderno sem nenhuma lição (v2 do formato, Prompt 46, Decisão 65b), notas como páginas entre as lições (E04), o editor completo (E05), a tela inicial organizada pelos Cadernos e o visual definitivo (Prompt 43), campos criados pela pessoa (E09), a biblioteca de Cadernos (Decisão 58).

Contexto: Projeto SkillHNotes, etapa E11 da série E (Decisão 48). Decisão 71 (pedido do dono do projeto durante a E03 (2/2), 12/12/2026): o foco do app agora é o Caderno, e hoje o "Criar Caderno" só aparece na área de exportação, depois de abrir um material. Decisões 55 (tipos), 64 (idioma por lição fora de Idiomas), 69 (Culinária e Misto), 53 (modo de revisão e "Estudar" inicial), 57 e 65 (notas), 22 (idioma-base do Caderno de Idiomas), 44 e 70 (vários Cadernos, nome do arquivo), 54 (sem rede) e a regra "Dados do usuário" do CLAUDE.md (nada guardado no site). Ler o relatório do PR da E03 (2/2) e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto, 12/12/2026: "Preciso da opção de criar o caderno, até porque posso ter cadernos sem lições e com texto livre, ou até cadernos mistos, com lições, textos livres e outros tipos de notas. Lembrando que tudo é contado como lição." "O botão de criar o caderno pode já abrir para escolher o tipo e, caso escolha misto, notas ou outros tipos de caderno, eu já posso editar ele ali e começar a mexer." Depende da E03 (2/2).

Tarefa: Permitir criar um Caderno pela tela inicial, de qualquer tipo, escrevendo a primeira lição no próprio app, e continuar mexendo nele logo depois, com as regras de cada tipo de Caderno claras e iguais em toda parte.

## 1. Pré-condições
- A E03 (2/2) e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão (por exemplo, 1/2 regras por tipo e lição escrita no app; 2/2 botão na tela inicial e Caderno aberto).

## 2. Levantamento antes de editar
- js/study/lesson-details.js (`lessonTypeOptions`: o Caderno de Idiomas já oferece só Palavras, Frases e Texto desde a E03 (2/2)), js/study/notebook-types.js (`suggestedLessonTypes`, `isMixed`), o catálogo em js/config.js e o validador (js/study/notebook.js).
- js/ui/notebookActions.js (`openCreateNotebook`, `openAppendLesson`), js/ui/lessonDetailsForm.js, js/ui/notebookEdit.js, js/study/notebook-material.js e js/pdf/format.js (`createPackage`), para montar a lição escrita no app como um pacote dos três modos.
- A tela inicial (js/screens/, o menu) e a tela Revisar com o card "Cadernos abertos" (js/ui/openNotebooks.js, js/study/open-notebooks.js), as notas (E02) e o selo "Editado".
- e2e/notebook.spec.js e e2e/app.spec.js.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. O que cada tipo de Caderno aceita (Decisão 71b e 71c)
- **Decidido:** o Caderno de Idiomas aceita só lições de estudo da língua: Palavras, Frases e Texto, no idioma-base do Caderno (Decisão 22).
- **Decidido:** tudo o que se escreve no Caderno é uma lição (Decisão 71a). O texto livre é uma lição de texto: Anotação ou o tipo de texto do Caderno (Letra, Poema, Roteiro, Trecho, Receita). As notas da E02 continuam como estão.
- **Analisar e propor no plano** (o dono do projeto pediu essa análise): o que os outros tipos aceitam. Partir destas opções:
  - A) Cada tipo fixo aceita os tipos sugeridos e a Anotação; o resto pede um Caderno Misto.
  - B) Cada tipo fixo aceita os sugeridos, a Anotação e as lições de estudo da língua (Palavras, Frases e Texto), porque estudar o vocabulário de uma música ou de um livro é o centro do app (o Caderno de Música de teste já tem uma lição de Palavras); os tipos de outro tema (uma Receita num Caderno de Música) pedem o Misto. Recomendação da E03 (2/2).
  - C) Cada tipo fixo aceita todos os tipos, com a marca " · Misto" calculada (como hoje fora de Idiomas).
  - O Misto aceita tudo (Decisão 69b). Mostrar uma tabela com os 9 tipos e conferir com a regra da marca " · Misto" calculada.
- As mesmas regras valem no criar, no acrescentar, no editar (troca do tipo da lição), no Gerenciar e na tela inicial, a partir de uma função pura única em js/study/. Propor no plano se o validador também passa a recusar (o arquivo de outra versão do app com uma Letra num Caderno de Idiomas, por exemplo) ou se a regra fica só nas telas e nas operações.
- **Trocar o tipo do Caderno** (Decisão 55a, ainda sem tela): propor no plano se entra nesta etapa (por exemplo, no card e no Gerenciar), com a regra de que a troca para um tipo que não aceita alguma lição é recusada com a lista das lições, ou se a tela só sugere criar outro Caderno.

## 4. "Criar Caderno" na tela inicial (Decisão 71d)
- Um botão "Criar Caderno" na tela inicial, ao lado das opções de hoje, que abre o diálogo da E03 (2/2) sem material: primeiro o tipo do Caderno, depois o título, o criador, o idioma (o idioma-base em Idiomas; o idioma padrão das lições nos outros tipos) e o modo de revisão.
- A primeira lição é escrita no diálogo, pelo tipo escolhido: em Idiomas, Palavras ou Frases (um item por linha) ou Texto; nos outros tipos, o tipo de lição de texto do Caderno ou a Anotação, com os campos e as etiquetas (a seção "Lição" da E03 (2/2)). O título da lição tem padrão (propor). A lição escrita é um pacote dos três modos (`createPackage`), sem formato novo.
- O "Criar Caderno" da área de exportação continua, com o material atual como primeira lição.

## 5. O Caderno criado já aberto
- Depois de criar, o Caderno abre na tela Revisar como um Caderno aberto (o card), com o painel de download e o aviso de que ele só fica guardado quando a pessoa baixa o JSON (nada é guardado no site). O selo "Editado" vale até o download.
- No card, "Nova lição": escrever uma lição no app, com as mesmas regras do tipo, sem precisar de um material (o "Incrementar ao Caderno" das telas de estudo continua). Editar, notas e "Renomear" seguem como estão.
- Escrever uma lição nova conta como dia de estudo, como a lição nova de hoje (Decisão 9); a versão nova sai uma vez por download (`newNotebookVersion`). Confirmar no plano.

## 6. Estilo e acessibilidade
- Estilos com os tokens de css/base.css, sem depender só da cor; o visual definitivo é do Prompt 43. Diálogos por `openDialog`. Acessível pelo teclado, com rótulos.

## 7. Textos nos 8 idiomas
Botão, escolha do tipo, lição escrita, "Nova lição", avisos e mensagens de recusa, com o teste de paridade.

## 8. Testes (os dois lados de cada condição)
- A função das regras por tipo, com a tabela inteira; Idiomas recusa Letra, Poema, Receita e Anotação; Misto aceita tudo.
- Criar pela tela inicial em cada tipo, com a lição escrita (Palavras, Frases, Texto e uma de texto livre); sem mexer nas opções, o mesmo Caderno de antes (Idiomas, escada).
- "Nova lição" no card; tipo recusado fora da lista; dia de estudo e versão nova uma vez por download.
- Ida e volta: o Caderno criado na tela inicial passa por JSON → PDF/EPUB → reabrir com o JSON idêntico.
- Teste de ponta a ponta com o axe: criar um Caderno Misto pela tela inicial com uma anotação, acrescentar uma lição de Palavras e uma Letra pelo card, baixar e reabrir; criar um Caderno de Idiomas e conferir que só Palavras, Frases e Texto aparecem. A cobertura não cai.

## 9. Critérios de aceitação
- A pessoa cria um Caderno de qualquer tipo pela tela inicial, sem abrir um material, e continua escrevendo nele no app até baixar.
- O Caderno de Idiomas só recebe Palavras, Frases e Texto, em toda tela.
- As regras dos outros tipos são as escolhidas pelo dono do projeto no plano, iguais em toda parte.

## 10. Parar e perguntar
- A tabela do item 3 (A, B, C ou outra), se o validador passa a recusar e se trocar o tipo do Caderno entra nesta etapa.
- Qualquer mudança no pacote ou em campo existente do Caderno; o Caderno sem lição nenhuma é da v2 (Prompt 46).
- Mudança no fluxo de estudo por tipo (princípio 3).
- Ideias novas vão para o relatório.

## 11. Documentação
docs/ARQUITETURA.md, docs/FORMATO-CADERNO.md (regras por tipo), README.md (como criar um Caderno) e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): criar um Caderno de cada tipo pela tela inicial, escrever lições, editar, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/criar-caderno-tela-inicial`.
- Commit: `feat: create a notebook from the home screen and write lessons in the app`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Regras por tipo (a tabela escolhida), tela inicial, lição escrita no app, "Nova lição", troca do tipo do Caderno (se entrou), testes (com números), cobertura e o que o Prompt 46 precisa para o Caderno sem lição nenhuma.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
