# Prompt 6: inventário das subtelas da tela inicial

Parte 1 do [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md), levantada no código da 3.60.1 em 31/12/2026. Serve de base para as demos e para a tabela "antes e depois" de cada PR de código. As demos foram aprovadas pelo dono do projeto no mesmo dia ([Decisão 124](../../../DECISOES.md)).

## O que está fora do lugar

1. **Sem volta.** Revisar e Gerenciar não têm link de volta. No computador, só a marca do topo leva ao início.
2. **Volta para o lugar errado.** A revisão de um conteúdo do Caderno mostra "← Idiomas", mesmo aberta pelo card ou pela Fila do dia. O Calendário e a Fila voltam sempre ao início, mesmo abertos por outra tela.
3. **O principal fica embaixo.** Com um Caderno de dois conteúdos aberto, o botão de revisar fica a 1.660 px do topo no computador (1280 px de largura) e a 2.155 px no celular (390 px). Antes dele vêm as duas áreas de arquivo e o calendário de 12 semanas.
4. **O formato vem primeiro.** Revisar tem uma área para PDF e outra para EPUB, e a primeira recusa o EPUB. O Gerenciar tem duas telas, e cada uma recusa o formato da outra.
5. **Dois nomes e dois comportamentos.** No estudo, "Incrementar ao Caderno" pede sempre um arquivo. No editor, "Adicionar ao caderno" lista os Cadernos abertos.
6. **O Caderno aparece tarde no estudo.** O destaque é "Exportar kit (PDF + MP3)", e as ações do Caderno vêm depois de seis botões.
7. **Títulos diferentes.** A mesma tela se chama "Revisar" na barra do celular, "Abrir arquivos" na aba do navegador e "Abrir arquivo para estudar ou revisar" no cabeçalho.

## Telas

| Tela e endereço                                       | Como se chega                                                                                 | Ação principal hoje                           | Volta hoje        | Proposta                                                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------- |
| **Revisar**, `#/revisar` e `?area=`                   | Criar, Abrir e Editar Caderno; "Ler" com arquivo do app; barra do celular; fim de uma revisão | Escolher arquivo                              | Não tem           | Com Caderno: "Cadernos abertos", com ele no topo. Sem Caderno: "Abrir arquivo", com uma área só   |
| **Gerenciar**, `#/gerenciar-pdf` e `#/gerenciar-epub` | "Editar Caderno" → "Gerenciar páginas e conteúdos"; endereço direto                           | "Salvar meu Caderno", no fim                  | Não tem           | Uma tela, "Gerenciar Caderno", com "Ver como PDF ou EPUB". Os dois endereços continuam            |
| **Idiomas**, `#/idiomas`                              | Cartão "Idiomas"                                                                              | Escolher Textos, Frases ou Palavras           | Início            | Mantém os modos e separa "Criar Caderno de Idiomas" e "Abrir marcador" deles                      |
| **Textos**, `#/texto`                                 | Idiomas; Revisar; visualizador; revisão; barra do celular                                     | "Ouvir texto"                                 | Idiomas           | Título "Idiomas · Textos", volta à origem e saídas agrupadas                                      |
| **Frases e Palavras**, `#/frases` e `#/palavras`      | Idiomas; Revisar; visualizador; Textos; revisão; "Mais tipos" (Frases)                        | "Continuar", "Iniciar estudo" e estudar       | Idiomas           | Título "Idiomas · Frases" ou "Idiomas · Palavras", volta à origem e saídas agrupadas no resultado |
| **Calendário**, `#/calendario`                        | Faixa da tela inicial; card do Caderno                                                        | "Revisar" do dia                              | Início            | Só a volta à origem                                                                               |
| **Fila do dia**, `#/fila`                             | Faixa da tela inicial; Calendário                                                             | Revisar o próximo                             | Início            | Só a volta à origem                                                                               |
| **Sessão de erros**, `#/erros`                        | Fila do dia                                                                                   | Mostrar e marcar o item                       | Fila do dia       | Sem mudança                                                                                       |
| **Visualizador**, `#/arquivo`                         | "Ler"; Revisar; "Abrir arquivo" do estudo                                                     | "Usar o trecho"                               | Tela de origem    | Sem mudança: é o modelo da volta                                                                  |
| **Editor de conteúdo**, `#/conteudo/<tipo>`           | Cartões; "Mais tipos"; "Abrir conteúdo salvo"; Caderno; visualizador                          | "Adicionar ao caderno" ou "Salvar no Caderno" | Início ou Caderno | Sem mudança                                                                                       |
| **Apoie**, `#/apoie`                                  | Rodapé                                                                                        | Nenhuma                                       | Início            | Sem mudança                                                                                       |

