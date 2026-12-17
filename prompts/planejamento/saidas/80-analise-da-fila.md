# Análise da fila sob a Decisão 80 (17/12/2026)

> **Incorporada na Decisão 81 (17/12/2026):** as respostas às questões 01 a 09 e a reescrita da fila estão na [Decisão 81](../../../DECISOES.md). Esta análise fica como o registro da revisão de cada prompt.

A Decisão 80 (f) pede que todos os prompts pendentes sejam revistos sob o layout da decisão (fluxo por conteúdo, demo em [fluxo-por-conteudo-demo.png](fluxo-por-conteudo-demo.png)), com uma análise de adequação. Esta é a análise. As questões que só o dono do projeto decide estão em [../../decisoes/](../../decisoes/README.md), numeradas de 01 a 09. A reescrita e a renumeração vêm depois das respostas.

## Como foi feita

- Leitura integral dos prompts do Bloco B (E04 a E09, E14 a E20) e do 76; leitura do escopo e das seções principais dos prompts 43, 46, 51, 65, 82 e 85. Nos outros, leitura do escopo e busca pelos termos que a Decisão 80 muda ("lição", "tela inicial", "Abrir arquivo", "tela Revisar", "painel do Caderno", "progresso", "avulso", "nota").
- Cruzamento com o código pelo `cartographer:map` (só as fases automáticas, fora do repositório) e pela leitura de `js/study/home-actions.js`, `js/core/nav.js`, `js/config.js` (catálogos), `js/pdf/format.js` (pacote) e `js/study/notebook-recovery.js` (rótulos lidos na recuperação).

## Achados que valem para a fila inteira

1. **Terminologia (80 (a)):** todo prompt pendente que diz "lição" passa a dizer "conteúdo" na parte que a pessoa vê, quando a questão 04 definir o momento. Os nomes internos (`lesson`, `appendLesson`) continuam. Os termos da revisão ("Entendi", "Revisar", "Lembrei", "Preciso rever") não mudam.
2. **Painéis que saem (80 (c)):** "Lições" e "Abrir arquivo" saem da tela inicial. Criar vai para os cartões de tipo, editar para "Editar caderno", os arquivos para "Ler" e o progresso para "Continuar". Todo prompt que entra por esses painéis muda de entrada.
3. **Conteúdo avulso (80 (d)):** todo destino "nova lição num Caderno" passa a ser "novo conteúdo no editor", com "Salvar avulso" e "Adicionar ao caderno" (questão 01).
4. **Nota (80 (b)):** cada conteúdo tem uma Nota (questão 05). Prompts que falam de "notas da pessoa" passam a distinguir as notas gerais do Caderno e a Nota do conteúdo.
5. **Editores com rota e módulo próprios (80 (e)):** a E07 é o ponto de apoio: a divisão das telas por responsabilidade prepara os módulos dos editores.

## Tabela por prompt

Legenda da coluna "Adequação": **ok** (sem mudança de substância, só terminologia na reescrita); **ajustar** (muda a entrada, o destino ou um nome, sem decisão do dono); **depende** (precisa da resposta de uma questão); **sobreposição** (a Decisão 80 cobre parte do prompt).

### Bloco B