## Diálogos

| Diálogo                                                   | De onde abre                             | O que pede, na ordem de hoje                                                                                       | Proposta                                                                                                            |
| --------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| **Criar Caderno**, sem material                           | Tela inicial; Idiomas                    | Tipo, modo de revisão, dias, título, criador, idioma; tipo, campos, etiquetas, título e texto do primeiro conteúdo | Título, tipo e idioma do Caderno; primeiro conteúdo; "Mais opções" com criador, modo de revisão, campos e etiquetas |
| **Criar Caderno** e **Converter em Caderno**, do material | Fim do estudo; arquivo avulso no Revisar | Título, criador, variante, tipo, modo de revisão, dados do conteúdo                                                | A mesma ordem do anterior                                                                                           |
| **Editar Caderno**                                        | Tela inicial; card; Gerenciar            | Título, criador, tipo, "Desfazer" do Misto, "Editar um conteúdo", "Gerenciar páginas e conteúdos"                  | Dados do Caderno primeiro; "Conteúdos do Caderno" à parte, onde entram os dois níveis do Prompt 7                   |
| **Incrementar ao Caderno**                                | Fim do estudo                            | Arquivo, variante, dados do conteúdo                                                                               | Passa a se chamar "Adicionar ao caderno" e a listar os Cadernos abertos                                             |
| **Adicionar ao caderno**                                  | Editor de conteúdo                       | Caderno aberto, abrir outro ou criar; posição                                                                      | Sem mudança                                                                                                         |
| **Novo conteúdo**, tipo e diálogo de Idiomas              | Card                                     | Tipo; idioma, dados do conteúdo, título, texto                                                                     | Título e texto antes; campos e etiquetas em "Mais opções"                                                           |
| **Editar conteúdo**, de Idiomas                           | Card; "Editar um conteúdo"               | Variante, itens ou parágrafos, Nota, dados do conteúdo                                                             | Itens e Nota primeiro; variante, campos e etiquetas em "Mais opções"                                                |
| **Caderno pronto para baixar**                            | Depois de criar, incrementar ou editar   | Resumo, conteúdos e download                                                                                       | Download antes da lista de conteúdos                                                                                |
| **Notas**                                                 | Card                                     | Seção ligada, lista, editor                                                                                        | Sem mudança: o Prompt 10 refaz o editor                                                                             |
| Escolhas, avisos e confirmações                           | Várias                                   | Escolha do Caderno, do conteúdo e do tipo; tipo restrito; refazer; verificar; comparar cópias; sair; MP3           | Sem mudança                                                                                                         |

## Ações: antes e depois

Nenhuma ação sai. "Igual" quer dizer o mesmo lugar e o mesmo nome.

### Revisar e Cadernos abertos

| Ação de hoje                                                                     | Onde fica na proposta                                                                    |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Escolher ou arrastar PDF, TXT, MD, SRT, VTT, `.shn` ou JSON                      | "Abrir outro arquivo" ou "Abrir arquivo", área única                                     |
| Escolher ou arrastar EPUB                                                        | A mesma área, que reconhece o formato                                                    |
| Revisar atrasadas e de hoje; Próximo conteúdo                                    | Primeiro botão do Caderno, em destaque                                                   |
| Resumo da revisão feita na visita                                                | Logo acima desse botão                                                                   |
| Calendário de revisões                                                           | Ao lado dele                                                                             |
| Revisões de hoje e status                                                        | Acima dele                                                                               |
| Sequência, recorde, calendário de 12 semanas, próxima revisão e modo             | "Calendário de estudo", fechado, um toque a mais                                         |
| Conteúdos, com "Editar" e "Revisar" em cada um e o link das palavras repetidas   | "Conteúdos", logo depois de estudar                                                      |
| Novo conteúdo; Editar Caderno; Notas                                             | Grupo "Editar"                                                                           |
| Baixar `.shn`, JSON, PDF, EPUB e ZIP; "O que vai em cada arquivo"                | Grupo "Baixar", no mesmo painel, que continua abrindo sozinho quando há algo não baixado |
| Baixar agora o `.shn` e o Caderno leve (ZIP), no Caderno completo                | Igual, no aviso                                                                          |
| Comparar versões; comparar cópias; continuar com a A ou a B                      | Igual, no aviso                                                                          |
| Refazer o Caderno a partir dos conteúdos                                         | Igual, no Caderno sem os dados                                                           |
| Limpar cadernos                                                                  | No título "Cadernos abertos"                                                             |
| Arquivos avulsos: estudar, ouvir, palavras, frases, fracas, vencidas             | Igual, em "Arquivos abertos"                                                             |
| Arquivos avulsos: converter em Caderno, exportar TSV, ver, remover, limpar lista | Igual, em "Arquivos abertos"                                                             |
| Combinar: estudar todas, PDF e EPUB combinados                                   | Igual                                                                                    |
| Para hoje nesta visita: estudar ou ouvir                                         | Igual                                                                                    |

### Gerenciar

| Ação de hoje                                                             | Onde fica na proposta                                                                                 |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Enviar o PDF, o EPUB, o `.shn` ou o JSON                                 | Uma área só; recolhida com um Caderno já aberto                                                       |
| Refazer o Caderno; escolher o JSON que falta                             | Igual                                                                                                 |
| Ver as páginas do PDF: anterior, próxima, número da página               | "Ver como PDF"                                                                                        |
| Ver os capítulos do EPUB: anterior, próximo, capítulo, sumário, seções   | "Ver como EPUB"                                                                                       |
| Atualizar prévia                                                         | Igual                                                                                                 |
| Itens: selecionar todos, Entendi, Revisar                                | Igual                                                                                                 |
| Apagar página (PDF) ou seção (EPUB)                                      | Igual, com o nome da vista escolhida                                                                  |
| Conteúdo: ver na prévia, subir, descer, apagar, data de revisão, estudar | Igual, em "Conteúdos", antes da prévia no celular. "Ver no PDF" e "Ver no EPUB" viram "Ver na prévia" |
| Modo de revisão e dias; Editar Caderno                                   | Juntos, em "Dados do Caderno"                                                                         |
| Desfazer a última alteração; lista de alterações                         | No topo, ao lado de "Salvar meu Caderno"; a lista fica recolhida                                      |
| Baixar `.shn`, JSON, PDF, EPUB e ZIP                                     | "Salvar meu Caderno" no topo; os outros, logo abaixo, em "Baixar em outros formatos"                  |

### Idiomas e saídas do estudo

| Ação de hoje                                                            | Onde fica na proposta                                                                                                                 |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Textos, Frases e Palavras                                               | Igual                                                                                                                                 |
| Criar Caderno de Idiomas                                                | Idiomas, grupo "Caderno"                                                                                                              |
| Abrir marcador                                                          | Idiomas, grupo "Continuar"                                                                                                            |
| Criar Caderno, com o material                                           | Fim do estudo, "Guardar no Caderno"                                                                                                   |
| Incrementar ao Caderno                                                  | "Guardar no Caderno", com o nome "Adicionar ao caderno"                                                                               |
| Kit PDF + MP3, PDF, kit EPUB + MP3, EPUB, MP3 e TSV (Frases e Palavras) | "Baixar"                                                                                                                              |
| Título; próxima revisão                                                 | Antes das saídas. O título vale para todas; a próxima revisão, para os arquivos e o marcador. No Caderno, vale o modo de revisão dele |
| Itens incluídos, favoritos e tradução no final                          | "Opções dos arquivos", dentro de "Baixar": não valem para o Caderno, que leva o material inteiro                                      |
| Salvar marcador                                                         | "Continuar depois"; lugar do `.shn` avulso do Prompt 27c                                                                              |
| Estudar as palavras; Estudar as frases (Textos)                         | "Praticar este texto", antes de guardar                                                                                               |
| Estudar de novo, Ver a lista, Novo estudo, Início (resultado)           | No cartão do resultado, antes de guardar                                                                                              |
| Concluir revisão (revisão de um conteúdo do Caderno)                    | Igual, com a volta para o Caderno ou para a Fila do dia                                                                               |