| Prompt                         | Adequação    | O que muda sob a Decisão 80                                                                                                                          | Questões             |
| ------------------------------ | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| E06 CSS por área               | ok           | A parte de baixo da tela inicial ganha regras novas depois; a divisão continua a mesma.                                                              | 03 (posição mantida) |
| E07 Telas por responsabilidade | ajustar      | Preparar os módulos para o editor com rota própria (`#/conteudo/<tipo>`, 80 (e)); registrar no relatório o que a etapa da Decisão 80 precisa.        | 03                   |
| E14 Calendário                 | depende      | A faixa sai de "abaixo dos três cartões" e vai para "Continuar", visível só com Caderno aberto (80 (c)); "3 lições" vira "3 conteúdos".              | 03, 04               |
| E15 Visualizador de arquivos   | depende      | Entra pelo cartão Ler, não pelo painel "Abrir arquivo"; o destino "Nova lição de (tipo)" vira "novo conteúdo" no editor, com "Adicionar ao caderno". | 01, 02, 03           |
| E16 Subtelas                   | depende      | O inventário inclui a tela inicial nova e o editor geral; os nomes "Nova lição" e "Editar lição" mudam.                                              | 03, 04, 08           |
| E17 Modo por lição e limite    | ajustar      | "Modo de revisão por conteúdo" e "limite de conteúdos"; os controles entram também no editor ("Adicionar ao caderno" respeita o limite).             | 04                   |
| E18 Leitura e destaques        | depende      | Faz parte do editor Ler; as "Notas" do Destaque (79-07) passam a ser a Nota do conteúdo; o "Adicionar ao Caderno" é o da Decisão 80.                 | 01, 05               |
| E19 Quadrinhos CBZ             | depende      | O botão "CBZ" sai do painel "Abrir arquivo" e vai para o cartão Ler; os destaques de imagem seguem a E18.                                            | 02, 03, 05           |
| E20 Marcador                   | ajustar      | O "Abrir marcador" fica em "Continuar"; o painel "Lições e progresso" sai. Pode entrar junto com a etapa base da Decisão 80.                         | 03                   |
| E04 Notas como páginas         | sobreposição | A Nota do conteúdo e os conteúdos de texto livre cobrem a "nota entre lições".                                                                       | 05, 06               |
| E05 Editor Markdown            | depende      | Passa a ser também o editor da Documentação e do Diário, com o menu de atalhos e os comandos "/" (80 (e)); o modo `markdown` do corpo.               | 07                   |
| E08 Blocos de música           | ajustar      | É o editor Música (80 (e)), no mesmo estilo; troca a ajuda do cartão Música (hoje `SHORTCUT_HELP`).                                                  | 02                   |
| E09 Campos personalizados      | ajustar      | Os campos próprios aparecem também no editor geral (área "campos").                                                                                  | 07                   |

### Bloco C

| Prompt                                                   | Adequação    | O que muda sob a Decisão 80                                                       | Questões |
| -------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------- | -------- |
| 27 a 31 Fonética e japonês                               | ok           | Só terminologia; o estudo de idiomas continua pelo cartão Idiomas.                | 04       |
| 32 e 33 Trecho de arquivos                               | ok           | Já substituídos pela E15 (encerrados no PR dela).                                 | —        |
| 34 a 36 Materiais com origem                             | sobreposição | Os tipos Música, Ler e "Mais tipos" cobrem parte; a origem do trecho veio da E15. | 09       |
| 37 a 40 Coreano, idiomas novos, camadas, textos sagrados | ok           | Só terminologia; as camadas valem no editor Idiomas e na prévia do livro.         | 04       |
| 41 e 42 Vozes                                            | ok           | Sem mudança.                                                                      | —        |

### Bloco D

| Prompt                      | Adequação | O que muda sob a Decisão 80                                                                                                                       | Questões           |
| --------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 43 Redesign                 | ajustar   | Os ajustes antigos sobre a tela inicial são trocados pela Decisão 80; o visual inclui os cartões de tipo, "Continuar" e o layout geral do editor. | 02, 03             |
| 44 Revisão de arquitetura   | ok        | Inclui os módulos dos editores.                                                                                                                   | —                  |
| 45 Validação manual         | ajustar   | A lista de fluxos inclui criar conteúdo, salvar avulso e adicionar ao caderno.                                                                    | —                  |
| 65 Contrato dos formatos    | depende   | Schemas e arquivos de referência incluem o conteúdo avulso e a Nota.                                                                              | 01, 05             |
| 46 Rebrand e formato final  | depende   | O nome do campo `sessoes` (adiado para cá, 80 (a)); a Nota, os tipos novos e o avulso no formato final; o Caderno só de notas.                    | 01, 04, 05, 06, 07 |
| 47 Remover formatos antigos | depende   | Na alternativa C da questão 04, tira também a leitura do rótulo "Lição" na recuperação.                                                           | 04                 |

### Bloco E