## O que outros prompts vão usar

- **Prompt 7:** os dois níveis entram no "Editar Caderno" (dados e "Conteúdos do Caderno"). As etiquetas entram no editor e na lista "Conteúdos" do card.
- **Prompt 27c:** o "Salvar marcador" fica em "Continuar depois", no fim do estudo.
- **Prompt 28:** visual definitivo, ícones e os nomes "Marcador com imagens" e "sem imagens" (Decisão 119e).

## Demos

- **Revisar:** [imagem](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-revisar-demo.png) e [HTML](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-revisar-demo.html). Aprovada pelo dono em 31/12/2026.
- **Gerenciar:** [imagem](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-gerenciar-demo.png) e [HTML](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-gerenciar-demo.html). Aprovada pelo dono em 31/12/2026, com a tela única. A vista começa no formato do arquivo enviado e em PDF para o `.shn` e o JSON. O endereço antigo escolhe a vista dele. Trocar de vista mantém as alterações.
- **Diálogos do Caderno e do conteúdo:** [imagem](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-dialogos-demo.png) e [HTML](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-dialogos-demo.html). Aprovada pelo dono em 31/12/2026. Nenhum diálogo vira tela. "Mais opções" diz o que guarda, com os valores atuais, e abre sozinho quando há um erro num campo dele. O idioma do Caderno fica sempre à vista, porque não muda depois.
- **Idiomas e fim do estudo:** [imagem](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-idiomas-demo.png) e [HTML](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/telas/06-idiomas-demo.html). Aprovada pelo dono em 31/12/2026. Com a revisão concluída, a pessoa volta ao card do Caderno ou à Fila do dia, e no card o "Calendário de revisões" já fica no topo.
- **Prompt 7, parte 1/2** (opções de estudo, "Editar Caderno" em dois níveis, limite e contagem): [imagem](telas/07-opcoes-de-estudo-demo.png) e [HTML](telas/07-opcoes-de-estudo-demo.html). Aprovada pelo dono em 31/12/2026, com o nome "Opções de estudo" e a contagem só no app.
- **Prompt 7, parte 2/2** (tradução embaixo ou ao final): [imagem](telas/07-traducao-demo.png) e [HTML](telas/07-traducao-demo.html). Aprovada pelo dono em 31/12/2026, com o fim das duas colunas no PDF.

## Respostas e achados

- **Questão 4, respondida (31/12/2026):** o "Adicionar ao caderno" do fim do estudo lista os Cadernos abertos, com "Abrir outro caderno…", como no editor. Continuam o progresso do estudo, a variante e o "Refazer". O "Criar Caderno" do fim do estudo deixa o Caderno novo em "Cadernos abertos". É mudança de funcionamento, autorizada pelo dono, na parte 3/3, com testes próprios.
- **Questão 2, respondida (31/12/2026):** tela única. Revê a parte da Decisão 8 que separou o Gerenciar em PDF e EPUB; a 74 só tinha revisto a parte do menu.
- **Maiúscula:** o Prompt 6 escreve "Editar caderno", e a tela inicial mostra "Editar Caderno". As demos seguem a tela inicial.
- **Defeito da 3.60.1, corrigido na 3.60.2:** no Revisar, no computador, os botões de um arquivo avulso tomavam a largura toda (com itens vencidos, em qualquer janela; nos outros arquivos, nas janelas menores). O título ficava com largura zero, uma letra por linha, e a linha passava de 1.100 px de altura. No celular, não acontecia. Agora os botões ficam embaixo do nome, como na demo.
- **Achado para o Prompt 7, parte 2/2:** na 3.60.1, a tradução alinhada do Texto sai em duas colunas no PDF (`drawAlignedText`, em `js/pdf/exporter.js`), contra a Decisão 42. O leitor e o EPUB já a põem embaixo. O item 3.5 do Prompt 7 diz "como hoje", o que não vale para o PDF. A recuperação do PDF separa as colunas pela posição, então muda junto.