| Prompt                                 | Adequação | O que muda sob a Decisão 80                                                                                  | Questões |
| -------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------ | -------- |
| 48 a 50 Documentação técnica e READMEs | ok        | Só terminologia e o fluxo por conteúdo na arquitetura.                                                       | 04       |
| 51 e 52 Guia de uso                    | ajustar   | O roteiro do guia segue a tela nova ("Criar conteúdo", "Continuar", editores, avulso).                       | 04       |
| 53 Vídeos                              | ajustar   | O roteiro dos vídeos segue o fluxo por conteúdo.                                                             | —        |
| 54 App instalado                       | ajustar   | "Abrir arquivo" e "Abrir progresso" viram "Ler" e "Abrir marcador" no texto das ações de arquivo do sistema. | —        |
| 55 Revisão final da documentação       | ok        | Sem mudança.                                                                                                 | —        |

### Bloco F

| Prompt                                 | Adequação | O que muda sob a Decisão 80                                                          | Questões |
| -------------------------------------- | --------- | ------------------------------------------------------------------------------------ | -------- |
| 56 a 59, 62 e 63 Extensões             | ok        | Só terminologia.                                                                     | —        |
| 60 Janela rápida e "Estudar a seleção" | ajustar   | A seleção pode abrir um conteúdo novo no editor (avulso), além do estudo de idiomas. | 01       |
| 61 Agenda e alarmes                    | ok        | "Lições para revisar" vira "conteúdos para revisar".                                 | 04       |

### Bloco G

| Prompt                                             | Adequação    | O que muda sob a Decisão 80                                                              | Questões   |
| -------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------- | ---------- |
| 64 Abertura da rodada                              | ok           | Conferir o plano com a Decisão 80.                                                       | —          |
| 66 Tipos em JSDoc                                  | ok           | Sem mudança.                                                                             | —          |
| 67 Histórico por lição                             | ok           | "Por conteúdo".                                                                          | 04         |
| 68 a 70 Estatísticas e FSRS                        | ok           | Só terminologia.                                                                         | 04         |
| 71 e 72 Glossário                                  | ok           | Só terminologia.                                                                         | 04         |
| 73 Coleções e índice                               | sobreposição | Parte da origem dos materiais está nos tipos de conteúdo; segue a reescrita dos 34 a 36. | 09         |
| 74 Jardim                                          | ok           | "Jardim de conteúdos"; usa o módulo do calendário (E14).                                 | 04         |
| 75 Estilo do Caderno                               | ok           | Sem mudança de substância.                                                               | —          |
| 76 Lição para mandar a alguém                      | sobreposição | O "Salvar avulso" cobre a maior parte.                                                   | 01, 05, 08 |
| 77 a 80 Escrever, karaokê, primeira letra, cartões | ok           | Só terminologia.                                                                         | 04         |
| 81 Fila do dia                                     | ok           | Usa o calendário (E14); terminologia.                                                    | 04         |
| 82 Mover e copiar lições                           | ajustar      | "Conteúdos"; o "Adicionar ao caderno" da Decisão 80 é a operação de base.                | 01         |
| 83 Adiar e modo férias                             | ok           | Só terminologia.                                                                         | 04         |
| 84 Busca                                           | ajustar      | Procura também na Nota de cada conteúdo.                                                 | 05         |
| 85 Estudo rápido e continuar                       | ajustar      | O "continuar de onde parei" aparece em "Continuar", na tela inicial.                     | —          |
| 86 a 88 Voz, ouvir e lembrar, capturar expressões  | ok           | Só terminologia; o 87 continua encerrado (Decisão 49).                                   | —          |
| 89 Fechamento da rodada                            | ok           | Sem mudança.                                                                             | —          |

## O que a reescrita precisa saber

- As questões 01 a 07 definem a etapa da Decisão 80 e o Bloco B; a 08 e a 09 só afetam os Blocos C e G.
- A ordem sugerida na questão 03 (alternativa C): E06, E07, a etapa base da Decisão 80 (em duas partes), depois E14 a E19, E04, E05, E08 e E09, com a E20 junto da etapa base.
- Os blocos "Ajuste…" que ainda estão no topo dos prompts (43, 46, 82, 84 e outros) entram no corpo na reescrita (Decisão 78).
