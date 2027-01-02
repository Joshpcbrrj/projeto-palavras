# Changelog

Todas as mudanças relevantes deste projeto são documentadas aqui.
O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e o projeto usa [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Documentação

- Decisão 130: o que faltava das páginas de ideias do Notion passa para o horizonte e para os Prompts 29, 32, 33 e 41, antes de as páginas saírem.
- Os guias de método do planejamento apontam para o livro de estudo no Notion, reescrito em 12 temas, no lugar dos guias antigos.

## [3.67.0] - 2027-01-02

### Adicionado

- "Repetir só o que faltou", no resultado de Palavras e Frases: uma rodada de treino com as frases marcadas "Preciso revisar", as palavras erradas no quiz e as frases erradas ou reveladas no ditado. No fim, dá para repetir o que ainda falta ou voltar ao resultado (Decisão 129). As marcas, as datas de revisão e os arquivos continuam os da primeira passada.

### Corrigido

- No resultado da escuta ativa, a linha "Entendi · Para revisar" não fica mais espremida entre os números.
- No ditado, o apóstrofo curvo (’) e o reto (') contam como o mesmo, e um travessão solto não marca mais como erradas as palavras seguintes.

### Ferramentas

- Ao fim de cada turno com arquivos mudados, o Claude e o Codex conferem os documentos e o lint (Decisão 127). O gancho é editado em `.claude/settings.json`, e o `npm run instructions:sync` gera a cópia do Codex.
- O Claude não lê `.env`, chaves nem arquivos de credenciais.

### Documentação

- Decisão 126: relatórios, demonstrações e questões que nenhum prompt aberto usa saem do repositório, e os links passam para o commit. A regra vale daqui em diante e está no contrato dos prompts.
- A fila, o plano de evolução, o plano de melhorias e o planejamento guardam só o que está aberto ou em vigor.
- As fontes de cada regra e a rastreabilidade dos prompts passam para `docs/desenvolvimento/`.
- Os quatro planos (evolução, melhorias, extensões e aprendizagem) saem da raiz e passam para `docs/plans/`, com os links atualizados.
- Decisão 128: as ideias de estudo aprovadas entram nos Prompts 8, 18a, 18b, 19, 20, 27 e 40, e as descartadas ficam registradas com o motivo. O Prompt 12 passa a ter um texto só, e o 13b lembra de ligar as ferramentas do estudo de funções.
- O `npm run docs:impact` e o `npm run test:patch` não quebram mais quando a mudança passa de 1 MiB.

## [3.66.0] - 2027-01-02

### Adicionado

- "Texto com tradução", o quarto cartão de Idiomas: você escreve o texto e a sua tradução de cada trecho, vê como fica no livro, estuda na hora, salva avulso ou põe num Caderno (Decisão 125). Dá para salvar antes de traduzir tudo.
- O Caderno de Idiomas passa a receber quatro tipos: Palavras, Frases, Texto e Texto com tradução. Os outros Cadernos também aceitam o tipo novo.
- "Este Caderno recebe:" mostra os tipos aceitos ao criar um Caderno e no Caderno aberto, com quantos conteúdos há de cada um.

### Alterado

- Um Caderno com um "Texto com tradução" só abre a partir desta versão. Se o app pedir, recarregue a página para atualizar.

### Documentação

- Decisão 125, com a rodada de Idiomas na fila: revisão por conteúdo, sumário "Por tipo", mapa de gramática e extras. O pedido para o Caderno de Música entra na questão 14 (M19 a M22).

## [3.65.1] - 2027-01-02

### Alterado

- Frases, aberta por "Mais tipos" na tela inicial, volta ao início. Antes, o link do topo levava a Idiomas.

### Corrigido

- Ao voltar à tela inicial, pelo link do topo ou pelo "voltar" do navegador, o foco vai a quem abriu a tela: Idiomas, os tipos de conteúdo, "Criar", "Abrir" ou "Editar Caderno", "Abrir conteúdo salvo" e "Apoie". Antes, quem usa o teclado ou um leitor de tela recomeçava do topo da página.
- "Limpar cadernos" e "Limpar lista" levam o foco à área de abrir arquivo, em vez de perdê-lo.

### Documentação

- Ciclo 05 do Prompt 6: validação e aprendizado no diário e Prompt 7 reescrito no modelo, com a parte 1/2 em três PRs. A correção do foco ao voltar ao início entra na fila antes dele.
- As skills `preparar-pr` e `conferir-merge` continuam (Decisão 123). A `preparar-pr` passa a lembrar a comparação do Cartographer e a não fazer commit enquanto os testes de navegador rodam.

## [3.65.0] - 2027-01-01

### Alterado

- No fim do estudo e em Textos, "Incrementar ao Caderno" passa a se chamar "Adicionar ao caderno" e lista os Cadernos abertos, com "Abrir outro caderno…" para usar um arquivo (Prompt 6, última parte, Decisão 124). Antes, pedia sempre o arquivo.
- O Caderno criado ou aumentado no fim do estudo fica em "Cadernos abertos" durante a visita. Dá para guardar vários estudos no mesmo Caderno e baixar uma versão só.
- "Caderno pronto para baixar" continua aparecendo, e baixar por ela também marca o Caderno aberto como salvo. Vale também depois de "Editar conteúdo" no card.
- O aviso de progresso não guardado sai quando o estudo entra num Caderno aberto. Até o download, quem avisa ao fechar o site é o Caderno.

### Corrigido

- Depois de baixar um Caderno aberto, a mudança seguinte sai com um número de versão novo. Antes, dois arquivos com conteúdos diferentes podiam sair com a mesma versão, e o app os tratava como cópias em conflito.
- Numa aba aberta desde o dia anterior, o Caderno mudado hoje sai com a data de hoje.

## [3.64.0] - 2027-01-01

### Alterado

- Idiomas separa "Caderno" e "Continuar", e as telas de estudo têm o título "Idiomas · Textos", "Idiomas · Frases" ou "Idiomas · Palavras" (Prompt 6, parte 3 do código, Decisão 124).
- O link do topo das telas de estudo volta para quem as abriu (Idiomas, Cadernos abertos, arquivos abertos, Fila do dia ou Calendário), com o foco no botão usado.
- O fim do estudo e a tela Textos ganham o cartão "Guardar este estudo": primeiro o Caderno, depois os arquivos para baixar e, por último, o Marcador. As opções dos arquivos ficam recolhidas, com os valores atuais à vista. Nenhuma ação saiu.
- No fim do estudo, "Estudar de novo", "Ver lista", "Novo estudo" e "Início" ficam junto do resultado. Em Textos, estudar as palavras ou as frases fica em "Praticar este texto".

### Corrigido

- O aviso de progresso não guardado sai depois de baixar um Caderno criado ou incrementado com o estudo. Antes, só os outros arquivos o tiravam.
- No celular estreito, a palavra da lista do resultado não fica mais espremida em uma letra por linha.

## [3.63.1] - 2027-01-01

### Alterado

- A biblioteca que abre e grava o `.shn` e o EPUB (fflate) passa da 0.8.3 para a 0.8.4. Ela recusa mais cedo um arquivo que declara um tamanho impossível; os limites do app continuam os mesmos.

### Ferramentas

- Ferramentas de desenvolvimento atualizadas a partir do PR #217 do Dependabot: Playwright 1.66.1, ESLint 10.17.0, globals 17.15.1, lint-staged 17.7.1, Prettier 3.10.3, sharp 0.35.6, Vite 8.4.6 e jsdom 31.2.0. O jsdom 31.3.0 fica de fora porque o Vitest 5.1.2 não lê os Blobs dele.
- O pdf.js continua na 4.10.38: a versão 6 deixaria de abrir PDF em navegadores que o app atende. O Dependabot deixa de propor versões principais novas dele, mas as correções de segurança continuam chegando.
- Os testes de tamanho falso do `.shn` usam arquivos de tamanho possível, para continuar conferindo os limites do app, e não só a recusa do fflate.

## [3.63.0] - 2027-01-01

### Alterado

- "Criar Caderno", "Converter em Caderno", "Novo conteúdo" e "Editar conteúdo" mostram primeiro o essencial (Prompt 6, parte 2 do código, Decisão 124). O resto fica em "Mais opções", que diz o que guarda, com os valores atuais, e abre sozinha quando há um erro num campo dela.
- "Editar Caderno" separa os dados do Caderno dos conteúdos ("Editar um conteúdo" e "Gerenciar páginas e conteúdos").
- Em "Caderno pronto para baixar", o download vem antes da lista de conteúdos, que começa recolhida. Nenhuma ação saiu.

## [3.62.0] - 2027-01-01

### Alterado

- O Gerenciar Caderno é uma tela só para `.shn`, JSON, PDF e EPUB (Prompt 6, parte 2 do código, Decisão 124). "Ver como PDF ou EPUB" troca a prévia e mantém as alterações, o "Desfazer" e o conteúdo à vista. Os dois endereços continuam, cada um na vista dele.
- "Salvar meu Caderno", "Desfazer" e a lista de alterações ficam no topo. Depois vêm os conteúdos, os dados do Caderno e a prévia. "Baixar em outros formatos" e "Abrir outro Caderno" ficam recolhidos. Nenhuma ação saiu.
- O Gerenciar volta para a tela de onde a pessoa veio, com o foco no botão usado.

### Corrigido

- No tema escuro, a lista de itens da prévia do EPUB volta a ser legível. Antes, o texto escuro ficava sobre um cartão escuro do app.

## [3.61.0] - 2027-01-01

### Alterado

- A tela dos Cadernos abertos segue a organização da tela inicial (Prompt 6, parte 1 do código, Decisão 124): o Caderno vem no topo, com a revisão do dia em destaque e "Calendário de revisões" ao lado, e depois os conteúdos, "Editar" e "Baixar". "Abrir outro arquivo" fica no fim. Nenhuma ação saiu.
- "Abrir arquivo" tem uma área só, para PDF, EPUB, `.shn`, JSON, TXT, MD, SRT e VTT. Os arquivos avulsos abertos aparecem logo abaixo. Os endereços antigos continuam valendo.
- O calendário de estudo do Caderno começa recolhido, com a sequência atual e o recorde à vista.
- A tela tem "Voltar ao início". O Calendário de revisões e a Fila do dia voltam para a tela de onde a pessoa veio, com o foco no botão usado.

## [3.60.2] - 2026-12-31

### Corrigido

- No Revisar, no computador, os botões de um arquivo avulso ficam embaixo do nome, como já era no celular. Antes, eles podiam tomar a linha toda e deixar o título com uma letra por linha.

### Documentação

- Ciclo 05 do Prompt 5: validação e aprendizado no diário, Prompt 6 reescrito no modelo e Prompt 27c (estudo avulso em `.shn`) na fila, antes do 28. A revisão em contexto limpo continua (Decisão 122).
- Skills `preparar-pr` e `conferir-merge`, para Claude e Codex, com a ordem dos passos de um PR e de um merge (Decisão 123).
- Inventário das telas e dos diálogos abertos pela tela inicial, com as demos aprovadas do Prompt 6 e do Prompt 7 (Decisão 124). Nada muda no app ainda.

## [3.60.1] - 2026-12-31

### Corrigido

- Uma legenda (SRT ou VTT) abre no idioma das falas, e não sempre em inglês, em Textos, Frases e Palavras. Com poucas palavras para reconhecer o idioma, continua o padrão.

## [3.60.0] - 2026-12-31

### Adicionado

- "Usar o trecho" no visualizador de arquivos (Prompt 5, parte 2): o trecho escolhido vai para o estudo (Texto, Frases ou Palavras), para um conteúdo novo de qualquer tipo, já com os campos que o arquivo informa (autor, livro, capítulo e páginas), ou para a área de transferência. O app sugere o destino: Letra quando há acordes sobre a letra, o tipo do Caderno aberto ou Trecho num EPUB.

### Alterado

- O estudo a partir do visualizador usa só o trecho escolhido. Sem nada selecionado, continua valendo o arquivo inteiro.
- A seleção livre no texto continua valendo depois de tocar num botão, com "Limpar seleção" para desfazê-la.
- No editor de conteúdo, a prévia de um texto com mais de 100 mil letras espera uma pausa na digitação.

### Corrigido

- O recuo da primeira linha de um conteúdo não se perde mais: numa cifra, o primeiro acorde saía do lugar.

## [3.59.1] - 2026-12-31

### Corrigido

- PDFs em japonês, chinês e coreano que não trazem a fonte dentro do arquivo mostram o texto, em vez de serem recusados como digitalizados. O app baixa só as tabelas de caracteres que o PDF usa. Sem conexão na primeira vez, a mensagem pede para conferir a rede e abrir de novo.

## [3.59.0] - 2026-12-31

### Adicionado

- PDF e EPUB de fora do app abrem no visualizador (Prompt 5, parte 1b), com a lista de marcadores, páginas ou capítulos, as vistas "Páginas" e "Texto", a seleção por capítulo, por intervalo de páginas ou livre sobre a página, e o progresso da leitura de um PDF, que pode ser cancelada.

### Alterado

- O "Abrir arquivo" das telas Textos, Frases e Palavras aceita também PDF e EPUB.
- A ajuda do cartão "Ler" cita o que dá para ver e escolher.

### Documentação

- Revisão em contexto limpo antes de abrir um PR com tela ou fluxo novo, com a contagem dos achados no PR (Decisão 122).
- Prompt 11a: título da música, artista e tom passam a ser previstos no card e no topo da música.
- Prompt 7: cada conteúdo passa a ter previstos o número de revisões e o de aberturas, até "Mais de 10 mil vezes".

## [3.58.0] - 2026-12-31

### Adicionado

- Visualizador de arquivos (Prompt 5, parte 1a): um TXT, MD, SRT ou VTT de fora do app abre numa tela própria, com as partes do arquivo (títulos, parágrafos ou falas com o tempo), o conteúdo, a seleção por caixas, por intervalo ou livre e a contagem de palavras. O estudo de Texto, Frases ou Palavras usa o arquivo inteiro.

### Alterado

- O cartão "Ler", a tela Revisar e o "Abrir arquivo" das telas de estudo levam esses arquivos ao visualizador. Vários arquivos escolhidos juntos continuam indo para a lista da tela Revisar.
- Um `.shn` escolhido pelo cartão "Ler" abre em "Cadernos abertos", com um aviso.

### Corrigido

- Um `.shn` que chegou com a extensão de um arquivo de texto (`.txt`, `.md`, `.srt`) abre como `.shn`, e não como texto ilegível.

### Documentação

- Método de trabalho (Decisão 121): só os 2 ou 3 próximos prompts ficam detalhados, e uma correção pequena passa a ter plano curto, com os mesmos controles.

## [3.57.8] - 2026-12-31

### Corrigido

- Abrir um Caderno grande dá menos trabalho ao navegador: a tradução da interface não duplica mais os espaços do HTML nem percorre a tela de novo por causa deles, nem em português.

## [3.57.7] - 2026-12-31

### Corrigido

- No mês do calendário, em telas de até 400 px, o total do dia e os atrasados não se sobrepõem mais.
- Em francês, em telas de 320 px, o botão "Aujourd'hui" do calendário não sai mais da tela.
- O código do idioma, no alto da página, aparece inteiro em telas estreitas. No Safari, ele era cortado também em telas maiores.

## [3.57.6] - 2026-12-31

### Corrigido

- No estudo e em Textos, o aviso de que falta uma voz não empurra mais o controle em foco para baixo da barra do celular quando chega com a tela já aberta.

### Documentação

- O desenvolvimento e a CI passam a usar só o Node 24, com `>=24` no `package.json` (Decisão 120). O app, que roda no navegador, não muda.

## [3.57.5] - 2026-12-31

### Corrigido

- Em Textos, passar de Ouvir para Editar silencia também a tradução, o teste de voz e a frase da lacuna. Antes, elas continuavam falando.
- O aviso "Não foi possível reproduzir a frase neste dispositivo." só aparece quando a frase da lacuna falha de verdade. Antes, aparecia também ao sair da tela, ao ouvir de novo ou ao começar outra fala.

## [3.57.4] - 2026-12-30

### Corrigido

- O foco do teclado não se perde mais ao mudar uma opção do MP3, ao fechar as notas, ao salvar um conteúdo editado ou ao desistir de escolher um conteúdo em "Editar Caderno": ele volta ao mesmo controle.
- Depois de comparar cópias, de continuar só com uma delas ou de refazer o Caderno, o foco segue para a próxima ação do mesmo Caderno. Ao cancelar "Refazer o Caderno", ele volta ao botão.

## [3.57.3] - 2026-12-30

### Corrigido

- O anel de foco do teclado aparece em todos os controles, com contraste de 3:1 ou mais no tema claro e no escuro. Antes, sumia nos botões principais, no botão de tema e na aba selecionada, e era fraco nos outros.
- No celular, a barra de baixo não cobre mais o botão em foco ao andar com o teclado. Nos diálogos com rolagem, o anel aparece inteiro.

### Documentação

- Registradas as imagens do app e dos arquivos `.shn` e JSON, do Caderno e do avulso, em desenhos próprios inspirados no Chrollo, de Hunter x Hunter (Decisão 118). Elas entram nas telas nos Prompts 28, 32 e 40.
- Decidido que o `.shn` vai se chamar "Marcador com imagens" e o JSON, "Marcador sem imagens", e que o estudo avulso também será salvo em `.shn` (Decisão 119). Os textos do app ainda não mudaram.
- Antes do push, os testes novos e os de foco, rolagem, teclado ou posição na tela rodam nos três navegadores ([CONTRIBUTING](CONTRIBUTING.md#antes-do-push)).

## [3.57.2] - 2026-12-30

### Corrigido

- Com um diálogo aberto durante o estudo ou a leitura, como o da autorização de voz, o teclado age só nele: Esc não encerra mais a sessão, as setas não trocam a palavra ou a frase por trás, e o Espaço aciona o botão em foco.
- Desistir do seletor de arquivos não fecha mais o diálogo "Incrementar ao Caderno".

### Documentação

- Entra na fila, antes do Prompt 5, o Prompt 4e, com os outros defeitos achados no piloto do Chrome DevTools: foco, fala, telas estreitas e tradução (Decisão 117).
- Piloto do Chrome DevTools MCP concluído: a ferramenta não foi adotada, porque não achou mais defeitos (Decisão 116). O [relatório](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/04d-piloto-chrome-devtools.md) guarda os critérios, os resultados e os defeitos reais achados no app: dois foram corrigidos nesta versão, e os outros esperam.
- O planejamento aponta para a página atual do Notion, no lugar de uma que foi apagada.

## [3.57.1] - 2026-12-30

### Corrigido

- PDF e EPUB: os versos de Letra, Poema, Roteiro, Receita, Anotação e Diário não saem mais como títulos, e o EPUB separa as estrofes.
- PDF e EPUB: numa Letra com acordes, cada acorde fica no lugar em que foi escrito, em fonte de largura fixa. Para corrigir um arquivo já baixado, abra o Caderno ou o conteúdo salvo e baixe de novo.

### Documentação

- Fechado o ciclo do arquivo `.shn`: validação e aprendizado no [diário](docs/plans/PLANO-EVOLUCAO.md#diário-de-aprendizado), com o prompt do visualizador de arquivos reescrito e o do piloto do Chrome DevTools ajustado.
- Planejada a evolução da música: cifras visuais, diagramas de acordes, som, metrônomo, prática e apoio de um MP3 do aparelho, nos Prompts 11 a 11f (Decisão 114). Nada disso está no app ainda.
- Planejados também os instrumentos (cordas, teclado, sopro e percussão), uma trilha para cada um na mesma música, os textos de teoria musical com desenhos e o registro opcional do treino, nos Prompts 11d e 11g a 11j (Decisão 115).

## [3.57.0] - 2026-12-30

### Adicionado

- "Verificar arquivo", na tela inicial, em "Continuar": diz o que há num `.shn`, JSON, PDF ou EPUB do app, se o arquivo está inteiro e o que dá para recuperar dele, sem abrir nenhum Caderno. Um conteúdo avulso ou um Marcador são reconhecidos, com o lugar certo para abri-los.
- A imagem de capa volta ao refazer o Caderno pelo PDF. Um JPEG volta igual; as outras imagens podem ser recomprimidas, e a lista mostrada antes de confirmar avisa.

### Alterado

- "Refazer o JSON" agora se chama "Refazer o Caderno". O Caderno refeito abre com o nome em `.shn`, e o card avisa que ele está só nesta página até ser salvo. A confirmação separa o que volta com diferença do que não volta.

## [3.56.0] - 2026-12-29

### Adicionado

- "Salvar avulso" também baixa o conteúdo em `.shn`, o primeiro da lista, e "Abrir conteúdo salvo" o reabre no editor. Um Caderno em `.shn` escolhido ali é recusado com o caminho certo.

### Removido

- O painel de download não gera mais o PDF e o EPUB completos, com a cópia do Caderno dentro ("Mais opções"). O PDF e o EPUB são para ler; o Caderno fica no `.shn` ou no JSON. Os completos já baixados continuam abrindo até a 4.0.0: se um deles é o seu único arquivo, abra-o e use "Salvar meu Caderno".

### Ferramentas

- A CI repete 5 vezes no WebKit cada teste de ponta a ponta alterado no PR, e o check "Repetição no WebKit" reprova com uma falha que seja. O comando `npm run test:e2e:changed` faz o mesmo no computador, com um resumo e os rastros de cada arquivo ([como usar](CONTRIBUTING.md#repetição-no-webkit)).
- Antes do push, os testes de ponta a ponta rodam no computador só para as telas mexidas, no Chromium. A rodada nos três navegadores fica com a CI, que a exige para mesclar ([rotina](CONTRIBUTING.md#antes-do-push)).
- No computador, o Vitest usa no máximo 4 processos, para não saturar a máquina e estourar o limite de tempo dos testes.

### Testes

- Os cinco testes de ponta a ponta mais longos foram divididos em doze, sem perder conferências. As partes começam de um Caderno pronto, gerado pelo código do app.

## [3.55.0] - 2026-12-29

### Adicionado

- "Salvar meu Caderno" agora baixa o `.shn`, um arquivo só com os textos, as imagens e o progresso ([formato](docs/FORMATO-SHN.md)). O `.shn` abre em todo lugar que abre o JSON do Caderno e completa um PDF ou EPUB leve que esperava pelos dados. Um arquivo alterado, incompleto ou grande demais é recusado com o motivo, sem mudar o que já está aberto. Como os outros arquivos da versão 3, ele não abre na 4.0.0.
- "O que vai em cada arquivo", no painel de download: uma tabela diz se os textos, as notas, o progresso e as imagens do Caderno vão no `.shn`, no JSON, no PDF e no EPUB, e qual deles reabre como Caderno.

### Alterado

- O JSON continua disponível em "Salvar em JSON", logo abaixo do botão principal, e guarda as mudanças como o `.shn`.
- "Baixar tudo (ZIP)" saiu de "Mais opções" e leva o `.shn`, o PDF e o EPUB, sem o JSON.
- Os avisos do app e a seção "Arquivos do Caderno" do PDF e do EPUB passam a citar o `.shn`. O PDF ou EPUB leve aberto sozinho mostra "Aguardando o Caderno".
- Ao baixar um Caderno, a linha de estado aparece antes de a geração começar e avisa que um Caderno grande pode levar alguns segundos.
- O botão de tema mostra o tema em uso, com o sol (+) no claro e a lua (−) no escuro, em referência ao Sun and Moon de Hunter x Hunter. Antes, mostrava o tema de destino.

### Ferramentas

- Encerrado o piloto do [agente de documentação](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/04a-agente-de-documentacao.md#decisão-do-dono): ele não cumpriu os critérios em nenhuma das duas medições e foi retirado (Decisão 111). A documentação de cada PR continua na conversa principal.

## [3.54.0] - 2026-12-29

### Adicionado

- Base do arquivo `.shn`, que vai guardar o Caderno, as imagens e o progresso num arquivo só ([formato](docs/FORMATO-SHN.md)). O app já sabe escrever, ler e conferir, mas ainda não há botão para salvar nem para abrir.

### Testes

- O teste dos avisos vazios do editor aceita o arredondamento do WebKit (menos de 0,01 px), que reprovou a CI da `main` sem haver espaço na tela. Um espaço real continua reprovando.

### Documentação

- Fechado o ciclo da fila do dia e da sessão de erros: validação e aprendizado no [diário](docs/plans/PLANO-EVOLUCAO.md#diário-de-aprendizado), com ajustes no prompt do arquivo `.shn`.

## [3.53.0] - 2026-12-29

### Adicionado

- Sessão de erros, na Fila do dia: uma prática curta de 5, 10 ou 20 itens que mistura os marcados "Revisar", os de conteúdos vencidos e alguns que você já sabe, de todos os Cadernos abertos. Cada item mostra a resposta quando você pede, e "Entendi" ou "Revisar" grava a marca no Caderno, também em Palavras. As datas de revisão não mudam. Sem nada para revisar hoje, a entrada fica no dia de hoje do calendário.

## [3.52.0] - 2026-12-29

### Adicionado

- Fila do dia: os conteúdos atrasados e os de hoje de todos os Cadernos abertos, numa lista só, com os mais atrasados primeiro. Você escolhe quantos revisar agora (2, 5, 10, 20 ou todos), e o resto fica em "Para depois", sem mudar de data. Ao concluir um conteúdo, a fila mostra o próximo, e você segue ou para. A entrada é "Revisar a fila do dia", na faixa da tela inicial e no dia de hoje do calendário.

### Corrigido

- Um conteúdo revisado hoje não volta mais para hoje se o fuso do aparelho mudar durante a visita. Ele conta em amanhã na fila, no calendário e no card do Caderno.

## [3.51.1] - 2026-12-28

### Corrigido

- O filtro do calendário de revisões não lista mais o Caderno de recordação, que não tem revisões programadas.

### Documentação

- Fechado o ciclo do calendário de revisões: validação e aprendizado no [diário](docs/plans/PLANO-EVOLUCAO.md#diário-de-aprendizado), com ajustes nos prompts do piloto do agente de documentação, da fila do dia e do histórico de revisões.

### Ferramentas

- Começou o piloto do [agente de documentação](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/04a-agente-de-documentacao.md), com critérios fixados antes de medir e a [linha de base](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/04a-agente-de-documentacao.md#linha-de-base-179-sem-o-agente) sem o agente. A decisão de adotar vem depois das medições nos Prompts 4b e 4c.

## [3.51.0] - 2026-12-28

### Adicionado

- Calendário de revisões: o que revisar hoje, com os atrasados, e nos próximos dias, em todos os Cadernos abertos. A faixa aparece em "Continuar", na tela inicial, e a tela tem as vistas "Próximos dias" e "Mês" e um filtro por Caderno. Em hoje, "Revisar" abre o conteúdo.
- O card de cada Caderno aberto tem o atalho "Calendário de revisões". O Caderno de recordação, sem revisões programadas, não mostra.

## [3.50.3] - 2026-12-28

### Alterado

- A criação de elementos a partir de HTML passa pelo módulo de DOM. Os botões de PDF e EPUB recuperam os nós originais depois da exportação.
- Novas verificações automáticas protegem a montagem de HTML e a privacidade dos dados durante o estudo e a troca de arquivos.

## [3.50.2] - 2026-12-28

### Corrigido

- "Iniciar estudo" não sai mais do lugar quando a busca por vozes termina, o que podia fazer o clique cair fora do botão. O aviso de falta de voz agora aparece abaixo dele.
- O seletor de voz não diz mais que a pronúncia pode sair com sotaque de outro idioma: o app nunca usa a voz de outro idioma.

### Ferramentas

- Concluída a rodada de otimização do ambiente, com [tempos, limitações e guia diário](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ot-07-encerramento.md).
- Revisada a CI ([medições e decisões](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ot-06-credenciais-e-ci.md)). Os jobs de ponta a ponta não guardam mais o cache do npm, que não reduzia o tempo no contêiner. O actionlint tem o SHA-256 conferido, e a ação do Codecov fica fixada pelo commit.
- O guia de contribuição explica como guardar a [credencial do GitHub no WSL2](CONTRIBUTING.md#credencial-do-github-no-wsl2) num cofre cifrado.
- Os testes de ponta a ponta da CI usam a imagem oficial do Playwright, sem instalar pacotes do Ubuntu em cada execução, o que às vezes esgotava os 20 minutos do job. O WebKit roda em dois jobs paralelos, computador e celular, com os mesmos testes.
- Adicionado [`npm run status:dev`](CONTRIBUTING.md#retomada-entre-sessões), resumo de leitura para retomar o trabalho em outra sessão, com a revisão de cada evidência, os bloqueios e a próxima etapa.
- Adicionados [comandos locais](CONTRIBUTING.md#verificações-locais) para selecionar testes, validar nos dois Nodes e comparar tempos de execução.
- Registradas as [medições do Playwright](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ot-03-playwright.md) com 3, 4 e 5 workers. Mantido o padrão automático.
- Registradas as [medições do Vitest em Node 22 e 24](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ot-02-vitest.md), com comandos de reprodução e diagnóstico da reabertura do Caderno acima de 20 MB. Mantido o paralelismo automático.
- Adicionados `npm run doctor` para diagnóstico local, com JSON e consulta opcional ao GitHub, e `.nvmrc` com Node 24. As validações em Node 22 e 24 continuam em vigor.
- No WSL, o EPUBCheck fica instalado por versão em `~/.local/share/epubcheck`. Os relatórios JSON acompanham os EPUBs gerados.

### Documentação

- Registrada a auditoria do ambiente WSL2 e a rodada OT antes do Prompt 3b, com sete etapas de diagnóstico, medição e validação.
- O guia de contribuição e as instruções do Claude e do Codex adotam o WSL2 com Ubuntu como ambiente padrão para testes locais no Windows.

## [3.50.1] - 2026-12-28

### Corrigido

- O editor geral não mostra mais uma faixa amarela vazia embaixo dos campos (Prompt 3a, Decisão 102b). O mesmo vale para "Adicionar ao caderno", as etiquetas e os outros diálogos com esse aviso. A faixa só aparece com uma mensagem de erro, e o leitor de tela continua acompanhando o aviso.

### Documentação

- Ciclo 05 do Prompt 3 (Decisão 102): 25 respostas do dono sobre a fila da Decisão 100, as ideias de 24/12 e as pendências da Estabilização. Entram na fila os Prompts 3a (faixa vazia dos avisos), 3b (verificações de HTML e privacidade), 4a (piloto do agente de documentação), 4b (fila do dia básica), 4c (o arquivo `.shn`) e 4d (piloto do Chrome DevTools MCP), e o Prompt 4 foi reescrito no modelo. O `.shn` e o JSON convivem, e a imagem da palavra é uma foto opcional anexada a cada palavra, sem desenho à mão.
- Ciclo 05 do Prompt 3, segunda parte: o resto da fila da Decisão 100. Oito prompts novos: 9a (piloto do Context7), 13d (slides e linktree da Documentação), 16a (imagem da palavra), 18a (digitar a resposta e dica de memória), 18b (distratores em degraus e pares confundidos), 27a (importar lista em TSV), 27b (Caderno de exemplo) e 40a (salvar no mesmo arquivo). Os Prompts 10, 13b, 13c, 50, 51, 52, 54, 55, 66 e 70 foram reescritos no modelo, e outros 14 ganharam um ajuste curto. O Bloco B termina no 13a, o núcleo de aprendizagem vem antes das extensões, e o Diagrama XML e o Mapa mental vêm depois delas.
- Todo prompt executado passa a ser apagado no PR que o conclui, com os links trocados pelos do commit (Decisão 103). Terceira parte do ciclo do Prompt 3: saíram os 30 concluídos de `prompts/feitos/` e `prompts/estabilizacao/feitos/` e os prompts de planejamento 01 a 04, cada um recuperável pelo link do commit, na [lista da retirada](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ciclo-03-retirada-dos-concluidos.md). O `npm run docs:check` reprova um prompt executado que continue no repositório e lê os feitos da fila e da rodada pelos links do commit.

### Testes

- Os testes de ponta a ponta usam as cópias de `node_modules` do jsPDF, do pdf.js e do fflate, com os mesmos bytes da CDN. Antes, o desafio contra robôs da jsDelivr reprovava PRs sem relação com o app. O comando novo `npm run cdn:check`, também na CI, confere a CDN de verdade. O app não muda.

## [3.50.0] - 2026-12-27

### Adicionado

- **Nota de cada conteúdo** (Prompt 3, parte 2b; Decisão 101): um texto opcional em Markdown simples, até 10.000 caracteres, para qualquer tipo de conteúdo. No editor geral, o campo "Nota (opcional)" fica embaixo do Texto, com a barra de formatação das notas do Caderno, sem o botão de link; no diálogo "Editar conteúdo" de Idiomas, "Nota do conteúdo (opcional)". A Nota aparece no fim do conteúdo, sob o título "Nota", na prévia, no PDF e no EPUB; sem Nota, nada aparece. Ela vai no arquivo avulso, passa para o Caderno e aparece na comparação de cópias. Mudar só a Nota gera uma versão nova do Caderno e não conta como dia de estudo.
- A recuperação do Caderno pelo PDF e pelo EPUB traz a Nota de volta e diz o que se perdeu: blocos em imagem no PDF, links sem destino e Notas que não voltaram. Se a Nota refeita passar de 10.000 caracteres, o resto vai para uma nota do Caderno, "título do conteúdo (continuação)", com o aviso.
- Formato: o campo opcional `notaConteudo`, no pacote v3 do conteúdo avulso e na lição do Caderno v1. As versões dos formatos não mudam, e os arquivos sem Nota continuam iguais.

### Corrigido

- "Comparar e escolher" duas cópias do mesmo Caderno não falha mais quando a diferença está no texto de um conteúdo do modo Texto. Antes, a comparação não abria.

### Documentação

- Ciclo 05: o ciclo depois da parte 2b do Prompt 3 passa a pôr na fila também os pares que a pessoa confunde, marcados à mão (Decisão 100i), os pilotos do Context7 e do Chrome DevTools MCP (100g) e o agente de documentação (100n), e a levar ao dono a escolha da segunda trilha de lógica pura (100f). O roteiro de auditoria lembra de incorporar as três ideias da Decisão 100(h) na próxima vez que for usado.

## [3.49.7] - 2026-12-25

### Corrigido

- A recuperação do Caderno pelo PDF e pelo EPUB não apaga mais o texto da pessoa igual a um texto fixo do app. Antes, um parágrafo igual à legenda "REVISAR: itens destacados precisam de atenção na próxima revisão." sumia do texto do conteúdo, no PDF e no EPUB. No EPUB, sumia também da tradução um parágrafo igual à descrição dela ("Os parágrafos e títulos estão na mesma ordem do texto original."). Agora a legenda só sai no lugar e no tamanho em que o app a escreve, antes do material, e a descrição só logo depois do título da tradução.
- Uma nota refeita pela recuperação não é mais cortada sem aviso. Ao refazer, o Markdown pode crescer, porque o texto ganha escapes (`snake_case` vira `snake\_case`) e os links ganham título. Assim, uma nota que cabia nos 10.000 caracteres passava do limite e perdia o fim. Agora o resto vai para uma nota "(continuação)" logo depois, com o texto inteiro e sem quebra de linha nova, e a lista de perdas cita a divisão. Se o Caderno já tiver 200 notas, a parte que não cabe também é citada.

## [3.49.6] - 2026-12-25

### Corrigido

- A recuperação do Caderno pelo PDF não deixa mais o texto da pessoa mudar a estrutura do arquivo. Antes, um parágrafo "CONTEÚDO 9" (ou "LIÇÃO 9 · TEXTO") no topo de uma página de continuação abria um conteúdo falso e levava o resto do texto. Um parágrafo "Sumário" ou "Painel de estudo" no mesmo lugar fazia o resto do conteúdo sumir. Um Caderno chamado "CONTEÚDO 6" calibrava as posições pelo título da capa, e nenhum conteúdo voltava. E um Texto com várias linhas "ENTRY 1", "ENTRY 2" fazia o leitor tomar a interface por inglês e recusar o PDF. Agora só a etiqueta no lugar em que o gerador a põe conta: a primeira linha da página, de 9 pt, com o título de 18 pt logo abaixo. É ela que abre um conteúdo, calibra as posições e diz o idioma da interface, com a primeira linha da capa. Painel, calendário e sumário só são lidos antes do primeiro conteúdo. Os PDFs antigos, com o rótulo "Lição", voltam iguais.

## [3.49.5] - 2026-12-25

### Corrigido

- A recuperação do Caderno pelo EPUB volta a ler o EPUB que outro programa reorganizou, como na 3.49.2. Na 3.49.4, o lugar de cada rótulo dependia da profundidade no XHTML. Por isso, com as seções trocadas por `div` (a conversão para EPUB 2), sem a seção do capítulo ou com o capítulo dentro de outro `div`, sumiam os favoritos, a fonte e a tradução, e a tradução de um Texto entrava no texto original. No último caso, um conteúdo inteiro deixava de ser lido. Um número de página antes da etiqueta, inclusive o marcador `pagebreak` do EPUB 3, também juntava o conteúdo ao anterior. Agora o material é o primeiro `div` depois da tabela do cabeçalho, e o leitor segue a ordem do gerador: cabeçalho, material, favoritos, fonte e tradução. Os números de página antes de uma etiqueta não contam. O texto da pessoa continua sem mudar a estrutura, inclusive nesses arquivos.

## [3.49.4] - 2026-12-24

### Corrigido

- A recuperação do Caderno pelo EPUB fecha as perdas que a revisão do PR #155 achou. Antes, um parágrafo "Fonte: …" ou "Etiquetas: …" no texto de um conteúdo virava a fonte ou uma etiqueta e, sozinho, apagava o conteúdo. Um subtítulo igual a "Minhas palavras importantes" sumia do texto. Uma nota chamada "Fora do estudo" tirava o último conteúdo do estudo. E um título de Caderno igual a uma identificação trocava o Caderno refeito. Agora o leitor usa a posição de cada elemento no XHTML, sem depender das classes: um conteúdo começa onde a etiqueta abre o seu bloco com a tabela do cabeçalho logo depois, em qualquer arquivo; os campos do conteúdo só valem fora do material, e "Favoritos" e "Tradução" só no título que abre uma seção interna; a identificação e as marcas do sumário só são lidas antes do primeiro conteúdo. O EPUB que outro programa reorganizou também volta melhor, porque a 3.49.3 passou a perder conteúdos e notas nesses casos: dois conteúdos juntados num arquivo, um número de página antes da etiqueta, o título "Notas" trocado por um parágrafo e uma âncora vazia antes de uma nota. Os EPUBs antigos, os rótulos "Lição" e o EPUB convertido pelo Calibre voltam iguais.

## [3.49.3] - 2026-12-24

### Corrigido

- Ao refazer o JSON do Caderno pelo EPUB, o texto escrito pela pessoa não muda mais a estrutura do Caderno refeito. Antes, um parágrafo "NOTA 1" no texto de um conteúdo levava o conteúdo inteiro para as notas, e ele se perdia. Um parágrafo "NOTA 2" no meio de uma nota abria uma nota que não existia e cortava o fim da verdadeira. Uma lista "Criado por: …" numa nota trocava o criador do Caderno sem aviso. Uma linha "Período: …" numa nota apagava os dias do calendário. E várias linhas "ENTRY N" numa nota faziam o arquivo ser lido como se estivesse em inglês. Agora cada capítulo é reconhecido pela abertura que o app escreve: o conteúdo abre com a etiqueta, e as notas abrem com o título "Notas" e trazem, em cada nota, a etiqueta seguida do título. O idioma vem só dessas aberturas, e os campos da capa, do painel e do calendário vêm só da parte do livro antes do primeiro conteúdo. Os EPUBs antigos, os rótulos "Lição" e o EPUB convertido pelo Calibre voltam iguais. É a primeira das três correções da recuperação que a reabertura da Estabilização 14c pede antes da parte 2b do Prompt 3; as do PDF e do limite das notas vêm em PRs próprios.

### Alterado

- As instruções compartilhadas do Claude e do Codex ficaram 210 bytes menores por arquivo. A abertura mantém a precedência das fontes normativas e as regras de sincronização.

### Documentação

- Estabilização 14c, que encerra a rodada de Estabilização: o relatório da rodada reúne as entregas 00 a 14 com PR, versão e responsável, e separa o aceite técnico, provado nesta base (check, ponta a ponta com axe, EPUBCheck, achados e as 125 obrigações), das metas da Decisão 96. A redução das instruções (50,07%) e do contexto inicial foi atingida; a do contexto total não foi, e as aprovações reconhecidas nas sessões ficaram inconclusivas. As duas ficam pendentes, com o experimento de leitura por seção para o ciclo 05 depois do Prompt 3. Três proibições continuam garantidas pela revisão, com o motivo, e duas (HTML só pela tag `html`; nada guardado no navegador nem enviado) ganham verificação automática num PR próprio. O relatório diz que as metas não são aceite obrigatório por interpretação do dono, tomada depois de conhecidos os resultados; registra a taxa observada nas sessões e a autorização de Notion presumida numa delas; e diz quando um defeito reabre um item ou a rodada. As pendências ganham um marco da fila e entram também no prompt do ciclo 05. A fila segue para o Prompt 3, parte 2b. Detalhes em `prompts/planejamento/saidas/estabilizacao-14c-relatorio.md`.
- Estabilização 14b — resultados de 20 sessões do Codex e 20 do Claude, com o acesso ao gabarito e as mudanças de ambiente registrados, o resultado do PR #149, simulações de redução das instruções e do contexto, conferência das 125 obrigações e propostas para os cinco controles em revisão na 14c.
- Ciclo 05: o prompt registra o que o ciclo depois da parte 2b do Prompt 3 faz com a Decisão 100 e lista as 10 ideias da proposta de 24/12/2026 que ainda pedem decisão do dono do projeto.
- Decisão 100: plano de produto e ritmo da fila, com as respostas do dono do projeto. A imagem da palavra entra junto da fonética em Palavras, no formato `.shn`, sem os metadados da foto e com descrição, pista e resposta. Antes do lançamento 4.0.0 entram também digitar a resposta, importar uma lista em TSV, o Caderno de exemplo e a fila do dia básica, e o editor de Documentação fica só com o essencial. O Diagrama XML e o Mapa mental passam para depois do lançamento, e o núcleo de aprendizagem vem antes das extensões. O download continua o padrão; gravar por cima do arquivo aberto vira opção no Chrome e no Edge, só com uma cópia da versão anterior no disco e as outras garantias e testes listados na decisão. As opções erradas do quiz vêm em degraus. O registro inclui o piloto de duas ferramentas e de um agente de documentação, e a cobertura continua sem hook novo. A cópia anterior pede autorização própria e é conferida antes de substituir; a decisão não promete memória livre nem exclusão entre navegadores diferentes. A decisão diz onde vive cada dado, fixa as regras do estudo que mudam o sentido do progresso e deixa os detalhes para o plano de cada prompt. A fila e os prompts afetados mudam no ciclo 05 depois do Prompt 3.

## [3.49.2] - 2026-12-21

### Corrigido

- Ao refazer o JSON do Caderno pelo PDF ou pelo EPUB, a lista de perdas agora mostra tudo o que não volta. Quando o Caderno tem notas, ela passou a dizer que as notas também ganham identificadores novos. Ela também diz que a data e a hora internas de criação de cada conteúdo viram as do momento em que o JSON é refeito. Quando a data da próxima revisão ou a etapa de revisão de um conteúdo não podem ser lidas, a lista diz qual conteúdo voltou com a revisão para hoje ou para a primeira etapa; antes, isso acontecia sem aviso. Os textos novos estão nos 8 idiomas da interface. A ida e volta da tradução corrida e da tradução alinhada pelo EPUB ganhou teste. Encerra as duas divergências que a Estabilização 12b-2 registrou nas matrizes do `FORMATO-CADERNO` e do `FORMATO-PDF`.

### Documentação

- Estabilização 14b: o roteiro das sessões usa dois clones locais fora do projeto para evitar a falha de permissão em `.git/worktrees`. Cada cópia aponta para o GitHub para a conferência do PR no cenário C8.
- Estabilização 14b: a medida das leituras da 12a foi repetida no commit atual, pelo mesmo método (bytes e palavras), com as leituras que as regras de hoje exigem. As instruções compartilhadas caíram 49,2% em bytes (62,0% em palavras), um pouco abaixo da meta de 50%, porque a 13d e a 13e acrescentaram 167 bytes depois da 13b. O contexto inicial caiu 49,2% na mediana, acima da meta de 40%. O contexto total caiu só 0,1% em bytes (7,3% em palavras), contra a meta de 25%: as matrizes de preservação dos formatos e as regras levadas para o CONTRIBUTING compensaram a redução das instruções. Nenhum controle foi enfraquecido; a escolha entre aceitar ou mudar a leitura dos formatos fica para a 14c. A saída traz também o roteiro das sessões reais de Claude e Codex, com os dez prompts fixos e os comandos sem efeito externo; os resultados entram na 14c. Detalhes em `prompts/planejamento/saidas/estabilizacao-14b-comparacao.md`.
- Estabilização 14a: regressão integral na 3.49.1, sem mudar o app. O `npm run check`, o Playwright com axe nos três navegadores, no computador e no celular, e o EPUBCheck passam. Cada achado da auditoria (F01 a F13, A01 a A07, D01 a D07 e 12.1 a 12.5) ganhou prioridade, decisão, PR, versão, responsável técnico, testes, resultado e pendência. Cada uma das 125 obrigações do inventário da 12a foi conferida contra a evidência atual. Ficam para a 14c duas divergências das matrizes dos formatos (a lista de perdas sem o `id` e o `criadoEm` do pacote, os ids das notas e as datas ilegíveis; a ida e volta da tradução no EPUB sem teste) e cinco proibições que só a revisão garante. Evidências em `prompts/planejamento/saidas/estabilizacao-14a-regressao.md`.
- Estabilização 13f, que encerra a Estabilização 13: o índice histórico da 12d foi conferido contra a `main` (recontagem, SHA e referências) e a lista definitiva foi aprovada item a item pelo dono do projeto. Saíram de `prompts/feitos/` 29 prompts concluídos: o 0 a 13 da época do Notion, os 14 a 26 da numeração antiga e o 87. Cada original foi recuperado com `git show` antes da retirada, e os links da fila, do DECISOES e do planejamento 04 apontam agora para a versão fixada por SHA. O `npm run docs:check` passa antes e depois. Lista e evidências em `prompts/planejamento/saidas/estabilizacao-13f-lista-definitiva.md`.
- Estabilização 13e: a versão ganha três comandos (`scripts/version.js`), sem rede e sem commit, tag, push ou publicação. O `npm run version:check`, agora no `npm run check` e na CI, confere a versão no `package.json`, nas duas linhas do projeto no `package-lock.json`, no `APP.versao` e no `VERSION`, além da seção do CHANGELOG. Com a `origin/main`, também confere a branch: arquivo publicado alterado pede uma subida de um passo e "Não lançado" vazio; só documentação pede a mesma versão e a entrada em "Não lançado". O `npm run version:plan -- patch|minor|major` mostra as linhas que mudariam, e o `npm run version:apply` troca só os números e leva as entradas de "Não lançado" para a seção nova, preservando as edições locais. O tipo da subida é sempre escolhido por quem abre o PR. A consulta local foi avaliada com um protótipo descartável: acertou a fonte normativa em 6 de 8 consultas e chegou a trazer uma decisão revogada, com cerca de 27% menos bytes. A Decisão 99 registra que fica a navegação direta. Medidas em `prompts/planejamento/saidas/estabilizacao-13e-versao-e-consulta.md`; comandos no CONTRIBUTING, em "Nova versão".
- Estabilização 13d: o `npm run check` passa a conferir os documentos (`npm run docs:check`, `scripts/docs-check.js`), sem rede: links e âncoras, caminhos de código nos documentos do estado atual, órfãos e índices, IDs por fila (o mesmo número em filas diferentes não é conflito), dependências e ciclos indevidos entre prompts, instruções sincronizadas, release 32/33, contrato dos prompts e mapas do Cartographer fora do repositório. As exceções ficam em `scripts/docs-check/exceptions.json`, cada uma com o motivo. O `npm run docs:impact` lista os documentos que o PR precisa revisar e avisa, nas linhas novas, "lição", promessa de uso sem rede e os limites das vozes. O modelo do PR ganha a seção "Documentation impact", que a CI exige preenchida (workflow `docs-impact.yml`), e o job de verificação passa a rodar as instruções e os documentos. As páginas de funcionalidade citavam títulos e mensagens antigos com "lição": agora seguem o FORMATO-CADERNO e o texto real do app. Regras e exceções no CONTRIBUTING, em "Conferência dos documentos".
- Decisão 98: refinamento dos tipos Documentação, Diagrama XML e Mapa mental, pedido pelo dono do projeto. A Documentação passa a operar como o AFFiNE, com blocos e comandos "/", mapas mentais, código, Mermaid com visualização, linktree e slides com modo de apresentação. O Diagrama XML soma o Miro ao draw.io, com edição livre, modelos prontos, biblioteca de formas e slides. O Mapa mental vira uma tela de desenho como a do Diagrama, com as ferramentas do Freeplane, e o texto com mapas no meio passa para a Documentação (revê a Decisão 84b). Os Prompts 10, 13b e 13c, as questões 11 e 12, a fila e a rastreabilidade ganham um ajuste curto; os corpos são reescritos no ciclo 05 de cada prompt, que também fixa a divisão do Prompt 10.
- Estabilização 13c: modelo comum dos prompts (`prompts/MODELO.md`) e ligação de cada um dos 74 IDs à matriz da auditoria e ao seu marco do ciclo 05 (`prompts/planejamento/saidas/estabilizacao-13c-rastreabilidade.md`). Também foram conferidos identidade, ordem, critério da Decisão 94, partes, dependências e marcos. O ciclo 05 passa a apontar para o contrato e o modelo, e a seguir a Decisão 62: só documentação vai para "Não lançado", sem versão. A linha 3 do Prompt 3 volta a dizer "recuperada sem marcador", como na matriz.
- Estabilização 13b: as instruções compartilhadas (`CLAUDE.md` = `AGENTS.md`) passam de 24.225 para 11.829 bytes (−51%). Ficam a identidade, os princípios, as proibições e aprovações, os comandos, um roteiro de leitura com links e uma linha de gatilho por regra, que aponta para a fonte normativa. O encerramento com o comando e a conferência após o merge passam para o `prompts/CONTRATO.md`. O CONTRIBUTING ganha as duas regras que só estavam nas instruções: nenhum texto novo usa "lição", e a ARQUITETURA e o `FORMATO-*` mudam no mesmo PR. A preservação, regra por regra, está em `prompts/planejamento/saidas/estabilizacao-13b-reducao.md`. Os testes das instruções passam a conferir a sincronização manual, o pre-commit e os links e as âncoras do núcleo. O pre-commit sincroniza a cópia antes do `lint-staged`. Antes, o teste de igualdade rodava antes da cópia e barrava o commit.
- Conferência após o merge: quando a branch do PR estava em dia com a `main` no merge, o commit do merge tem o mesmo conteúdo que os checks do PR aprovaram, e a IA não espera o CI nem o CodeQL da `main`, só o deploy do Pages. Quando a `main` tinha avançado, continua acompanhando os workflows pendentes do commit do merge.

## [3.49.1] - 2026-12-20

### Corrigido

- O aviso da versão 3 na tela Revisar seguia a Decisão 51 e dizia que os Cadernos seriam convertidos. Agora segue a Decisão 97 e diz que, a partir da 4.0.0, os Cadernos, PDFs, EPUBs e Marcadores desta versão deixam de abrir no app e não serão convertidos. O PDF e o EPUB continuam legíveis em qualquer leitor. O aviso continua aparecendo quando um arquivo avulso do app está aberto e foi traduzido de novo nos 8 idiomas da interface. O README perde a nota que explicava a diferença.

### Documentação

- Estabilização 13a: o contrato comum dos prompts sai do `prompts/README.md` para o `prompts/CONTRATO.md` (com o padrão das etapas E), e as cópias fora das instruções viram apontadores. As divergências ficam classificadas em `prompts/planejamento/saidas/estabilizacao-13a-contrato-e-divergencias.md`. A Decisão 97 vale só para o SkillHNotes 1.0 em diante: os Cadernos da versão 3 não serão convertidos na 4.0.0, e nada da versão 3 abrirá. O `.shn` entra antes do Prompt 5. Caderno com imagens não sai em JSON, e o PDF e o EPUB passam a levar só o conteúdo, com a recriação do `.shn` a partir deles. "Lição" vira "conteúdo" na ARQUITETURA e nos FORMATO-CADERNO, PDF e EPUB, salvo os rótulos que a recuperação ainda lê. O modelo do PR ganha os itens que faltavam.
- Estabilização 12d, que encerra a Estabilização 12: o índice histórico dos 55 prompts concluídos (`prompts/planejamento/saidas/estabilizacao-12d-indice-historico.md`), com fila e época, SHA fixado e conferido com `git show`, PR e versão, referências ativas e históricas, os requisitos vigentes de cada um e onde vivem hoje, e uma tabela dos IDs repetidos entre filas e épocas. Os requisitos que só estavam nos prompts foram para as páginas: o que conta como dia de estudo, a "Última revisão" e a acessibilidade do calendário (Painel e calendário) e a troca conjunta do texto e do nome acessível ao mudar o idioma (Idiomas da interface). Cada página de `docs/funcionalidades/` ganha a linha "Origem", com os prompts concluídos por links fixados no commit. Nenhum arquivo sai: 29 concluídos ficam propostos para retirada na 13f, que depende da aprovação do dono item a item.
- Estabilização 12c: a fonte normativa de cada assunto, os caminhos de leitura por condição e a simulação estática dos dez cenários da 12a a partir do `CLAUDE.md` e do `AGENTS.md` (`prompts/planejamento/saidas/estabilizacao-12c-fontes-e-leituras.md`). Todas as regras ficam a até dois passos de cada agente. O CONTRIBUTING passa a seguir as regras vigentes: commits `type: description` em inglês, branch com prefixo do tipo, CHANGELOG pela Decisão 62 e link do modelo do PR. Também corrige o caminho dos tokens no FORMATO-CADERNO e dá contexto ao número antigo do Prompt 87 no PLANO-APRENDIZAGEM. Nenhum link Markdown quebrado nos 252 arquivos.
- Estabilização 12b (parte 2): uma matriz de preservação no fim de cada `docs/FORMATO-*.md`. A do pacote v3 (em FORMATO-PDF) vale para o PDF, o EPUB, o conteúdo do Caderno e o Marcador. Para cada campo, registra o nome serializado e o do código, a obrigatoriedade, o padrão, os limites, o que aparece no PDF e no EPUB, o que volta ao refazer o JSON pelas páginas, a perda e os testes. A do EPUB diz onde cada parte fica no ZIP, a do Caderno cobre o Caderno, os conteúdos e as notas, e a do Marcador marca o que não se aplica. As perdas que o app não lista (o id e a data de criação do pacote, os ids das notas, a data e a etapa de revisão ilegíveis) e as idas e voltas do EPUB sem teste (as traduções do Texto) ficaram registradas para as Estabilizações 13 e 14, sem mudar o app.
- Estabilização 12b (parte 1): o índice `docs/FUNCIONALIDADES.md` e 40 páginas em `docs/funcionalidades/`, uma por funcionalidade, nos grupos Cadernos, Conteúdos, Estudo e revisão, Arquivos, Áudio, Interface e Instalação e privacidade. Cada página tem a ficha (estado, acesso, módulos, testes, formatos e decisões) e os tópicos que se aplicam. O índice liga cada rota e cada teste de ponta a ponta às páginas, tem um glossário e prepara a migração dos Prompts 34 e 35. Os nomes dos arquivos já estão em inglês. Links no README, na ARQUITETURA, no CONTRIBUTING e nas instruções.
- Estabilização 12a: a linha de base das leituras exigidas dos agentes, com o commit de referência, dez cenários fixados e a medida em bytes e palavras. Também o inventário das 125 obrigações das instruções, dos contratos, das decisões e dos prompts, com gatilho, destino proposto e evidência, conferido nos dois sentidos. As sessões reais com o Claude e o Codex ficaram pendentes.

## [3.49.0] - 2026-12-20

### Adicionado

- Uma linha de estado do salvamento no editor de conteúdo, no card "Cadernos abertos" e no Gerenciar Caderno. Ela diz, com ícone e texto, se não há alterações, se há alterações ainda não guardadas, se o arquivo está sendo preparado, qual arquivo foi gerado ou se as mudanças estão só no Caderno aberto desta visita. O leitor de tela anuncia cada troca sem mudar o foco. Nada disso fica guardado: ao abrir de novo, a linha começa sem alterações.

### Alterado

- O app não afirma mais que o arquivo foi salvo ou baixado. Depois de cada download, o aviso diz "Arquivo gerado: … Confira se o download terminou.", porque o navegador só recebeu o pedido de download.
- Baixar só o PDF ou o EPUB de um Caderno com mudanças avisa que as mudanças ficam guardadas só no JSON ("Salvar meu Caderno").
- Depois de baixar o JSON, o selo "Editado no app, ainda não baixado" passa a "Editado nesta visita", sem contradizer o download.
- Uma alteração feita durante o download do Caderno, no card ou no Gerenciar, mostra uma vez o aviso de que as novas alterações não entram neste arquivo, como já fazia o editor. Antes, o arquivo saía em silêncio. A pendência continua até o próximo download do JSON.

## [3.48.0] - 2026-12-20

### Alterado

- Os idiomas da interface carregam sob demanda. O app abre em português sem baixar nenhum catálogo e importa o de cada idioma só na primeira vez que ele é escolhido, reutilizando-o até o fim da visita. Na abertura, o JavaScript importado caiu de 170 módulos e 2,09 MB para 168 módulos e 1,31 MB, e a memória usada pelo JavaScript caiu cerca de 1 MB (medido no Chromium, sem compressão). A primeira troca para um idioma busca o catálogo dele uma vez (cerca de 10 ms a mais na medição local). Todos os catálogos continuam no cache de instalação do app.
- Ao trocar de idioma várias vezes seguidas, vale o último escolhido, mesmo que um catálogo pedido antes chegue depois.
- O PDF e o EPUB, avulsos ou do Caderno, preparam o idioma do arquivo antes de gerar, mesmo quando ele não é o da tela. "Refazer o JSON a partir dos conteúdos" prepara os rótulos dos oito idiomas antes de ler o arquivo.
- Se o catálogo de um idioma não carregar, a interface continua no idioma anterior, um aviso explica o que aconteceu, e escolher o idioma de novo tenta outra vez.

## [3.47.0] - 2026-12-20

### Adicionado

- Duas cópias diferentes do mesmo Caderno na mesma versão já não dependem da ordem de abertura. O card "Cadernos abertos" mostra as duas cópias, A (a já aberta) e B, e oferece "Comparar e escolher", "Continuar só com A" ou "Continuar só com B". Revisar, editar e baixar esperam a escolha, e as mudanças pendentes de A pedem confirmação antes de sair.
- O diálogo "Comparar as cópias" compara por conteúdo e por campo: título, texto, tipo e datas, etiquetas, campos, tradução e revisão, além dos campos do Caderno e das notas. Cada diferença começa com a base (a versão mais nova; no empate, A), e o que só existe numa cópia começa incluído. "Manter as duas" dá um id novo à cópia de B e refaz os links das notas. A revisão e a tradução acompanham o texto quando os itens são diferentes. O resumo mostra os dias de estudo juntados, a versão nova e os links que vão quebrar antes de aplicar.
- Entre versões diferentes, o aviso de versões oferece "Comparar com" o arquivo da outra versão. O resultado fica em memória até o download, e a versão nova sai uma vez, com a maior versão mais 1.
- Gerenciar Caderno e Incrementar recusam duas cópias diferentes da mesma versão e orientam a comparar em "Cadernos abertos".

## [3.46.9] - 2026-12-19

### Corrigido

- Ao refazer o JSON de um Caderno EPUB, o app extrai apenas a estrutura, os capítulos da ordem de leitura e a capa indicada. Avisa sobre capítulos ausentes, capas descartadas, excesso de tamanho e arquivos corrompidos. Se a pessoa sair da tela, o resultado pendente é descartado.

### Alterado

- A Decisão 96 integra o planejamento do desenvolvimento com Claude e Codex às Estabilizações 12–14, com revisão dos 74 prompts nos marcos existentes.

## [3.46.8] - 2026-12-19

### Alterado

- As mensagens de commit, os títulos e as descrições dos PRs passam a ser escritos em inglês. O modelo de PR inclui uma seção para as evidências locais.
- PDF, EPUB, Caderno e Marcador compartilham os contratos de estudo. A leitura de arquivos e a recuperação de Cadernos foram reorganizadas sem mudar formatos, identificadores ou regras de revisão.

## [3.46.7] - 2026-12-18

### Corrigido

- Ao escolher “Estudar sem áudio” e testar a voz de novo logo em seguida, o app respeita a recusa durante a visita sem repetir a pergunta.

## [3.46.6] - 2026-12-18

### Corrigido

- Ao sair de Gerenciar ou trocar de sessão, um download que termina depois já não apaga a pendência do Caderno nem exibe avisos na nova tela. A regra vale para PDF e EPUB.

## [3.46.5] - 2026-12-18

### Corrigido

- Antes de usar uma voz online ou de origem incerta, o app pede autorização e explica que o fornecedor pode receber o texto falado. Você pode escolher uma voz local disponível, estudar sem áudio ou cancelar. A escolha vale só para a visita.

## [3.46.4] - 2026-12-18

### Corrigido

- O botão de tema mantém a dica e o nome acessível no idioma da interface. A aba distingue criar, reabrir e editar conteúdo.
- PDF e EPUB de Idiomas orientam a escolher **Ler**, o formato e o arquivo. A ajuda explica o caminho para estudar e o de reabrir um conteúdo salvo.

### Documentação

- A conferência após o merge usa o resumo dos checks do PR e do commit na `main`. As validações locais antes do PR continuam obrigatórias.

## [3.46.3] - 2026-12-18

### Correções

- O Gerenciar Caderno descarta PDFs que terminam de abrir depois de fechar ou substituir a prévia (F08).
- Cancelar a saída após usar Voltar e Avançar preserva a próxima navegação (F09).
- Concluir uma exportação de uma sessão anterior preserva o material, o título e o aviso de alterações pendentes da sessão atual (F13).

## [3.46.2] - 2026-12-18

### Correções

- **Adicionar ao caderno** mantém o destino por ID e preserva a posição e o rascunho ao reabrir arquivos. Se o destino ou a posição desaparecer, o diálogo pede nova escolha (Estabilização 02, F04 e F05).

## [3.46.1] - 2026-12-18

### Correções

- O editor prepara um avulso por vez, preserva a identidade do conteúdo e avisa quando uma edição fica fora do download. Ao sair, pede confirmação para descartar alterações pendentes, inclusive etiquetas digitadas ou adicionadas ao Caderno.

### Documentação

- Registramos as Decisões 86–95 e a [rodada de estabilização](prompts/estabilizacao/README.md) antes da Nota do Prompt 3. A fila mantém a numeração e recebe critérios individuais, comparação de Cadernos por campo e evolução por linhas após o Editor Markdown.
- Documentamos a arquitetura de destino, o carregamento por idioma, os marcos do Cartographer e o plano de documentação por funcionalidade. Corrigimos a sequência do Bloco B, a exceção de lançamento, os termos do Caderno e a orientação sobre vozes online.

## [3.46.0] - 2026-12-18

### Alterado

- "Lição" passa a **"Conteúdo"** no Caderno (Prompt 3, parte 2a; Decisões 80 e 81c), na interface, no PDF e no EPUB, nos 8 idiomas: "Entry" em inglês, "Contenido", "Contenu", "Contenuto", "コンテンツ", "内容" e "Запись" em russo. Botões, avisos, a revisão ("Revisando o Conteúdo 2 do Caderno"), o calendário, o painel, o Gerenciar Caderno e as palavras repetidas ("Palavra já estudada no Conteúdo 1") mudam juntos.
- No livro, cada conteúdo começa pela etiqueta "CONTEÚDO N", o título na linha "Título: …" e, logo abaixo, a linha "Tipo: Diário". O sumário diz "Conteúdo N · Tipo · título", e os links das notas, "(Conteúdo 3 · Yesterday)".
- O campo do corpo no editor geral se chama **"Texto"**, e "Texto do conteúdo" no diálogo de Idiomas.

### Compatibilidade

- Os PDFs e EPUBs gerados antes, com "LIÇÃO N · TIPO", continuam sendo refeitos em JSON até o Prompt 33: a recuperação lê os rótulos antigos e os novos, nos 8 idiomas, com arquivos de referência em `tests/fixtures/recovery/label-*`. O JSON embutido e o marcador dos arquivos não mudam. Nas notas, um link com o título antigo ("Lição 2 · …") que ainda aponta para o mesmo conteúdo fica como está.

### Documentação

- Questão `prompts/decisoes/13-formato-shn.md`: o formato próprio `.shn` (ZIP com manifesto, `caderno.json`, `imagens/` e a soma SHA-256 de cada arquivo) como o arquivo chave do programa, com as imagens e o progresso (respostas do dono em 18/12/2026); o resto vai para o ciclo 05 depois do Prompt 3.

## [3.45.0] - 2026-12-18

### Adicionado

- Editar um conteúdo do Caderno no editor geral (Prompt 3, parte 1c; Decisões 83a e 85). Fora de Idiomas, o "✏️ Editar" de cada lição e o "Editar Caderno" → "Editar um conteúdo" abrem o editor geral, com o título, o tipo, os campos, as etiquetas e o texto inteiro editáveis, e **Salvar no Caderno** volta ao card, com a lista aberta e o foco no conteúdo editado. Texto mudado: versão nova e dia de estudo, como antes. Só título, tipo, campos ou etiquetas: versão nova, sem dia de estudo. A data e a etapa da revisão não mudam. Palavras, Frases e Texto continuam no diálogo "Editar lição".
- A tradução acompanha o texto: num conteúdo com tradução alinhada, o editor mostra cada trecho com a tradução dele. O trecho que não mudou, mesmo em outro lugar, fica com a tradução e a marcação "Revisar"; o trecho novo ou alterado pede a tradução. Se faltar alguma ao salvar, o app oferece completar ou salvar sem a tradução alinhada.
- "Nova lição" no card pergunta o tipo antes, entre os que o Caderno aceita: os tipos do editor abrem o editor geral com este Caderno já escolhido em "Adicionar ao caderno"; Palavras, Frases e Texto abrem o diálogo de sempre, que passa a oferecer só esses três. Num Caderno de Idiomas, o diálogo abre direto.
- As etiquetas no editor geral quando ele vem de um Caderno (editar ou "Nova lição"), com as sugestões do Caderno. O conteúdo avulso ainda não as guarda (Prompt 7).
- Ao editar, o seletor de tipo oferece também o Texto de Idiomas, como o "Editar lição" fazia.

### Alterado

- Os ícones dos cartões de "Criar conteúdo" passam de 44 para 32 px (Decisão 84d), abrindo espaço para os cartões Diagrama XML e Mapa mental (Prompts 13b e 13c). Demo aprovada em `prompts/planejamento/saidas/telas/tela-inicial-icones-demo.png`.

### Documentação

- Decisão 85 (as respostas do quadro da parte 1c) e a demo `prompts/planejamento/saidas/telas/editor-edicao-demo.png`.
- Referência dos Diagramas (Decisão 85g, pedido do dono em 18/12/2026): as funções do editor do Prompt 13b devem parecer com as do draw.io e com as do Visual Paradigm (só referência de funções, sem copiar código nem visual), com o ajuste no topo do prompt e na questão 11. O 13b começa por um estudo com a skill REA ("Reverse Engineer Anything"), em sala limpa e depois de conferir a licença do Visual Paradigm, para unir as funções dele às do draw.io. O Mapa mental (Prompt 13c, Decisão 85h) segue o Miro nas funções acessíveis, também com estudo REA, e ganha a visualização com zoom fácil e slides das partes do mapa. Modo de visualização de cada conteúdo, do Caderno ou avulso, escolhido pelo tipo (Decisão 85i; questão `prompts/decisoes/12-modo-de-visualizacao.md`, com o resto no ciclo 05).

## [3.44.0] - 2026-12-18

### Adicionado

- Conteúdo avulso (Prompt 3, parte 1b; Decisões 81a e 83f a 83h): no editor geral, **Salvar avulso** baixa o conteúdo em JSON (o próprio pacote), PDF ou EPUB (`conteudo_<título>_<data>_<hora>`), e **Abrir conteúdo salvo**, em "Continuar", o reabre no editor com tudo preenchido. O pacote v3 ganha dois campos opcionais, `tipoConteudo` e `campos`, sem subir a versão; um campo inválido é descartado e o arquivo abre. Os avulsos de Idiomas de antes abrem iguais.
- Conteúdo de Idiomas reaberto no editor: as palavras, as frases ou o texto ficam só para leitura, o título pode mudar, e **Estudar agora** abre a tela de estudo. "Adicionar ao caderno" leva o material inteiro, com as traduções e o progresso.
- No PDF e no EPUB do conteúdo avulso, o cabeçalho mostra o tipo ("DIÁRIO"), os campos vêm antes do texto, o checklist da revisão sai e a dica passa a "Abrir conteúdo salvo".

### Alterado

- O progresso salvo se chama **Marcador** na interface, nos 8 idiomas (Decisões 77 e 83k): "🔖 Salvar marcador", "🔖 Abrir marcador", os avisos e as mensagens de erro, com a ajuda "O Marcador é o arquivo .json do seu progresso". O arquivo baixado passa a `marcador_<título>_<data>_<hora>.json`; o formato não muda, e um progresso salvo antes abre igual.
- O aviso da cópia quebrada diz "a cópia do JSON do seu Caderno" (Decisão 83l), e o aviso da 4.0.0 fala dos "Marcadores avulsos".
- "Sair sem salvar?" do editor sugere salvar avulso ou adicionar a um Caderno.

### Desenvolvimento

- `npm run test:patch` (`scripts/patch-coverage.js`), no fim do `npm run check`: lista as linhas novas de `js/` sem teste, a mesma conta do codecov/patch (meta de 100%), para a falha aparecer antes do PR. Regra no `CLAUDE.md` e no `CONTRIBUTING.md`.

### Documentação

- Tipos novos planejados (Decisão 84, pedido do dono em 18/12/2026): **Diagrama XML** (Prompt 13b; editor no estilo do draw.io, simples e acessível, sobre o maxGraph, com o XML que o draw.io abre) e **Mapa mental** (Prompt 13c; documento com texto em Markdown e mapas mentais no meio, no fluxo do AFFiNE, editados pelo teclado como no Freeplane). Cada um tem Caderno próprio ("Diagramas" e "Mapas mentais"), é aceito no Caderno de Documentação e ganha um cartão na tela inicial. A parte 1c do Prompt 3 reduz os ícones dos cartões de 44 para 32 px, com demo antes. Questão 11 de `prompts/decisoes/`.

## [3.43.0] - 2026-12-18

### Adicionado

- Tela inicial no fluxo por conteúdo (Prompt 3, parte 1a; Decisões 80, 81 e 83): a seção "Criar conteúdo" tem um cartão por tipo (Idiomas, Documentação, Ler, Diário, Música, Conteúdo livre e "Mais tipos", gerado do catálogo), e a seção "Continuar" reúne o progresso salvo e o lugar do calendário. O cartão Ler abre a lista dos formatos PDF, EPUB, SRT e TXT.
- Editor geral (`#/conteudo/<tipo>`): tipo, idioma, título, os campos do tipo e o texto, com a prévia em forma de livro (abas Editar e Ver no celular) e o aviso "Sair sem salvar?". "Adicionar ao caderno" acrescenta o conteúdo a um Caderno aberto, na posição escolhida, a outro arquivo ou a um Caderno novo; um tipo de outro tema oferece Tornar Misto.
- Tipos novos: Documentação e Diário (de Caderno e de lição) e Conteúdo livre (só no Caderno Misto). O Diário tem o campo Data (`AAAA-MM-DD`, campo opcional do Caderno v1), validado na criação e lido na recuperação pelas páginas.
- "Editar Caderno" ganha "Editar um conteúdo": escolher a lição e editá-la (Decisão 83a).

### Removido

- Os painéis "Lições e progresso" e os atalhos por tipo da tela inicial, substituídos pelos cartões de conteúdo e pela seção "Continuar" (Decisão 83n). Nenhum caminho se perde: criar lição continua no "Incrementar ao Caderno" e no editor geral, e editar, no "Editar Caderno".

### Documentação

- Decisão 83 (as respostas do quadro do Prompt 3 e a regra de edição: todo tipo no editor geral, menos Idiomas, que tem o editor próprio).
- Prompt 10 (editor Markdown completo): os comandos com "/" como no Notion passam a ter regras próprias (quando abrem, filtro, teclado, leitor de tela, digitação composta e celular), além do Desfazer preservado, da continuação de listas e dos testes de cada caso. O Prompt 3 (1/2) leva essa revisão no PR dele.
- Prompt 13a (novo, pedido do dono): tipos de conteúdo criados pela pessoa, com o nome e os campos escolhidos por ela (por exemplo, Notícia com Título, Data e Local de onde fala), sobre o modelo de campo do Prompt 12. A questão 10 de `prompts/decisoes/` guarda as respostas e os pontos abertos.

## [3.42.4] - 2026-12-17

### Corrigido

- Quiz: a resposta certa sempre aparece entre as opções. Com cinco ou mais significados, ela podia ficar de fora, e a sessão travava se a pessoa errasse. Agora entram a correta e até três distratores sorteados, embaralhados (Prompt 2a).
- Estudo: o atalho Espaço interrompe o áudio da escuta ativa, como o botão Pausar, e o Enter destrava o áudio antes de tocar, como o botão Ouvir (no Safari e no celular, o primeiro Enter podia não tocar).
- Estudo: quando nenhuma palavra escolhida tem significado para o quiz, a recusa não marca mais a sessão com alterações pendentes nem apaga as marcações da escuta retomada.

### Documentação

- Ciclo 05 do Prompt 2: entrada no "Diário de aprendizado" do `PLANO-EVOLUCAO.md`; o Prompt 2a (`prompts/feitos/02a-correcoes-do-estudo.md`) corrige, antes do Prompt 3, os quatro bugs antigos do estudo achados na revisão do Prompt 2; o Prompt 3 passa a citar as pastas do Prompt 2 e a proposta de rota e módulo do editor geral. A regra de encerramento do `CLAUDE.md` e do `AGENTS.md` passa a dizer que, quando a sessão abre um PR, o comando do próximo prompt só vem depois do merge conferido.

## [3.42.3] - 2026-12-17

### Alterado

- O Gerenciar Caderno, a tela Revisar, o card "Cadernos abertos" e as ações do Caderno foram divididos por responsabilidade (Decisão 68, Prompt 2, parte 2/2): o envio, a área de trabalho, a prévia e as ações do Gerenciar ficam em `js/screens/manage/`; a lista, as áreas de arquivos e as ações da tela Revisar, em `js/screens/review/`, com os arquivos abertos num módulo de estado próprio; o desenho do card e as ações dos Cadernos abertos, em `js/ui/openNotebooks/`; e o "Incrementar ao Caderno", a lista de lições e a versão nova, em `js/ui/notebookActions/`. As descrições do "Editar Caderno" e dos níveis passam para `js/study/manage-session.js`, com testes próprios. Nada muda na tela, nos arquivos gerados nem nos fluxos; o app instalado guarda os arquivos novos no cache.

### Documentação

- `docs/ARQUITETURA.md`, seção "Telas": as pastas da parte 2/2, o estado da visita fora das classes (`review/state.js` e o objeto `visit` de `openNotebooks.js`) e as partes de `js/ui/`.

## [3.42.2] - 2026-12-17

### Alterado

- As telas de estudo e de Texto foram divididas por responsabilidade (Decisão 68, Prompt 2, parte 1/2): cada passo do estudo (Material, Configurar, Estudar com escuta, quiz e ditado, Resultado e exportação) e cada parte do Texto (editor, leitor, leitura, vocabulário, lacunas e exportação) ficam num módulo próprio em `js/screens/study/` e `js/screens/text/`. As opções do quiz, a comparação do ditado e o pacote exportado passam para `js/study/`, com testes próprios. Nada muda na tela, nos arquivos gerados nem nos atalhos; o app instalado guarda os arquivos novos no cache.

### Documentação

- `docs/ARQUITETURA.md` ganha a seção "Telas": o padrão dos módulos por área, o que vai em cada um, a regra "lógica nova de uma tela vai para o módulo da área dela" e o lugar do editor geral do Prompt 3.
- O ciclo do Prompt 1 registra a validação do CSS em pastas por camada (2430 testes, 62 de 64 capturas iguais pixel a pixel) e prepara o Prompt 2 com as linhas medidas em 17/12, os módulos da tela inicial e a divisão em partes se o plano passar de um PR revisável.

## [3.42.1] - 2026-12-17

### Alterado

- O CSS foi dividido em pastas por camada (Decisões 67 e 82): `settings` (tokens de tema), `base`, `layout`, `utilities`, `components` (um arquivo por componente) e `screens` (um arquivo por área de tela), no lugar de `base.css`, `components.css` e `screens.css`. Nenhuma regra, seletor ou valor mudou, e a ordem da cascata é a mesma: a tela fica igual, no claro e no escuro, no computador e no celular. O app instalado guarda os arquivos novos no cache.

### Documentação

- `docs/ARQUITETURA.md` ganha a seção "Estilos": o que vai em cada pasta e a regra "estilo novo vai para o arquivo da área dele".

- O ciclo da E13 registra a validação da tela inicial e prepara a E06 para dividir o CSS por área, preservando a cascata e os testes do calendário.
- Decisão 80: o fluxo por conteúdo ("Lição" vira "Conteúdo", com Nota em cada um), a nova parte de baixo da tela inicial ("Criar conteúdo" por tipo e "Continuar"), "Salvar avulso" e "Adicionar ao caderno" no editor, os requisitos dos editores e a reorganização da fila (decisões em `prompts/decisoes/` primeiro, depois numeração direta). Demo em `prompts/planejamento/saidas/fluxo-por-conteudo-demo.png`.
- Decisão 80, etapa 2: as nove questões que o dono do projeto decide antes da reescrita da fila, em `prompts/decisoes/` (formato do conteúdo avulso, cartões de tipos incompletos, posição da etapa na fila com telas antes ou depois, "Lição" → "Conteúdo" nos arquivos, Nota de cada conteúdo, E04, tipos Documentação e Diário, Prompt 76 e Prompts 34 a 36), e a análise de cada prompt pendente em `prompts/planejamento/saidas/80-analise-da-fila.md`. Sem renumeração.
- Respostas do dono às nove questões da Decisão 80: pacote v3 com campos opcionais para o avulso; todos os cartões desde já; estrutura das telas primeiro; "CONTEÚDO N" nos arquivos, com a recuperação lendo os dois rótulos até o Prompt 47; a Nota como campo único, em Markdown, ao final de cada conteúdo; o tipo "Conteúdo livre" no lugar da E04; campos e etiquetas de funcionalidade por tipo (Fonética, Shadowing, Tradução embaixo ou ao final, revendo as Decisões 41 e 42) e "Editar caderno" em dois níveis; o Prompt 76 reduzido; ajuste curto nos Prompts 34 a 36.
- Decisão 81: as respostas às questões da Decisão 80 viram regra (com a revisão das Decisões 41 e 42 sobre a posição da tradução e a exceção dos rótulos da recuperação no `CLAUDE.md`). O Bloco B é reescrito sob o layout da Decisão 80: a etapa base (E21, em duas partes, com a antiga E20), a E17 ampliada com as etiquetas por conteúdo e o "Editar caderno" em dois níveis, e a E04 como "Conteúdo livre", no fim do bloco. Os Blocos C a G ganham um ajuste curto no topo dos prompts afetados. Os Prompts 32, 33, 87 e a E20 são encerrados.
- Fila renumerada em sequência direta (Decisão 81m): os prompts a executar passam para `prompts/abertos/`, com o número da posição na fila (Prompts 1 a 73), e a tabela "número antigo → número novo" fica no `prompts/README.md`. Para executar: `Execute o prompt prompts/abertos/NN-nome.md`; o prompt concluído vai de `abertos/` para `feitos/`.

## [3.42.0] - 2026-12-16

### Adicionado

- Editar Caderno, Criar lição e Editar lição permitem escolher entre os Cadernos da visita ou abrir outro arquivo. Os atalhos por tipo oferecem acrescentar uma lição ou criar outro Caderno.
- Gerenciar páginas e lições recebe diretamente o Caderno escolhido em Editar Caderno, preservando as alterações pendentes.

### Corrigido

- Reabrir o mesmo Caderno preserva edições pendentes. Um download anterior não retira o aviso de uma edição posterior. A proteção ao fechar a página continua fora da tela Revisar.
- No celular, a prévia PDF do Gerenciar pode terminar de carregar sem deslocar o botão “Salvar meu Caderno” durante o toque.
- Sair do Gerenciar enquanto a página do PDF ainda está sendo desenhada não exibe falha da prévia descartada.
- O foco volta à ação da tela inicial ao cancelar a escolha no WebKit.

### Documentação

- Decisão 79 com o quadro de decisões, a nova ordem das etapas e os contratos futuros. Skills Reshoot incluídas para demonstração, atualização e revisão.

- Novo roteiro de auditoria em quatro fases retomáveis, com modelo de relatório. Claude e Codex passam a indicar o próximo prompt e o comando de continuação ao encerrar cada etapa.

- Claude e Codex compartilham as mesmas instruções em `CLAUDE.md` e `AGENTS.md`, com sincronização no pre-commit e verificação no `npm run check`.

- Decisão 78 (qualidade dos prompts): o `prompts/README.md` ganha o "Padrão das etapas E" (o que é igual em toda etapa fica num lugar só), a leitura do `DECISOES.md` em duas fases (índice e decisões citadas) e a regra de incorporar os blocos "Ajuste" ao corpo do prompt antes de executar. As E14 a E20 passam a seguir o padrão e escrevem só o que é delas; a E18 e a E19 ficam divididas em duas partes; a E19 passa a pedir o EPUBCheck; as E18, E19 e E20 ganham "Critérios de aceitação". O ciclo 05 escreve os prompts novos no mesmo padrão.

## [3.41.0] - 2026-12-12

### Adicionado

- Tela inicial organizada pelo Caderno (E13 1/2, Decisão 74), como na demo aprovada: a abertura "O que você quer fazer hoje?", três cartões (Criar Caderno, Abrir Caderno e Editar Caderno), o painel "Lições e progresso" (Criar lição, Editar lição, Gerenciar Caderno em PDF e em EPUB e Abrir progresso salvo), o painel "Abrir arquivo" com PDF, EPUB, SRT e TXT visíveis (o SRT aceita também VTT, e o TXT, MD) e os atalhos rápidos por tipo de Caderno, gerados do catálogo: Idiomas, Música, Culinária e Anotações visíveis, e os outros tipos em "+ mais tipos…". Cada atalho abre o "Criar Caderno" com o tipo já escolhido (Música já com a lição Letra).
- "Abrir Caderno" reconhece o formato pelo arquivo (JSON, PDF ou EPUB) e leva ao card "Cadernos abertos", no lugar de "Revisar Caderno (PDF)" e "Revisar Caderno (EPUB)".
- Subpágina "Idiomas" (`#/idiomas`) com os três modos de estudo (Textos, Frases e Palavras), "Criar Caderno de Idiomas" e "Abrir progresso salvo (JSON)". As telas dos três modos ganham o link "← Idiomas".
- Página "Apoie o projeto" (`#/apoie`), com os mesmos QR codes, links e a cópia do endereço de Bitcoin.
- Lugar da faixa "Manual do app" no topo da tela inicial, com "Ver na tela", PDF e EPUB: ela só aparece quando o guia do idioma da interface existir (Prompt 52).
- Textos novos nos 8 idiomas e teste de ponta a ponta da tela inicial (com o axe, no computador, no celular e em 320 px).

### Alterado

- Os modos Textos, Frases e Palavras saíram da tela inicial para a subpágina Idiomas, sem mudar o que fazem; os endereços `#/texto`, `#/frases` e `#/palavras` continuam valendo.
- O bloco "Apoie o projeto" saiu do fim de todas as telas: no lugar, uma linha no rodapé, visível também no celular, leva à página própria.
- "Editar Caderno", "Criar lição" e "Editar lição" levam, por enquanto, ao card "Cadernos abertos", onde os botões já existem; a escolha do Caderno na tela inicial chega na E13 (2/2).
- Os endereços antigos (`#/revisar?area=…`, `#/gerenciar-pdf` e `#/gerenciar-epub`) continuam abrindo as mesmas telas.

### Documentação

- Decisão 74 (g) com as escolhas da E13 e a divisão em duas partes; o prompt da E13 ganha a nota da 2/2.
- Decisão 76 e prompts E18 (ler um livro no app, capítulo a capítulo, com narração, shadowing e velocidade ligáveis, destaques com anotação e a lição nova "Leitura", com a etiqueta "Destaque") e E19 (quadrinhos e mangás em CBZ, com menu de páginas, a ordem do mangá e destaques de imagem levados ao Caderno com a etiqueta "Destaque"; o CBR só com a biblioteca aprovada). Decisão 77 e prompt E20: a interface passa a chamar o progresso salvo de "Marcador", sem mudar o arquivo. Os três entram na fila depois da E17 e antes da E04.
- README, `docs/ARQUITETURA.md` (rotas novas, módulo da tela inicial e página Apoie) e o "Ajuste" no Prompt 43.
- Ciclo 05 da E12: entrada no "Diário de aprendizado" do `PLANO-EVOLUCAO.md` (validação com números, aprendizado e pendências) e a tabela "Arquitetura-alvo" com os módulos do "Editar Caderno" e os tamanhos atuais das telas. A ordem da fila não muda: a E13 vem em seguida, conferida com o código, e passa a citar o "Editar Caderno" no Gerenciar, o tamanho do `ManageNotebookScreen.js` e a repetição do ponta a ponta no WebKit um arquivo por vez.

## [3.40.0] - 2026-12-12

### Adicionado

- "Editar Caderno" (E12, Decisão 73), no card de cada Caderno aberto e no Gerenciar (PDF e EPUB), no lugar do "Renomear": título, criador e tipo do Caderno. Trocar o tipo não conta como dia de estudo, e a versão nova sai uma vez por download. Trocar para um tipo que não aceita lições do Caderno é permitido: as lições ficam, com a marca " · Misto", e o diálogo avisa quantas são.
- Qualquer tipo de lição em qualquer Caderno: quando o tipo do Caderno não aceita o da lição, o app avisa que o tipo é restrito e oferece "Tornar Misto". O aviso aparece em "Nova lição", "Criar Caderno" (na tela inicial e a partir de um material), "Incrementar ao Caderno" e "Editar lição". Sem a escolha, nada muda. O seletor do tipo da lição mostra os tipos aceitos primeiro e os outros num grupo à parte, "Outros tipos (tornam o Caderno Misto)".
- "Desfazer" no "Editar Caderno", durante a visita: o Caderno que virou Misto volta ao tipo anterior, mantém as lições de outros tipos (com a marca " · Misto") e volta a pedir o aviso para uma lição nova fora da regra. O formato do Caderno não muda.
- Textos novos nos 8 idiomas e teste de ponta a ponta do fluxo (Música, Receita, "Tornar Misto", "Desfazer", baixar e reabrir).

### Alterado

- O diálogo "Renomear Caderno" deu lugar ao "Editar Caderno"; renomear continua igual (depois de trocar o título, o download sai como `caderno_<título>`).

### Documentação

- Decisão 75 e prompt E17 (modo de revisão por lição e limite de lições do Caderno, pedidos do dono do projeto durante a E12), na fila depois da E16 e antes da E04.
- Decisão 74 e prompts E13 (tela inicial organizada pelos Cadernos: o manual do app no topo, com "Ver na tela", PDF e EPUB visíveis; Criar, Abrir e Editar Caderno; painéis "Lições" e "Abrir arquivo"; atalhos por tipo; os modos de idiomas numa subpágina "Idiomas"), E14 (calendário de revisões), E15 (visualizador de arquivos: ver o PDF, o EPUB, a legenda ou o texto, escolher o trecho e usar no estudo ou numa lição de qualquer tipo; substitui os Prompts 32 e 33) e E16 (subtelas da tela inicial, a partir de demos aprovadas), na fila logo depois da E12 e antes da E04. As demos ficam em `prompts/planejamento/saidas/`. O Prompt 43 fica com o visual, os Prompts 51 e 52 ganham a nota do manual no topo, o 81 reaproveita o calendário, e a E04 passa a depender da E16.
- Ciclo 05 da E11: entrada no "Diário de aprendizado" do `PLANO-EVOLUCAO.md` (validação com números, aprendizado e pendências) e a tabela "Arquitetura-alvo" com os módulos da lição escrita no app e a regra do que cada tipo aceita. A ordem da fila não muda: a E12 vem em seguida, conferida com o código, e passa a pedir o diálogo do "Editar Caderno" num arquivo próprio (regra 68d) e o teste de ponta a ponta repetido no WebKit antes do PR.

## [3.39.0] - 2026-12-12

### Adicionado

- "Criar Caderno" na tela inicial (E11, Decisão 71): o Caderno começa sem um material antes. O diálogo pede o tipo do Caderno, o modo de revisão, o título, o criador, o idioma e a primeira lição, escrita no app (Palavras e Frases um item por linha, Texto livre, e os outros tipos com os campos e as etiquetas). O Caderno criado abre na tela Revisar, com o aviso de que ainda não foi baixado, e é salvo como `caderno_<título>.json`.
- "Nova lição" no card de cada Caderno aberto: escrever outra lição no app, com o tipo, o idioma, os campos e as etiquetas. O card ganha o selo "Editado" até o JSON ser baixado, e a versão nova sai uma vez por download.
- O que cada tipo de Caderno aceita (regra B): os tipos sugeridos, mais Anotação, Palavras, Frases e Texto; o Caderno de Idiomas aceita só Palavras, Frases e Texto, e o Misto aceita todos. Criar, acrescentar e editar recusam o tipo que o Caderno não aceita, com a mensagem que sugere o Caderno Misto. A regra é uma função só (`acceptedLessonTypes`), igual em todas as telas.
- Textos novos nos 8 idiomas e teste de ponta a ponta do fluxo (criar, escrever, acrescentar, baixar e reabrir).

### Alterado

- O validador não recusa lições fora da regra: um Caderno de outra versão do app continua abrindo, e a marca " · Misto" mostra o Caderno de tipo fixo com uma lição que ele não aceita. As lições de estudo da língua e a Anotação não tornam mais um tipo fixo misto. O "Editar lição" de uma lição fora da regra mostra o tipo atual dela.
- O formato do Caderno não muda: o Caderno criado na tela inicial usa só os campos que já existiam.

### Corrigido

- Gerenciar Caderno (PDF e EPUB): o "Desfazer" que volta ao Caderno mostrado na prévia não gera outra prévia. Antes, a prévia nova terminava depois e apagava os itens que a pessoa tinha acabado de marcar (no WebKit, mais lento, o "Revisar" não marcava nada); uma prévia de alteração ainda em andamento também é descartada.

### Documentação

- Decisão 73 e prompt E12 ("Editar Caderno": o aviso de que o tipo do Caderno é restrito, "Tornar Misto" e "Desfazer", que volta ao tipo anterior, mantém as lições diferentes que já existem e recusa novas), na fila logo depois da E11 e antes da E04. A Decisão 71 ganha as escolhas da E11, a E04 passa a depender da E12, e o `PLANO-EVOLUCAO.md` e o `prompts/README.md` mostram a E11 feita e a E12 na fila.
- `CONTRIBUTING.md`: como investigar o "Ponta a ponta" que falha só na CI (em geral, no WebKit): a falha que se repete na nova tentativa é uma corrida real no app, e não instabilidade.
- Ciclo 05 da E03: entrada no "Diário de aprendizado" do `PLANO-EVOLUCAO.md` (validação com números, aprendizado e pendências), tabela "Arquitetura-alvo" com os módulos das telas dos tipos e a E03 (2/2) marcada como feita. A ordem da fila não muda: a E11 vem em seguida.
- Decisão 72: a revisão dos Prompts 34 a 36 (materiais com origem) sobre os tipos da E03 fica registrada em `prompts/planejamento/saidas/05-ciclo-e03-materiais-com-origem.md`, e a reorganização deles passa para o ciclo 05 antes do Bloco C. Filme, série, vídeo e discurso ficam para os campos próprios da E09; estrofes, tempo da cena e anotação por linha entram como campos opcionais do Caderno v1.

## [3.38.0] - 2026-12-12

### Adicionado

- Tipos de Caderno e de lição nas telas (E03 (2/2), Decisões 53, 55, 64 e 69). No "Criar Caderno", escolher o tipo do Caderno (Idiomas, o padrão, ou Música, Poesia, Roteiro, Livro, Frases, Anotações, Culinária e Misto) e o modo de revisão (escada, o padrão, intervalo fixo de 1 a 360 dias ou sem revisão). Fora de Idiomas, o diálogo avisa que o idioma do Caderno é só o padrão das lições novas e que elas nascem fora do estudo. A escada é o modo padrão em todos os tipos.
- No "Criar Caderno", no "Incrementar ao Caderno" e no "Editar lição", a seção "Lição" com o tipo da lição (só os que combinam com o conteúdo, os sugeridos pelo tipo do Caderno primeiro), os campos do tipo e as etiquetas: acrescentar (botão ou Enter), tirar e escolher entre as já usadas no Caderno, com as regras de antes (até 20, de 1 a 40 caracteres, sem repetir). Trocar o tipo guarda os campos que o tipo novo não usa, sem mostrá-los (Decisão 55d).
- Editar só o tipo, os campos ou as etiquetas não conta como dia de estudo; a versão nova sai uma vez, como nas outras edições.
- Planejamento: Decisão 71 (criar Caderno na tela inicial; tudo o que se escreve no Caderno é uma lição; o Caderno de Idiomas aceita só Palavras, Frases e Texto; a análise do que os outros tipos aceitam), com o prompt E11 na fila, logo depois do ciclo 05 da E03 e antes da E04. A E04 passa a depender da E11, e o Prompt 43 ganha a nota de que o botão chega antes.

### Alterado

- Criar um Caderno sem mexer nas opções novas dá o mesmo Caderno de antes: o JSON não ganha campo, e o formato do Caderno não muda.
- No Caderno de Idiomas, a escolha do tipo da lição mostra só Palavras, Frases e Texto (Decisão 71b). Nos outros tipos, os sugeridos vêm primeiro e os outros depois, até a E11 decidir o que cada tipo aceita.

## [3.37.0] - 2026-12-12

### Adicionado

- "Renomear" o Caderno nas telas (E10, Decisão 70): botão no card de cada Caderno aberto na tela Revisar e no Gerenciar Caderno (PDF e EPUB), com o diálogo "Renomear Caderno", o título atual e a mesma validação de antes (vazio ou com mais de 200 caracteres é recusado, com a mensagem no diálogo). Renomear não conta como dia de estudo, e a versão nova sai uma vez por download. No card, o Caderno ganha o selo "Editado" até o JSON ser baixado; no Gerenciar, "Caderno renomeado: <título>" entra na lista de alterações e no "Desfazer". Textos nos 8 idiomas.

### Alterado

- O arquivo baixado depois de revisar, gerenciar ou incrementar um Caderno aberto sai com o nome do arquivo aberto (`meu-ingles.json` → `meu-ingles.json`, `.pdf`, `.epub` e `.zip`), sem o sufixo que o navegador acrescenta às cópias (" (1)"), para substituir o arquivo que a pessoa já tem. Com o PDF ou o EPUB completo aberto junto com o JSON, vale o nome do JSON.
- O Caderno novo, ou renomeado no app, sai como `caderno_<título>`, sem data nem hora no nome; o `versaoConteudo` e as datas continuam dentro do arquivo. Um nome aberto que o sistema recusaria também cai nesse padrão. O JSON do Caderno não ganhou campo. Os materiais avulsos continuam com a data e a hora no nome.

### Corrigido

- No card "Cadernos abertos", o selo "Editado" de um Caderno com as notas mudadas sai logo depois de baixar o JSON, sem esperar o card ser redesenhado.

## [3.36.0] - 2026-12-12

### Adicionado

- Tipos de Caderno e de lição (E03 (1/2), Decisões 55, 64 e 69): o Caderno pode ser de Idiomas, Música, Poesia, Roteiro, Livro, Frases, Anotações, Culinária ou Misto, e cada lição pode ser Palavras, Frases, Texto, Letra, Poema, Roteiro, Trecho, Receita ou Anotação, com campos próprios (artista, título da música, álbum, ano, autor, obra, livro, capítulo, páginas, cena, cozinha, rendimento e tempo de preparo) e até 20 etiquetas livres. Os campos chegam pelo JSON, todos opcionais no Caderno v1; escolher o tipo nas telas vem na E03 (2/2). Um Caderno de antes abre e baixa igual, como Caderno de Idiomas.
- Idioma por lição (Decisão 64): fora do tipo Idiomas, cada lição tem o próprio idioma, e um Caderno de Música guarda letras em coreano e em inglês. As palavras repetidas comparam só lições do mesmo modo e do mesmo idioma-base.
- "Estudar" inicial pelo tipo (Decisão 53b): a lição nova de um Caderno que não é de Idiomas nasce fora do estudo, como recordação.
- No card "Cadernos abertos", o selo "Tipo", a marca "Misto" (quando um Caderno de tipo fixo tem lições de outros tipos) e, na lista de lições, o tipo e as etiquetas de cada uma.
- No PDF e no EPUB do Caderno, a linha "Tipo" na capa e no painel, o nome do tipo da lição na etiqueta e no sumário ("Lição 2 · Letra") e, no início da lição, os campos preenchidos e as etiquetas. O "Refazer o JSON" lê tudo de volta, nos 8 idiomas, e lista o que não voltou (campos desenhados como imagem no PDF, campos guardados de outros tipos).
- Novo EPUB de exemplo validado pelo EPUBCheck: um Caderno de Música com letras em inglês e coreano, campos e etiquetas.
- Planejamento: Decisão 69 (Culinária e tipo Misto no catálogo; cifras em Markdown e tablaturas e partituras como blocos de música no editor, na E08, com a ferramenta escolhida pelo dono do projeto; campos criados pela pessoa na E09; tamanho medido dos campos guardados, pequeno) e Decisão 70 (o arquivo baixado com o nome do arquivo aberto, o Caderno novo ou renomeado como `caderno_<título>` e o "Renomear" nas telas, na E10, logo depois desta etapa).
- Planejamento: Decisão 68 (dividir as telas maiores em JS, como `StudyScreen.js`, `TextScreen.js` e `ManageNotebookScreen.js`, em módulos por responsabilidade, sem mudar o comportamento, revendo o item N1 do plano de melhorias), com o prompt E07 na fila, logo depois da E06. Os Prompts 43 e 44 passam a contar com essa divisão, e os módulos de formato, exportação e recuperação continuam no 44.
- Planejamento: ciclo 05 da E02, com a entrada no diário de aprendizado do `PLANO-EVOLUCAO.md` (validação, custo do Markdown no PDF, pendências), a tabela da arquitetura com os arquivos reais das notas, e a E03 dividida em duas partes, com os nomes atuais do código: 1/2 (catálogo, modelo, regra de idioma, card, PDF, EPUB e recuperação) e 2/2 (escolha do tipo, dos campos e das etiquetas nas telas).

## [3.35.0] - 2026-12-11

### Adicionado

- Notas pessoais no Caderno (E02, Decisão 57): no card "Cadernos abertos", o botão "Notas" abre um painel para criar, editar e apagar notas livres (com confirmação), como um diário ou um resumo do que se aprendeu. As notas ficam no fim do Caderno, independentes das lições, até 200 por Caderno e 10.000 caracteres cada uma, com a data de criação, a da última edição e o número de edições. Criar ou editar uma nota não conta como dia de estudo nem entra na revisão; a versão nova do Caderno sai uma vez por download.
- Markdown simples, com analisador próprio e sem biblioteca nova: títulos (`#`, `##`, `###`), parágrafos, negrito, itálico, listas com marcador e numeradas e checkbox (`- [ ]` e `- [x]`). Todo o resto, inclusive HTML, aparece como texto. O editor tem uma barra de formatação e a prévia ao lado (no celular, os botões "Editar" e "Ver").
- Links internos de uma nota para uma lição ou outra nota do mesmo Caderno, escolhidos na lista "Link para" da barra, sem digitar o id. Na prévia, no PDF e no EPUB, o link leva ao destino e mostra "(Lição 3 · título)". Se o destino mudar de id (depois de refazer o JSON), o link é refeito pelo número e pelo título e regravado no próximo download; sem destino, vira texto com o aviso de link quebrado. Links para outros sites aparecem como texto, com o endereço visível.
- Seção "Notas" no PDF e no EPUB do Caderno, depois das lições e no sumário, com cada nota numa página (PDF) ou numa seção do capítulo `notas.xhtml` (EPUB). A seção pode ser desligada no painel: as notas ficam guardadas no JSON e o card mostra quantas são, mas não aparecem no PDF nem no EPUB. O painel de estudo do arquivo ganha a linha "Notas".
- "Refazer o JSON" a partir das páginas traz as notas de volta (título, datas, texto, títulos, listas, checkbox, negrito, itálico e links), com a lista do que não voltou: notas ilegíveis, datas ou edições perdidas, links sem destino, blocos em escrita não latina desenhados como imagem no PDF e a seção desligada.
- Planejamento: Decisões 65 (nota como página do Caderno, para livros de lições e notas ou só de notas) e 66 (editor de Markdown completo, no estilo do Joplin), com os prompts E04 e E05 na fila, e Decisão 67 (dividir o `css/screens.css` em arquivos por área, sem mudar o visual, antes do redesign do Prompt 43), com o prompt E06.

## [3.34.0] - 2026-12-11

### Adicionado

- Gerenciar Caderno (EPUB) (Prompt 26, fase P8c), na rota `#/gerenciar-epub` e na área EPUB da tela inicial: envie o EPUB ou o JSON do Caderno e veja os capítulos dele no app, com navegação por capítulo, pelo sumário e por lição. As ações são as mesmas do Gerenciar Caderno (PDF): apagar lições e seções (com a lista dos itens antes da confirmação), subir e descer lições, mudar a data de revisão, "Estudar esta lição", o modo de revisão e "Entendi" ou "Revisar" em um ou vários itens, com confirmação, lista de alterações, "Desfazer", prévia sob demanda e aviso ao sair. O download usa o mesmo painel, com a versão do arquivo enviado + 1 uma vez só; o PDF fica em botão próprio. O arquivo enviado nunca muda.
- Seções numeradas: o EPUB não tem página fixa, então cada página do PDF do Caderno aparece como "Seção N" dentro do capítulo da lição, com os mesmos itens. "Apagar seção" apaga os mesmos itens que "Apagar página" no PDF, e o mesmo Caderno editado pelas duas telas dá o mesmo JSON. O EPUB baixado não muda: as seções existem só no visualizador.
- Acessibilidade do visualizador do EPUB: a marca "Seção N" entra no começo do item da lista (a lista continua só com itens, como os leitores de tela esperam), e o quadro do capítulo recebe o foco do teclado para rolar.

### Alterado

- As telas do Gerenciar Caderno (PDF e EPUB) passam a compartilhar a mesma base (`ManageNotebookScreen.js`). No Gerenciar Caderno (PDF), o EPUB enviado agora é recusado com o aviso de usar o Gerenciar Caderno (EPUB), e vice-versa.

### Segurança

- O visualizador do EPUB desenha o capítulo na própria página, a partir do XHTML que o app gera do Caderno validado (nunca o arquivo enviado), reconstruído só com os elementos e atributos permitidos: sem scripts, estilos inline, quadros, formulários nem atributos de evento; imagens só do próprio pacote; links externos só como texto. O `iframe` com `sandbox` foi testado e deixado de lado: no Safari e nos navegadores do iPhone, ele bloqueia também os cliques e a seleção que o app precisa ler. A Content-Security-Policy não mudou.

## [3.33.0] - 2026-12-11

### Adicionado

- Gerenciar Caderno (PDF) (Prompt 25, fase P8b), na rota `#/gerenciar-pdf`: envie o PDF ou o JSON do Caderno e veja as páginas dele no app, com navegação por página e por lição. Dá para apagar lições e páginas (a lista dos itens aparece antes da confirmação), subir e descer lições, mudar a data de revisão, marcar ou desmarcar "Estudar esta lição", trocar o modo de revisão e marcar itens de Palavras e Frases como "Entendi" ou "Revisar", um ou vários. Toda exclusão pede confirmação; a lista de alterações mostra o que mudou, e "Desfazer" volta a última. O Caderno leve pede o JSON, e a cópia quebrada segue o tratamento de sempre, com "Refazer o JSON".
- Prévia: o visualizador mostra o PDF gerado a partir do Caderno alterado, de novo pelo botão "Atualizar prévia" ou depois de uma pausa nas alterações, com o tempo da geração na tela. Em Cadernos grandes, quando a geração passa de 3 s, a prévia sai só pelo botão, com um aviso.
- Download pelo painel "Baixar arquivos do Caderno", com a versão do arquivo enviado + 1, uma vez só, em qualquer número de downloads. O EPUB fica em botão próprio. Sair da tela com alterações que não foram baixadas em JSON pede confirmação. O arquivo enviado nunca muda.
- Tela inicial dividida por formato (fase P8d): a área PDF reúne abrir o arquivo, "Revisar Caderno" e "Gerenciar Caderno (PDF)"; a área EPUB, abrir o arquivo e "Revisar Caderno" (o Gerenciar do EPUB chega no Prompt 26). As entradas levam direto à área de arquivos do formato ou ao card "Cadernos abertos". Os modos de estudo e "Abrir progresso salvo (JSON)" ficam fora das áreas.

### Segurança

- Primeira vez que o app desenha páginas de PDF. O visualizador desenha só o canvas (sem camada de texto, anotações, scripts do PDF ou XFA, com `isEvalSupported: false`) e só o PDF que o próprio app gera a partir do Caderno validado, nunca o arquivo enviado. A Content-Security-Policy não mudou.

### Corrigido

- Diálogos com detalhes longos (como a lista de itens de "Apagar página" e as perdas de "Refazer o JSON"): a área com rolagem passa a receber o foco, para ser lida pelo teclado.

## [3.32.0] - 2026-12-11

### Adicionado

- Operações do Gerenciar Caderno (Prompt 24, fase P8a), em `js/study/notebook-manage.js`: apagar lição (a última é recusada), apagar itens (palavras, frases ou parágrafos de um texto), mudar a ordem das lições e dos itens, renomear o Caderno, mudar a data de revisão de uma lição (no passado, com aviso), marcar itens como "Entendi" ou "Revisar", um ou vários de uma vez, marcar e desmarcar trechos "Revisar" num texto, trocar o modo de revisão e marcar ou desmarcar "Estudar esta lição". São funções puras, sem tela: as telas chegam nos Prompts 25 (PDF) e 26 (EPUB). Nenhuma soma a versão do Caderno nem conta como dia de estudo; a versão nova sai uma vez, ao baixar. O histórico do "Desfazer" fica só na memória.
- Mapa de páginas do PDF do Caderno (`notebookPageMap`): que itens aparecem em cada página de cada lição, com as páginas contadas a partir do início da lição. O mapa não muda entre o Caderno leve e o completo; muda com o idioma da interface. "Apagar página" (`removePage`) usa o mapa.
- Apagar parágrafos de um texto mantém as marcações "Revisar" e a tradução alinhada dos trechos que ficam; as do parágrafo apagado saem junto.

### Alterado

- Lista única dos campos por item (`ITEM_FIELDS`, em `js/pdf/format.js`) e o módulo `js/study/notebook-items.js`, que remove, move e acrescenta itens com todas as listas alinhadas. O "Editar" e o combinado da tela Revisar passam a usá-los, com o mesmo resultado.

### Documentação

- `CONTRIBUTING.md`: por que o `@napi-rs/canvas` fica fixo nas devDependencies (o jsdom o usa nos testes) e quando tirar a entrada ou subir a versão.

## [3.31.1] - 2026-12-11

### Segurança

- Leitura de PDF com o pdf.js 4.10.38 (Prompt 23, Fase S do plano, itens S1 e S2), no lugar do 2.16, de 2022. A versão nova corrige a CVE-2024-4367 na própria biblioteca (antes, só a opção `isEvalSupported: false` protegia o app, e ela continua ligada). É a versão mais nova cujo build legacy ainda atende o Safari 16.4 e o Chrome 109 do Windows 7 e 8.1 (a 5.0 pede Chrome 110, e a 6.x, Safari 18).
- O pdf.js passa a ser carregado como módulo ES, do jsDelivr, por `<script type="module">` com o hash de integridade (SRI). O worker do pdf.js, que antes vinha sem conferência, é baixado com o hash conferido e aberto por uma URL `blob:` do próprio app. A Content-Security-Policy não precisou mudar, e um teste confere que ela não libera `blob:` nem `unsafe-eval` para scripts.

### Alterado

- Piso de navegadores medido e registrado no README ("Navegadores atendidos"): o app, o estudo, o EPUB e o Caderno em JSON pedem Chrome 98, Firefox 98 e Safari 15.4; abrir PDF passa a pedir Chrome 103, Firefox 115 e Safari 16.4. Num iPhone ou iPad preso no iOS 15, o app continua funcionando, mas não abre PDFs: o Caderno em JSON e o EPUB abrem nesses aparelhos.
- PDFs de outras fontes com espaçamento entre letras ("O h o m e m") continuam lidos com as palavras corretas: o leitor agora tira os espaços das instruções de desenho da página, porque o pdf.js 4 ignora a opção usada antes. Só os espaços mudam, nunca as letras, e só nas linhas espaçadas.

### Testes

- Os testes usam o mesmo pdf.js do site (`pdfjs-dist` 4.10.38), e os hashes do pdf.js e do worker são conferidos contra o pacote npm. Teste com um PDF real de espaçamento entre letras, gerado pelo jsPDF.
- `@napi-rs/canvas` 1.2.1 fixo nas devDependencies: antes vinha com o `pdfjs-dist` 6.5, e o jsdom o usa para o `<canvas>` nos testes. O `pdfjs-dist` 4.10 pede a 0.1.x, que fica só para ele.
- Teste de ponta a ponta que desenha uma página e a camada de texto com o pdf.js, no Chromium, no Firefox e no WebKit, com a CSP do site e o worker numa thread própria (base dos Prompts 25 e 33).
- `browserslist` no `package.json` e o `eslint-plugin-compat` (nova dependência de desenvolvimento) acusam as APIs acima do piso; um teste recusa a sintaxe e os métodos estáticos que o plugin não vê.

### Documentação

- README ("Navegadores atendidos"), `docs/ARQUITETURA.md`, `CONTRIBUTING.md` e `PLANO-DE-MELHORIAS.md` (S1a, S1c, S1d e S2 feitos; lista de verificação manual no S3, para o Prompt 45). O Prompt 23 foi movido para `prompts/feitos/`.

## [3.31.0] - 2026-12-11

### Adicionado

- Revisão do Caderno pelas telas de estudo (Prompt 22, fase P6, Decisões 9, 21, 23 e 53). No card "Cadernos abertos", cada lição que está na revisão ganha o botão "Revisar", ao lado do "Editar", inclusive as futuras, e o card ganha "Revisar atrasadas e de hoje", que passa pelas lições uma a uma, na ordem do Caderno. A lição abre na tela de estudo que já existe (Palavras e Frases na tela Estudo, Texto na tela Texto), com o conteúdo e a voz da variante, e a faixa "Revisando a Lição N do Caderno" com "Concluir revisão". Durante a revisão, a tela esconde o seletor de idioma, as exportações avulsas, Criar e Incrementar Caderno, "Novo estudo", os favoritos, as notas, a edição do texto e os flashcards do texto. "Entendi" e "Revisar" marcam os itens como no estudo avulso; no Texto, as frases para revisar.
- "Concluir revisão" pergunta "Como foi a revisão desta lição?", com "Lembrei", "Preciso rever" (a sugestão do app em destaque) e "Continuar estudando". Sair no meio pede confirmação e não registra nada.
- Na volta, o Caderno aparece como "Revisado no app, ainda não baixado", com o status, a sequência e o calendário recalculados, o resumo da revisão e "Revisar a próxima lição". O painel de download (o mesmo do Prompt 21) baixa a versão nova uma vez, a partir da versão do arquivo enviado, e avisa "JSON de jornada atualizado"; o PDF e o EPUB saem desse JSON. Sair da tela Revisar sem baixar pede confirmação. Textos novos nos 8 idiomas.

### Documentação

- `docs/FORMATO-CADERNO.md` ("Revisar uma lição", na tela), `docs/ARQUITETURA.md`, README ("Como revisar um Caderno") e `PLANO-DE-MELHORIAS.md` (P6 feita). O Prompt 22 foi movido para `prompts/feitos/`.

## [3.30.0] - 2026-12-11

### Alterado

- "Salvar meu Caderno": o painel de download do Caderno ficou mais simples (Prompt 21, Decisão 34). A ação principal, em destaque, é "Salvar meu Caderno", que baixa o JSON, com a frase "Este arquivo é o seu Caderno. Guarde-o para continuar depois." Logo abaixo, a "Versão para ler ou imprimir", com o PDF e o EPUB leves. O Caderno completo (PDF ou EPUB com a cópia do JSON, com o aviso de baixar separados) e "Baixar tudo (ZIP)" (o JSON e os dois leves) ficam recolhidos em "Mais opções". Saem os botões de rádio dos dois jeitos de guardar e as caixas de formato. Nada do que a Decisão 11 garante sai: os arquivos têm os mesmos nomes e o mesmo conteúdo de antes, e o mesmo painel aparece em todos os fluxos (criar, converter, acrescentar, editar e o card dos Cadernos abertos).
- O aviso do Caderno completo enviado sem o JSON ficou mais curto e aponta para a ação principal: "Use "Salvar meu Caderno" para guardar o JSON separado." Textos novos nos 8 idiomas.

### Documentação

- `docs/FORMATO-CADERNO.md` (download e avisos), `docs/ARQUITETURA.md`, README ("Quais arquivos guardar") e `PLANO-DE-MELHORIAS.md` (P10c). O Prompt 21 foi movido para `prompts/feitos/`.

## [3.29.0] - 2026-12-11

### Adicionado

- Regras e funções puras da revisão do Caderno (Prompt 20, Decisões 21, 23 e 53), sem tela, num módulo novo (`js/study/lesson-review.js`). O módulo registra a revisão de uma lição pelo modo do Caderno: na escada, "Lembrei" avança e "Preciso rever" volta para 1 dia; no intervalo fixo, a etapa não muda. A data conta a partir de hoje. O conteúdo da lição ganha o progresso por item ou as marcações "Revisar" dos trechos, e o Caderno ganha o dia de estudo e a `ultimaRevisao`. A lição fora da revisão e o resultado de outro material são recusados. O app sugere "Lembrei" com 80% ou mais de "Entendi" (no Texto, de trechos sem "Revisar"), monta o resumo da revisão e tem uma regra única para a versão nova do Caderno: a versão do arquivo enviado + 1, uma vez por download. A tela e os downloads vêm no Prompt 22. Mensagens novas nos 8 idiomas.

### Corrigido

- "Próxima revisão" no painel do PDF e do EPUB, no calendário do app e no card dos Cadernos abertos: mostrava "Nenhuma revisão futura" quando todas as lições estavam atrasadas ou para hoje. Agora a próxima revisão é a data mais próxima entre as lições na revisão, atrasadas e de hoje incluídas, com a mesma regra nos três lugares (`reviewSummary`). O layout não muda.

### Documentação

- `docs/FORMATO-CADERNO.md` (revisar uma lição, versão nova, "Pendente", próxima revisão e o nível por item com os termos "Entendi" e "Revisar", em vez de "fácil" e "difícil"), `docs/ARQUITETURA.md`, `PLANO-DE-MELHORIAS.md` e `CLAUDE.md` (`newNotebookVersion`). O Prompt 20 foi movido para `prompts/feitos/`.
- Ciclo 05 do planejamento depois da etapa E01: validação (`npm run check` com 1522 testes), a primeira entrada do "Diário de aprendizado" do `PLANO-EVOLUCAO.md` e o Prompt 20 revisto (nomes atuais, a próxima data por `nextReviewByMode`, a correção da "Próxima revisão" no painel e no calendário e o módulo novo `js/study/lesson-review.js`). Só documentação: a versão não muda (Decisão 62).

## [3.28.0] - 2026-12-11

### Adicionado

- Modo de revisão do Caderno e "Estudar esta lição" (etapa E01, Decisão 53), como campos opcionais do Caderno v1. O Caderno pode ter `revisao`: a escada de sempre (`escada`, o padrão sem o campo), um intervalo fixo de 1 a 360 dias (`intervalo`, com `dias`) ou nenhum (`nenhum`). Cada lição pode ter `estudar: false`; sem o campo, ela continua no estudo. Valores inválidos são recusados como Caderno corrompido. As regras ficam num módulo puro novo (`js/study/review-mode.js`): o modo efetivo, se a lição entra na revisão, se o Caderno é de recordação e a próxima revisão pelo modo (o Prompt 20 vai usá-la). Trocar o modo ou desmarcar a lição não apaga datas.
- A fila, as marcas, o status, o aviso de pendentes e a mensagem ao abrir contam só as lições que entram na revisão. O Caderno de recordação (modo "nenhum" ou nenhuma lição no estudo) não tem fila, "Próxima revisão", aviso de pendentes nem mensagem de cobrança, e o status diz "Caderno de recordação: sem revisões programadas". O calendário de estudo continua.
- Painel do app, do PDF e do EPUB: a linha "Modo de revisão" ("Escada", "A cada N dias" ou "Sem revisão"). No sumário do PDF e do EPUB e na lista de lições do card, a lição fora do estudo leva a marca "Fora do estudo", em texto, sem marca de atrasada ou de hoje. No modo intervalo, o "Intervalo" do cabeçalho da lição mostra os dias do Caderno. Nesta etapa, ainda não há como mudar os campos no app (Prompts 24 a 26 e E03).
- Recuperação do JSON pelas páginas (Prompt 11): o modo volta pela linha do painel, e o `estudar: false` pela marca do sumário. Sem a linha ou sem o sumário, a lista de perdas avisa, e valem os padrões. Textos novos nos 8 idiomas.

### Alterado

- O sumário e o painel do EPUB ganham uma regra de estilo (`.marca-foraDoEstudo`) e uma linha. O EPUBCheck valida dois Cadernos de exemplo novos, um com intervalo e lições fora do estudo e um de recordação.

### Documentação

- `docs/FORMATO-CADERNO.md`, `docs/FORMATO-PDF.md`, `docs/FORMATO-EPUB.md` e `docs/ARQUITETURA.md`. O prompt E01 foi movido para `prompts/feitos/`.

### Testes

- Os testes que importam o pacote `jsdom` direto passam a ser achados sozinhos pelo `vitest.config.js` e rodam fora da VM. Um teste novo esquecido na lista manual quebrava o job do Node 22 da CI ("SyntaxError: Unexpected token 'export'"), e isso já tinha acontecido duas vezes. O `tests/vitest-config.test.js` confere a lista, e a correção está explicada no CONTRIBUTING.md ("Testes que usam o jsdom direto") e no `CLAUDE.md`.

## [3.27.0] - 2026-12-10

### Adicionado

- Aviso quando falta voz para o idioma do material (Prompt 19, A1b, Decisão 34). Uma função pura (`voiceStatus`, em `js/audio/voices.js`) recebe as vozes e o idioma com a variante (`en-GB`) e diz se há voz da variante, só de outra variante, só online ou nenhuma. Voz de outro idioma nunca é usada. O aviso fica logo abaixo do idioma, na configuração do estudo, durante a sessão e nas etapas Editar e Ouvir do texto, e some quando a voz aparece. Sem voz: "Como instalar uma voz", com passos curtos para o sistema detectado (Windows, macOS, Android, iPhone e iPad, Linux com speech-dispatcher e espeak-ng) e "Outros sistemas" logo abaixo, dentro do app, para funcionar sem rede; em inglês, lembra que o MP3 com o Kokoro funciona sem voz instalada. Só voz online: aviso discreto de que a voz precisa de internet. Outra variante: aviso discreto com a variante usada. Nada é guardado: o aviso volta na próxima visita enquanto faltar a voz. Textos novos nos 8 idiomas.

### Corrigido

- Num navegador com síntese de voz mas sem nenhuma voz instalada, o aviso do seletor de voz ficava para sempre em "Carregando vozes do dispositivo…" (achado do Prompt 18). Depois do tempo de espera das vozes, ele diz que não há voz.

### Documentação

- `docs/ARQUITETURA.md` (áudio). `PLANO-DE-MELHORIAS.md`: a parte do A1b comprovada por teste. Prompt 19 movido para `prompts/feitos/`.

## [3.26.0] - 2026-12-10

### Adicionado

- Palavras repetidas entre lições do Caderno (Prompt 14, P5f, Decisões 19 e 22): a palavra ou a frase que já está numa lição mais antiga do mesmo modo ganha outra cor, o aviso escrito "Palavra já estudada na Lição X" ("Frase já estudada…") e um link para essa lição. No app, a marca aparece na lista de lições dos "Cadernos abertos" e da versão nova (o aviso leva à lição de origem na própria lista) e no diálogo "Editar"; ao incrementar, a versão nova avisa "N palavras desta lição já foram estudadas em outras lições", com cada item e a lição dele. No PDF, o aviso é um link interno para a página da lição de origem; no EPUB, um link para o capítulo dela. Nenhuma palavra é retirada, a lição entra inteira e o formato do Caderno não muda: a marca é calculada na hora (`js/study/notebook-repeated.js`). Texto fica de fora, e variantes do mesmo idioma (en-US e en-GB) contam juntas. Textos novos nos 8 idiomas.

### Alterado

- PDF do Caderno: uma lição de Palavras com itens repetidos sai em lista (com o aviso abaixo de cada item), não em grade. EPUB do Caderno: duas regras novas no `estilo.css` (`li.repetida` e `p.repetida`). O marcador e a cópia do JSON não mudam, e a recuperação do JSON (Prompt 11) ignora o aviso.
- EPUBs de exemplo do EPUBCheck: o Caderno de exemplo tem lições com palavras e frases repetidas.

### Documentação

- `docs/FORMATO-CADERNO.md` (seção "Palavras repetidas entre lições"), `docs/FORMATO-EPUB.md` e `docs/ARQUITETURA.md`. `PLANO-DE-MELHORIAS.md`: P5f, P5h e P5 concluídos.
- Prompts feitos (14 a 18) movidos para `prompts/feitos/`, com os links atualizados. A regra passa a valer para todo prompt: o PR que o executa marca "Feito" e move o arquivo (`prompts/README.md`, passo 4 e contrato, item 8, e `CLAUDE.md`).
- `prompts/README.md` (contrato, item 3) e o ciclo 05 do planejamento: os prompts antigos passam a usar os nomes em inglês quando forem revisados, sem PR só para isso. O item 6 do contrato cita `APP_FILES`.

## [3.25.5] - 2026-12-10

### Alterado

- Código em inglês (Prompt 16, Decisão 34, Q2): os nomes de funções, variáveis, constantes, arquivos, classes de CSS, ids e atributos `data-*` passam do português para o inglês. Nada muda para quem usa o app: os textos da interface, os campos do JSON do Caderno e do progresso, os marcadores e as classes do PDF e do EPUB continuam iguais, e um teste novo congela os bytes desses arquivos para conferir. A tabela "nome antigo → nome novo" está em `prompts/nomes.md`.

### Documentação

- `CLAUDE.md` e `CONTRIBUTING.md`: a convenção passa a ser nomes em inglês, e a regra do termo "Lição" diz que as funções já usam "lesson" (o campo `sessoes` e os arquivos `sessao-N.xhtml` ficam até o Prompt 46). `docs/ARQUITETURA.md` e os `docs/FORMATO-*.md` citam os nomes novos de funções e arquivos.
- `PLANO-DE-MELHORIAS.md`: Q2 concluído.

## [3.25.4] - 2026-12-10

### Corrigido

- O botão "Gerar MP3" passava o próprio clique ao motor de voz como se fosse a escolha do dispositivo, e o Worker recusava a mensagem ("PointerEvent object could not be cloned"): a geração do MP3 falhava em todos os navegadores. Achado pelos testes de ponta a ponta do Prompt 18.

### Testes

- Testes de ponta a ponta com o Playwright (`e2e/`, `npm run test:e2e`) no Chromium, no Firefox e no WebKit, em largura de computador e de celular: abrir o app sem erro no console nem violação da CSP, estudar palavras e frases, exportar e reabrir PDF e EPUB, salvar e abrir o progresso em JSON, criar um Caderno e editar uma lição, idioma da interface, tema escuro e aviso de falta de voz. O axe confere a acessibilidade de cada tela visitada.
- Service worker no Chromium: instalação, cache dos arquivos do app, troca de versão e uso sem rede com o app instalado (Decisão 54), com a voz do MP3 como limite.
- EPUBCheck 5.4.0 na CI (`npm run epubcheck`): 14 EPUBs de exemplo gerados por script (material avulso nos três modos com a interface em português, japonês e russo, Caderno leve e completo e Caderno com 60 lições), sem erros nem avisos.
- CI: jobs "Ponta a ponta" (um por navegador, com o relatório do Playwright como artefato quando falham) e "EPUBCheck".

### Documentação

- `CONTRIBUTING.md`, `CLAUDE.md`, `README.md` e `docs/ARQUITETURA.md`: como rodar os testes de ponta a ponta e o EPUBCheck, e a regra de que fluxo novo de tela ganha um teste de ponta a ponta no mesmo PR.
- `PLANO-DE-MELHORIAS.md`: Q5 registrado e as pendências de acessibilidade encontradas pelo axe (contraste do texto secundário e rótulo do link da marca) listadas no G2.

## [3.25.3] - 2026-12-10

### Corrigido

- Endereços com o nome de uma propriedade do protótipo (`#/constructor`, `#/toString`) quebravam a tela; agora abrem a tela inicial, como qualquer endereço desconhecido (alerta do CodeQL `js/unvalidated-dynamic-method-call`).

### Documentação

- `js/text/subtitles.js`: o texto extraído das legendas é texto simples, nunca HTML, e a remoção de tags não é um filtro de segurança (alerta do CodeQL `js/incomplete-multi-character-sanitization`, dispensado como falso positivo). O teste da CSP lê o script de tema sem depender de maiúsculas (alerta `js/bad-tag-filter`).
- `PLANO-DE-MELHORIAS.md`: Q4 concluído, com o Dependabot e as verificações novas do ruleset ligados pelo dono do projeto.

## [3.25.2] - 2026-12-10

### Segurança

- Integridade (SRI) nas bibliotecas carregadas por `<script>`: o jsPDF e o pdf.js levam o hash `sha384` em `CDN_INTEGRIDADE` (`js/config.js`), e o navegador recusa o arquivo se a CDN entregar outro conteúdo. O hash do jsPDF é conferido contra o pacote npm nos testes.
- CI (Prompt 17): CodeQL para JavaScript e para os workflows (em PR, no push para a `main` e toda semana), revisão de dependências em cada PR (falha com vulnerabilidade alta ou crítica) e lint dos workflows (actionlint).
- Teste das bibliotecas da CDN: toda entrada do objeto `CDN` tem a mesma versão exata nas devDependencies (jsPDF, fflate e lamejs, que passa a ter versão fixa) ou está na lista das que não têm par, com o motivo (kokoro; pdf.js até o Prompt 23).

### Alterado

- Cobertura em cada PR: o Codecov recebe a cobertura também nos pull requests e comenta o resumo; o `codecov.yml` pede 100% das linhas novas e não deixa o total cair mais que 0,5 ponto. A CI cancela a execução anterior de um PR a cada push e tem tempo-limite em todos os jobs.

## [3.25.1] - 2026-12-10

### Alterado

- Lógica fora das telas (Prompt 15, parte 2/2): o card "Cadernos abertos" da tela Revisar passa para `js/ui/cadernosAbertos.js`, com as contas em `js/study/cadernos-abertos.js` e no novo `js/study/materiais-abertos.js`; o resultado do estudo das telas Estudo e Texto passa para `js/study/resultado-estudo.js`. O comportamento não muda.
- Testes mais rápidos e com mais cobertura: a suíte roda em `vmThreads` (de ~52 s para ~16 s), as ramificações cobertas sobem de 95,73% para 98,23%, e a CI passa a exigir 98% em instruções e linhas, 97% em funções e ramificações e 100% em `js/study/` e `js/pdf/format.js`.
- O `npm run check` roda os testes com cobertura, e o pre-commit roda só os testes ligados aos arquivos alterados (`vitest related --run`).

### Documentação

- `docs/ARQUITETURA.md`: a parte do Caderno dividida em subseções, com os módulos novos; `CONTRIBUTING.md` e `CLAUDE.md` com o `npm run check` com cobertura e o pre-commit novo; `PLANO-DE-MELHORIAS.md` (Q3) com o que foi feito e o que fica para o Prompt 44.

## [3.25.0] - 2026-12-10

### Adicionado

- Aviso dos arquivos da versão 3 (Decisões 24 e 51): quando um PDF, EPUB ou JSON de progresso avulso do app está aberto, a tela Revisar avisa no topo que esses arquivos deixam de abrir no app a partir da 4.0.0. O PDF e o EPUB continuam legíveis em qualquer leitor, e quem quiser guardar o progresso pode transformar o material num Caderno, porque os Cadernos serão convertidos. O aviso não aparece para texto livre nem para Cadernos, e está nos 8 idiomas da interface.

### Alterado

- Internacionalização dividida: `js/services/i18n.js` fica só com o núcleo (traduzir, traduzirModelo, aplicarIdiomaInterface), e cada idioma da interface ganha o seu catálogo em `js/i18n/`. As tabelas de tradução por posição viram entradas com chave. A interface pública e os textos não mudam.
- Diálogos unificados: um só componente (`abrirDialogo`, em `js/ui/dialog.js`) abre todos os diálogos do app, com foco no primeiro campo, Esc para fechar, título e mensagem que rotulam o diálogo para leitores de tela e o foco de volta a quem abriu. O `mostrarDialogo` do Caderno e o diálogo próprio do MP3 passam a usá-lo.

### Documentação

- Planejamento 03 (arquitetura e princípios): novo `PLANO-EVOLUCAO.md`, com os princípios da nova visão, a arquitetura-alvo, o modelo de dados (tipos de Caderno e de lição, modo de revisão, "Estudar esta lição", etiquetas, campos por tipo, notas com links internos e discografia, lado a lado com o Caderno v1 e a proposta da v2) e a direção visual para o redesign. O relatório fica em `prompts/planejamento/saidas/03-arquitetura.md`, com o impacto do rebrand e os ajustes que o planejamento 04 leva aos Prompts 14, 20, 34 a 36, 39, 43, 46 e 65.
- Decisão 64: fora do tipo Idiomas, cada lição tem o próprio idioma.
- Planejamento 04 (primeiras etapas): os prompts das etapas E01 (modo de revisão do Caderno e "Estudar esta lição"), E02 (notas pessoais, Markdown simples e links internos) e E03 (tipos de Caderno e de lição) entram na fila; a E01 passa para antes do Prompt 20 (nota na Decisão 49). O Prompt 15 é dividido em duas partes (i18n, diálogos e aviso; lógica fora das telas, cobertura e Husky). Os Prompts 14, 20, 22, 24 a 26, 34 a 36, 43, 46, 65 e 82 ganham uma nota com os ajustes das etapas. O `PLANO-EVOLUCAO.md` ganha as próximas etapas, os critérios de conclusão de uma etapa e o horizonte atualizado (cifra e tablatura saem da E03). O relatório fica em `prompts/planejamento/saidas/04-etapas.md`.

## [3.24.13] - 2026-12-10

### Documentação

- Auditoria geral do SkillHNotes, a partir do pacote de auditoria (Prompts 00 a 07): o relatório vira o resultado do planejamento 01 (`prompts/planejamento/saidas/01-diagnostico.md`), e as decisões do dono do projeto, o do planejamento 02 (`saidas/02-decisoes.md`). Os dois ficam marcados como feitos.
- Decisões 49 a 63 e um índice das decisões em vigor, por tema, no topo do `DECISOES.md`:
  - nova ordem da fila, em blocos, com o Prompt 65 antes do 46 e o 87 encerrado;
  - o app serve para estudar e para organizar o que se aprende;
  - os Cadernos da versão 3 passam a ser convertidos na 4.0.0, em vez de deixar de abrir;
  - a 4.0.0 se apresenta como "SkillHNotes 1.0";
  - modo de revisão por Caderno (escada, intervalo fixo ou nenhum) e a opção "Estudar esta lição";
  - o app instalado vai prometer uso sem rede a partir do Prompt 54;
  - tipos de Caderno e de lição, Caderno de discografia, notas em Markdown com links internos, biblioteca em ZIP, tailandês e laosiano, Matemática, avisos só pela extensão e pelo `.ics`;
  - a versão só sobe quando um arquivo do app muda; PR só de documentação escreve em "Não lançado".
- Filosofia do app em arquivo próprio: as seções "De onde vieram as ideias" e "Referências e easter eggs" saem do README, com o mesmo texto, para `docs/FILOSOFIA-DO-APP.md`, que ganha as referências novas em rascunho, sem trechos de letras. O README fica com o link.
- Correções de documentação: o Prompt 46 cita o 47 como par na branch de lançamento e passa a apagar os caches antigos do service worker; o comentário do `sw.js` descreve o cache de verdade; o `docs/ROADMAP.md` fica marcado como histórico; a Decisão 34(c) ganha uma nota de numeração.
- Os prompts afetados ganham uma nota com os ajustes das Decisões 49 a 63; a reescrita completa fica com o planejamento 04. O `CLAUDE.md`, o `CONTRIBUTING.md`, o `prompts/README.md`, o `PLANO-EXTENSOES.md` e a lista de conflitos do planejamento seguem as decisões novas. A página de novas ideias do Notion (10/12) ganha uma cópia em `prompts/planejamento/contexto/`.

## [3.24.12] - 2026-12-10

### Documentação

- Rodada de planejamento: os prompts 01 a 05 incorporam os critérios do pacote de auditoria geral (Prompts 00 a 07, 12/2026), dentro da Decisão 48. O README do planejamento ganha a seção "Fontes e confiabilidade", com a ordem de autoridade das fontes, os endereços do Notion (incluindo a Metodologia e o Manual), a regra de confirmar o acesso e uma lista única de situações. O 01 passa a contar a fila (76 prompts pendentes, de 14 a 89), avaliar cada plataforma separada, levantar onde o nome antigo aparece, comparar o Notion com a cópia de 07/12 e avaliar o processo pelas sete fases. O 02 ganha a tabela de avaliação das ideias e as perguntas C9 (versão do lançamento) e C10 (Notion e repositório). O 03, o 04 e o 05 ganham caderno misto, efeito nas plataformas, rastreabilidade, paradas, critérios para conferir os prompts antigos, auditoria de fim de rodada e a atualização do Notion só com autorização.

## [3.24.11] - 2026-12-07

### Documentação

- Nome do app: **SkillHNotes**, com H maiúsculo, no lugar de LLBY (Decisão 47). O Prompt 46 passa a se chamar "Rebrand para SkillHNotes e formato final" (arquivo renomeado), e os prompts pendentes, os planos e o `CLAUDE.md` foram atualizados. O CHANGELOG, os prompts feitos e as decisões anteriores ficam como foram escritos.
- Nova visão em desenvolvimento iterativo (Decisão 48): rodada de planejamento em `prompts/planejamento/`, antes do Prompt 14, com cinco prompts (auditoria e diagnóstico, decisões do dono, arquitetura e princípios, primeiras etapas e o ciclo de validar e replanejar). Os documentos da visão vindos do Notion ficam em `prompts/planejamento/contexto/`, com o levantamento dos conflitos com as regras atuais e das ideias que já têm prompt na fila. Os prompts que nascerem do planejamento formam a série E.

## [3.24.10] - 2026-12-05

### Documentação

- README, historinha do fim: o Oruam e o Chorão ganham frases originais "em versão de estudante", escritas para o README (sem trechos das letras).

## [3.24.9] - 2026-12-05

### Documentação

- README, historinha do fim: a playlist passa a usar os títulos das músicas de forma criativa, junto das outras referências. Oruam como _Trapstar_ (ninguém entra na sua mente sem permissão), a lábia do Chorão (a frase certa na hora certa), _Cry Baby_ do Lil Peep ("Preciso rever" não é derrota) e _La Vie en rose_ da ZAZ. Fecha com um parágrafo que junta todas. Sem trechos das letras.
- Auditoria dos prompts (ordem, dependências e estrutura): o Prompt 31 não depende mais de uma decisão do Prompt 42, que roda depois; os Prompts 23 e 53 ganham a seção "Validação" com `npm run check`.

## [3.24.8] - 2026-12-05

### Documentação

- README, últimas referências (Decisão 46): a Vampira (_X-Men_), o Kevin 11 (_Ben 10_) o Jackie Chan e o Forfun ("malícia não é maldade") entram em "De onde vieram as ideias", que passa a abrir com o gosto variado de quem fez o app. A playlist ganha o Oruam, _La Solitudine_ na voz de Renato Russo, Charlie Brown Jr. e _La Vie en rose_ na voz da ZAZ. A seção fica no fim do README, sem links, como uma brincadeira. Na lista de easter eggs entram o Rhett Butler (_E o Vento Levou_, 1939), o "Meu precioso" do Gollum (_O Senhor dos Anéis_) e _Rebelde_ (RBD). A seção de referências ganha quatro partes ("Na playlist", com Silverchair, Metallica, Megadeth, Steve Vai e Marty Friedman; "Na estante e na tela"; "Na fé e nos antigos"; e "O seu caderno", com um texto sobre o Caderno como um _Death Note_ ao contrário e uma ilustração original em SVG). O README termina com o "Isso é tudo, pessoal!" dos Looney Tunes. Das músicas, só o título e a ideia, sem trechos da letra. A lista de referências está fechada.
- Revisão de ambiguidades:
  - o `CLAUDE.md` passa a citar o Prompt 47 (remover os formatos antigos) no lançamento 4.0.0, em vez do 40;
  - explica que "Aprendendo Palavras" vira LLBY no Prompt 46;
  - lembra do `package-lock.json` na troca de versão;
  - diz "Cadernos v1, gerados pelo app 3.x" em vez de "Cadernos da versão 3";
  - liga a regra de formatos à exceção do Prompt 65;
  - o `PLANO-DE-MELHORIAS.md` passa a esperar as fases P1 a P17 antes dos vídeos.

## [3.24.7] - 2026-12-05

### Documentação

- Controle total do estudo no dia a dia (Decisão 45), com prompts novos: fila do dia nos Cadernos abertos e meta escolhida pela pessoa (81), mover e copiar lições entre Cadernos (82), adiar lições e modo férias, sem zerar a sequência (83), busca nos Cadernos abertos (84) e estudo rápido de 5 minutos com "continuar de onde parei" (85).
- README: nova seção "De onde vieram as ideias" (Decisão 46), a parte filosófica do app, que liga a cada ideia os personagens que a inspiraram (Kakashi, Barba Negra, Orochimaru, All For One, Kuroro, Yuu Otosaka, Kurapika, Cell, Brainiac e Amazo) e fecha com _We Are the World_. O Kakashi e o Kuroro saíram da lista de easter eggs e foram para essa seção. O Prompt 50 pede as falas oficiais em inglês e espanhol, conferidas na fonte.
- Prompts renumerados: os antigos 81 a 84 (voz própria, ouvir e lembrar, capturar expressões e validação) passam a 86 a 89, e a rodada de aprendizagem vai do 64 ao 89. A validação final (89) passa a cobrir os prompts novos.

## [3.24.6] - 2026-12-05

### Documentação

- Mais cinco sugestões aprovadas (Decisão 43), com prompts novos na rodada de aprendizagem: modo karaokê com letras .lrc e diálogo com duas vozes (78), memorizar pela primeira letra (79) e cartões para imprimir com a frase do dia do Caderno (80).
- Vários Cadernos, com o nome que a pessoa escolher (Decisão 44): cada Caderno é um arquivo próprio, de um idioma ou de um tema, e o README explica a ideia. O Gerenciar ganha a operação de renomear o Caderno (Prompt 24).
- README: mais easter eggs na seção "Referências e easter eggs" (a Torre de Babel, o Kakashi, o Kuroro Lúcifer e o "Eu vou pra Disneylândia!" do Will). O Prompt 50 pede as versões em inglês e espanhol, com as falas conferidas na fonte antes de entrar.
- Prompts renumerados: os antigos 78 a 81 (voz própria, ouvir e lembrar, capturar expressões e validação) passam a 81 a 84, e a rodada de aprendizagem vai do 64 ao 84. A abertura dessa rodada (64) passa a citar as extensões pela numeração certa (56 a 63).

## [3.24.5] - 2026-12-05

### Documentação

- Para todas as culturas (Decisão 41): a filosofia ganha o princípio de acolher idiomas e tradições de todos os povos. Prompts novos: grego, latim, turco, indonésio e malaio (38); a forma latina em cima de todo texto em escrita não latina, com rōmaji, pinyin, romanização do coreano e transliteração do russo e do grego (39); e textos sagrados com referências, como Bíblia, Alcorão e Torá (40). Os idiomas escritos da direita para a esquerda ficam fora do projeto.
- Camadas do texto (Decisão 42): a tradução passa a vir sempre embaixo de cada linha, em sombra, e nunca no fim do arquivo ou em outra coluna; na tela, botões ligam e desligam o original, a tradução e a forma latina, até ficar só a escuta; o PDF e o EPUB seguem o mesmo layout, com as camadas escolhidas no download. O Prompt 39 passa a cobrir as camadas em todos os modos, e o Prompt 36, a tradução da pessoa linha a linha.
- Coreano com romanização, para quem aprende com K-pop (Decisão 40, Prompt 37 novo): romanização revisada calculada do hangul nos modos Palavras, Frases e Texto, no PDF e no EPUB; letras com a romanização linha a linha, como nos sites de letras; e respostas digitadas em romanização no ditado e no quiz. O README ganha mais um easter egg, _Mikrokosmos_.
- Personalização e comunidade (Decisão 39). Prompts novos na rodada de aprendizagem: jardim de lições no painel do Caderno (74), estilo do Caderno e "Por que estou estudando" (75), lição para mandar a alguém, sem o progresso de quem mandou (76), e escrever com as palavras novas (77). O Prompt 35 passa a ler também letras sincronizadas (.lrc).
- Revisão de coerência dos prompts: as pré-condições dos Prompts 17, 20 e 22 passam a contar os prompts novos (16, 19 e 21); o rebrand (46) aponta para a remoção dos formatos antigos certa (47) e leva para o formato final os campos opcionais da v1; a validação manual (45) passa a cobrir os materiais com origem, os idiomas novos e a forma latina; a abertura da rodada de aprendizagem (64) confere também os prompts das Decisões 38 e 39.
- README: nova seção "Referências e easter eggs", no fim, com os easter eggs de Tears for Fears e do BTS e um texto leve sobre quem o app acolhe (o fandom do K-pop, quem é otaku, quem estuda a Bíblia e outros livros sagrados, quem quer ler grego e latim). A filosofia ganha o princípio "Para todas as culturas".
- Prompts renumerados: a rodada atual vai do 14 ao 55, as extensões do 56 ao 63 e a rodada de aprendizagem do 64 ao 81. O `CLAUDE.md`, os três planos e o `prompts/README.md` usam a numeração nova.

## [3.24.4] - 2026-12-05

### Documentação

- Os prompts e as decisões passam a viver só no repositório (Decisão 34). A pasta nova `prompts/` tem um arquivo por prompt (14 a 73), cada um com a caixa "Feito", e um `prompts/README.md` com o passo a passo para executar, o contrato de execução e a lista em ordem. Os prompts já executados (0 a 13) ficam em `prompts/feitos/`. O novo `DECISOES.md` reúne as Decisões 1 a 37, com as alterações marcadas. O Notion fica como arquivo histórico e lista de conferência.
- Prompts novos: nomes do código em inglês, sem mudar os formatos (Prompt 16); aviso quando o navegador não tem voz para o idioma do material (Prompt 19); "Salvar meu Caderno", com o JSON como ação principal do download (Prompt 21); e rōmaji como entrada, para ler texto em rōmaji com a voz japonesa e responder digitando no teclado comum (Prompt 31, Decisão 36).
- A leitura das palavras em japonês ganha a opção rōmaji Hepburn, ao lado de IPA, hiragana e katakana (Prompts 28 e 29, Decisão 35).
- O instalador para computador e a atualização automática saíram do plano: o LLBY fica só no navegador (site, site instalado e extensões). A porta de plataforma e o empacotamento passam para a rodada de extensões (Prompt 53), e o lançamento por tag, para o Prompt 55.
- O rebrand com o formato final (Prompt 42) e a remoção da leitura dos formatos antigos (Prompt 43) saem juntos, num lançamento incompatível só: a 4.0.0, pela branch `release/4.0.0`. Não há mais 5.0.0 planejada.
- Filosofia do projeto registrada (Decisão 37): o app é feito com carinho para a comunidade, e o material de cada pessoa é único e pessoal, com três princípios, educação, estilo e liberdade. Ela aparece no `README.md`, no `CONTRIBUTING.md` e no `CLAUDE.md`, e os prompts dos READMEs em três idiomas (46) e do guia de uso (47) passam a incluí-la.
- Materiais com origem (Decisão 38): letra de música, poema, trecho de livro, de filme ou de série, vídeo, discurso, texto da pessoa ou outra origem, sempre com as frases embaralhadas primeiro e depois o texto na ordem, e com os campos da origem no PDF e no EPUB. Prompts novos: 34 (base comum, letras, poema e meu texto), 35 (livro, filme, série, vídeo e discurso), 36 (tradução lado a lado, completar o texto, estrofes e anotações) e 69 (coleções, índice na ordem e por tema, referência e palavras do material).
- Prompts renumerados na nova ordem: a rodada atual vai até o 51, as extensões vão do 52 ao 59 e a rodada de aprendizagem, do 60 ao 73. O `CLAUDE.md`, o `PLANO-DE-MELHORIAS.md`, o `PLANO-EXTENSOES.md` e o `PLANO-APRENDIZAGEM.md` usam a numeração nova.

### Corrigido

- Ao refazer o JSON de um Caderno leve na janela de acrescentar lição, a data da recuperação vinha do relógio do computador, e não da mesma data usada pelo resto da janela. Perto da meia-noite, o Caderno refeito podia sair com o dia seguinte, e o teste falhava no CI.

## [3.24.3] - 2026-12-05

### Documentação

- Novo `PLANO-APRENDIZAGEM.md`: o plano da rodada seguinte às extensões (Prompts 55 a 67), a partir de uma análise externa do projeto conferida contra o código e as decisões. Entram o contrato dos formatos (JSON Schema e arquivos de referência), tipos conferidos pelo TypeScript sem etapa de build, histórico de revisões, estatísticas de estudo, uma prova de conceito da revisão adaptativa (FSRS), o glossário do Caderno, a gravação da própria voz no shadowing e a captura de expressões no leitor. Ficam de fora a persistência no navegador e o app para celular. É um plano para o futuro: nada dele é implementado antes do Prompt 54.
- Decisão 33 registrada: a partir do formato final (5.0.0), o Caderno e o progresso vão abrir também a versão imediatamente anterior, para que uma atualização não deixe um Caderno de meses sem abrir. Até lá, continua a regra de não migrar.
- O `CLAUDE.md`, o `PLANO-DE-MELHORIAS.md` e o `PLANO-EXTENSOES.md` apontam para o plano novo.

### Corrigido

- A "Etapa 9" do `PLANO-DE-MELHORIAS.md` se chamava "extensões", mas trata dos exercícios extras; o nome mudou para não confundir com a rodada das extensões de navegador.

## [3.24.2] - 2026-12-05

### Documentação

- Novo `PLANO-EXTENSOES.md`: o plano da próxima rodada, com a extensão do LLBY para Chrome, Edge e Firefox. É um plano para o futuro: nada dele é implementado antes de terminar a rodada atual (Prompt 46). O plano avalia a proposta que um colega deixou: mantém o app gratuito, sem conta e com os arquivos como fonte dos dados; usa os mesmos arquivos do site; propõe lembretes de revisão pelo calendário e uma agenda local opcional, sem conteúdo; e registra as decisões do time (lojas, agenda, apoio, "Estudar a seleção" e o foco em estudar no navegador).
- O `CLAUDE.md` e o `PLANO-DE-MELHORIAS.md` apontam para o plano novo e avisam que ele só começa depois do Prompt 46.
- Ajustes no plano da rodada atual (Decisão 31): a revisão final da documentação passou para o fim (Prompt 46) e gera de uma vez os arquivos do guia de uso; a versão instalável virou os Prompts 43 a 45. O aviso de versão nova vai esperar o clique da pessoa para trocar de versão, o instalador para computador vai reaproveitar a lista de arquivos do service worker e carregar o app por um protocolo próprio, e o rebrand passa a explicar o que muda ao renomear o repositório (o caminho do site, não a origem) e a opção de domínio próprio.

### Corrigido

- O comentário do `sw.js` dizia que o app funciona offline. Agora diz que o site é online-first, como o resto da documentação.
- O `PLANO-DE-MELHORIAS.md` citava os prompts antigos da prova de conceito do TTS (27 e 28); agora cita os Prompts 30 e 31.

## [3.24.1] - 2026-12-05

### Documentação

- Revisão dos próximos passos do plano. O PLANO-DE-MELHORIAS.md ganhou a situação atual e as decisões novas: revisão do Caderno pelos modos de estudo, com "Entendi" e "Revisar" nos itens e "Lembrei" e "Preciso rever" na lição; documentação técnica em inglês, português e espanhol; guia de uso no lugar dos manuais; versão instalável (app pelo navegador e instalador para Windows e Linux); e dois passos de CI logo depois da base de qualidade (cobertura das linhas novas em cada PR, CodeQL e revisão de dependências; testes em navegador real com Chromium, Firefox e WebKit, verificação de acessibilidade e EPUBCheck automático).
- Aviso antecipado: quando o app mudar de nome para LLBY (versão 4.0.0), os Cadernos criados na versão 3 deixam de abrir no app. O PDF e o EPUB continuam legíveis em qualquer leitor. O app vai repetir o aviso antes disso.
- CLAUDE.md atualizado: a janela de mudanças da v1 do Caderno fechou na 3.23.0, a versão nova do Caderno sai uma vez por download e os termos da revisão foram definidos.

### Corrigido

- A descrição do app no manifest.json falava só de inglês e de textos criados pelo app. Agora descreve o que o app faz.
- O `package-lock.json` estava na versão 3.22.1 e voltou a acompanhar o `package.json`.

## [3.24.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, editar lições (Prompt 13, P5d e P5e). Na tela Revisar, cada lição de um Caderno aberto mostra a data de criação, a data de revisão e o botão "Editar".
- Palavras e Frases:
  - editar o significado, a nota e o contexto (só Palavras);
  - remover itens, com confirmação;
  - acrescentar itens, um por linha, sem progresso.

  Os itens que ficam mantêm o progresso, os favoritos e a tradução. Um item que já está na lição não entra de novo ("Essa palavra já está nesta lição."). Na comparação (Decisão 19), maiúsculas, minúsculas e espaços nas pontas não contam, e acentos contam.

- Texto: acrescentar parágrafos no fim. As marcações "Revisar" e a tradução alinhada dos trechos antigos continuam valendo. Se a lição tem tradução alinhada, o diálogo conta os trechos novos e pede uma tradução para cada um.
- Variante da lição (Decisão 22): pode ser trocada no "Editar", mantendo o progresso. O idioma do Caderno não muda.
- Salvar gera uma versão nova (`versaoConteudo` + 1) e conta como dia de estudo (Decisão 9). A etapa e a data de revisão da lição não mudam.
- A versão nova abre no diálogo de download, com o aviso "Lição editada, mas falta revisar X lições" na tela, no PDF e no EPUB. Na lista, o Caderno passa a ser a versão editada, com o selo "Editado no app, ainda não baixado". O arquivo enviado nunca é alterado e o formato não muda.
- Textos novos nos 8 idiomas da interface.

### Mudado

- "Criar Caderno" e "Incrementar ao Caderno" na tela Estudo passam a usar sempre todos os itens do material, sem depender da seleção da exportação em PDF e EPUB.

## [3.23.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, criar, converter e incrementar (Prompt 12, P5a, P5b, P5c, P5g e P7): "Criar Caderno" e "Incrementar ao Caderno" na área de exportação das telas Estudo e Texto, junto das opções PDF e EPUB, e "Converter em Caderno" em cada PDF ou EPUB de material avulso aberto na tela Revisar. O material entra como lição com o progresso de cada item; a lição registra `dataCriacao` e `horaCriacao`.
- Incrementar aceita o JSON, o PDF ou o EPUB do Caderno, validados antes de qualquer alteração (arquivo de outra versão ou que não é um Caderno é recusado). O Caderno completo enviado sem o JSON mostra o aviso da Decisão 11; o leve sozinho pede o JSON e oferece "Refazer o JSON a partir das lições"; a cópia quebrada segue o tratamento do Prompt 11. O arquivo enviado nunca é alterado.
- Versão nova para download: status do caderno, o aviso "Lição nova adicionada, mas falta revisar X lições" quando há revisões pendentes, a lista de lições e o painel do Prompt 10 (JSON sempre oferecido, PDF e EPUB à escolha, ZIP ou um botão por arquivo, mesmo nome-base). O PDF e o EPUB saem com o evento da lição nova, e o aviso da cópia quebrada é consumido uma vez por versão.
- Textos novos nos 8 idiomas da interface.

### Mudado

- Idioma do Caderno (Decisão 22): o campo `idioma` guarda só o idioma-base (`"en"`, `"pt"`), escolhido ao criar e fixo depois; cada lição guarda a variante em `conteudo.idioma`, que pode ser trocada ao criar, converter e incrementar (seletor só em inglês e português). `validarCaderno` e `incrementarSessao` exigem a mesma base em todas as lições, e material em outro idioma é recusado: "Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele.". Mudança dentro da janela da v1 (Decisão 13): um Caderno com o idioma de variante é recusado.
- PDF e EPUB do Caderno: a capa e o painel mostram o nome do idioma-base ("Inglês"); o cabeçalho de cada lição mostra a variante ("Idioma: Inglês (Reino Unido)"); a lista de lições do app também. O sumário não mostra a variante.
- "Refazer o JSON a partir das lições" lê o idioma-base na capa e a variante no cabeçalho de cada lição; o PDF deixa de perder o idioma de cada lição.
- "Baixar tudo (ZIP)": se o PDF ou o EPUB falhar, o ZIP sai com os arquivos que deram certo (no jeito separado, o JSON sempre vai) e o app informa qual faltou.

## [3.22.1] - 2026-12-05

### Documentação

- Plano de melhorias, Decisão 22: um idioma por Caderno, com a variante em cada lição. O campo `idioma` do Caderno passa a guardar só o idioma-base (`"en"`), escolhido ao criar e que não muda; cada lição guarda a variante (`"en-US"`, `"en-GB"`) e a mostra no cabeçalho do PDF e do EPUB e na lista do app. A variante pode ser trocada ao acrescentar a lição e no "Editar", nunca no Gerenciar; material em outro idioma é recusado; palavras repetidas contam entre variantes; voz e fonética seguem a variante da lição. Atualizados P5a a P5d e P5f. A mudança no formato do Caderno e no código fica para o Prompt 12, dentro da janela da v1 (Decisão 13).

## [3.22.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, "Refazer o JSON a partir das lições" (Prompt 11, P10b, Decisão 11): no Caderno com a cópia do JSON quebrada e no Caderno leve aberto sozinho, a tela Revisar oferece refazer o JSON lendo as lições do próprio PDF ou EPUB, sem OCR. Antes de confirmar, o app mostra quantas lições, itens e dias de estudo voltaram e a lista exata do que se perdeu. O JSON refeito é uma nova versão do Caderno, com o campo opcional `recuperadoEm` (v1, dentro da janela da Decisão 13) e o selo "JSON refeito a partir das lições"; só a cópia quebrada também grava `copiaQuebradaEm`.
- Leitores em `js/epub/caderno-recuperar.js` (estrutura do XHTML, sem depender das classes de CSS) e `js/pdf/caderno-recuperar.js` (texto posicionado do pdf.js, calibrado pela etiqueta da lição, então um PDF passado por "imprimir como PDF" continua legível), com a montagem em `js/study/caderno-recuperar.js`.
- Recusas com a explicação: PDF gerado com a interface em japonês, chinês ou russo (os rótulos saem como imagem), PDF sem texto (digitalizado ou só imagem), PDF só com lições em imagem e arquivos que não se reconhecem (como as conversões PDF ↔ EPUB do Calibre). Com a interface em alfabeto latino, as lições de material em japonês, coreano, chinês ou russo perdem o conteúdo no PDF e entram na lista de perdas; o EPUB recupera essas lições.
- Fidelidade medida nos testes: 98% dos campos visíveis (48 de 49) no EPUB, com a interface nos 8 idiomas, e no PDF, com a interface em português, inglês, espanhol, francês ou italiano; o mesmo número depois de "imprimir como PDF" (simulado) e de converter o EPUB para EPUB no Calibre 8. Os testes ficam em `tests/caderno-recuperar.test.js`, com os arquivos do Calibre em `tests/fixtures/recuperar/`, para o Prompt 16 rodar de novo.
- README: quadro "É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:", com a lista exata, a fidelidade do EPUB e do PDF e os idiomas em que o PDF não recupera ou perde o conteúdo das lições.
- O diálogo de confirmação aceita um conteúdo extra abaixo da mensagem (a lista das perdas), com rolagem.
- Textos novos nos 8 idiomas da interface.

## [3.21.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, cópia quebrada (Prompt 11, P10b, Decisão 11): um Caderno completo com a cópia do JSON alterada ou ausente (convertido, editado ou impresso como PDF fora do app) não é mais recusado. O app avisa na hora que a cópia do JSON foi quebrada e pede o JSON separado ou outro Caderno íntegro do mesmo id; sem os dados, o arquivo aparece em "Cadernos abertos" com o selo "Cópia do JSON quebrada".
- Com o JSON (em qualquer ordem), o Caderno ganha o registro da quebra: `copiaQuebradaEm` (data) e `avisosCopiaQuebrada` (campos opcionais da v1, dentro da janela da Decisão 13). O cartão do Caderno e o painel de download mostram, antes do download, "Na última vez, a cópia do seu JSON de progresso foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema.", e o mesmo aviso vai na área de metadados do PDF e do EPUB baixados.
- Regra do aviso: aparece nos três downloads seguintes (cada versão baixada conta uma vez; o JSON, o PDF e o EPUB da mesma versão levam o mesmo contador) e some antes se a pessoa abrir um Caderno completo íntegro do mesmo id. `copiaQuebradaEm` fica como registro.
- Textos novos nos 8 idiomas da interface.

### Alterado

- Identificação visível do painel com o modo do arquivo: `aprendendo-palavras · <id> · v<versão> · <AAAA-MM-DD> · <leve|completo>`. Um Caderno leve impresso de novo continua leve ("Aguardando o JSON"), sem registro de quebra; uma identificação sem o modo conta como completo.
- Marcador completo sem a soma passa a ser lido e tratado como cópia ausente.
- A leitura da identificação visível tolera espaços a mais em volta do "·" e quebras de linha no meio, e o EPUB deixou de partir a linha em qualquer letra (`overflow-wrap: break-word` no lugar de `word-break: break-all`). Conferido com o Calibre 8: o EPUB completo convertido (EPUB para EPUB e EPUB para PDF) é reconhecido como cópia quebrada, e o leve continua leve.

## [3.20.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, download e avisos (fase P10, Decisão 11): na tela Revisar, cada Caderno aberto ganha o painel "Baixar arquivos do Caderno", com os dois jeitos de guardar (JSON e Caderno leve, separados, recomendado; ou só o Caderno completo) e os formatos (PDF e/ou EPUB). "Baixar tudo (ZIP)" e um botão por arquivo, todos com o mesmo nome-base; o JSON puro tem sempre o seu botão, também no "só o Caderno", em que fica fora do ZIP. As funções ficam em `js/services/caderno-arquivos.js` (`gerarArquivoCaderno`, `gerarZipCaderno`, `baixarArquivoCaderno`, `baixarZipCaderno`), para os fluxos de criar, incrementar, revisar e gerenciar (Prompts 12, 13, 15, 18 e 19) reaproveitarem.
- Avisos, só quando há Caderno em uso: lembrete fixo no topo da tela Revisar; aviso de baixar separados sempre que a escolha é "Só o Caderno completo"; ao abrir um Caderno completo, o mesmo aviso e a oferta "Baixar agora o JSON e o Caderno leve (ZIP)"; e, quando arquivos do mesmo Caderno têm versões diferentes, qual é o mais recente (e se falta abrir o JSON dele). Quem usa só materiais avulsos não vê nenhum deles.
- README: seções "Dois jeitos de estudar" e "Quais arquivos guardar".
- Textos novos nos 8 idiomas da interface.

### Alterado

- Tela Revisar: com arquivos do mesmo Caderno em versões diferentes, o cartão mostra a versão mais recente que tem os dados, em qualquer ordem de abertura.

## [3.19.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, arquivos (fase P10, Decisão 11): o JSON passa a ser o arquivo principal, e o PDF e o EPUB saem de um de dois jeitos. **Leve** (recomendado, para baixar junto com o JSON): sem a cópia dos dados, só com a identificação do Caderno (id, versão do conteúdo e data de geração). **Completo** (para guardar só o Caderno): com a cópia do JSON compactada e a soma de verificação SHA-256. No PDF, a cópia vai compactada (deflate) nas propriedades; no EPUB, vai no arquivo `OEBPS/caderno.json`, que o ZIP do EPUB já compacta (passou no EPUBCheck sem erros nem avisos).
- Painel de estudo do PDF e do EPUB: seção "Arquivos do Caderno", antes do calendário, com os avisos do modo (no completo, "Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados." e "Para reabrir no app, não converta nem edite este arquivo em outros programas.") e a identificação visível `aprendendo-palavras · <id> · v<versão> · <AAAA-MM-DD>`, só com caracteres latinos, que continua texto no PDF em qualquer idioma da interface.
- Reabertura: o Caderno completo é aberto só se a soma conferir. Cópia alterada ou ausente (inclusive um PDF impresso de novo ou um EPUB convertido, reconhecidos pela identificação visível) é recusada com mensagem clara; a recuperação vem no Prompt 11. O Caderno leve aberto sozinho aparece na lista "Cadernos abertos" como "Aguardando o JSON", com o aviso de que depende do JSON, e se junta ao Caderno quando o JSON do mesmo id é aberto, em qualquer ordem.
- Textos novos nos 8 idiomas da interface.

### Alterado

- Formato do Caderno (v1, dentro da janela da Decisão 13): novo marcador `aprendendo-palavras:caderno:v1:leve:…` ou `…:completo:…`, no lugar do JSON inteiro em base64; o `id` do Caderno só aceita letras latinas sem acento, números, ponto, hífen e sublinhado (até 100 caracteres).
- O PDF e o EPUB do Caderno saem leves quando nenhum modo é escolhido. O PDF do Caderno é baixado pelo mesmo caminho do EPUB (`gerarPdfCaderno` e `gerarArquivoEpubCaderno` devolvem os bytes para o download).
- Teto medido de novo nos dois modos, em `docs/FORMATO-CADERNO.md`.

## [3.18.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, sumário com datas (fase P9c): cada lição do sumário do PDF e do EPUB mostra "Lição {n} · Modo · nome" (na ordem de cada idioma, como "第 1 课") e, abaixo, "Revisar em <dia da semana, data completa>". As lições atrasadas e as de hoje (na data de geração) ganham uma marca colorida com texto, "Atrasada" ou "Para hoje", e a marca "Pendente" quando há dia de estudo hoje sem revisão concluída hoje. A classificação vem de `situacaoRevisoes` (`marcasRevisao`). Os links do sumário do PDF e a navegação do EPUB continuam iguais.
- Calendário de estudo das últimas 12 semanas completas (`calendarioEstudo` e `montarCalendario`), um quadrado por dia, com hoje em destaque e o primeiro dia da semana conforme o idioma da interface (domingo em português, inglês e japonês; segunda-feira nos demais). No PDF fica numa página própria, logo antes do sumário, com um "x" nos dias de estudo (legível impresso e sem cor); no EPUB, uma tabela simples com o mesmo período, o "x" e o rótulo de cada dia.
- Tela Revisar: o cartão de cada Caderno aberto (JSON, PDF ou EPUB) mostra o calendário calculado com a data de hoje e a próxima revisão. Cada dia tem um rótulo para leitores de tela (data e "estudou" ou "não estudou"), e o calendário segue o tema escuro e cabe na largura do celular.
- Textos novos nos 8 idiomas da interface.

### Alterado

- PDF do Caderno: o sumário começa uma página depois, por causa da página do calendário, e a linha de cada lição não mostra mais "Criado em" (a data continua no cabeçalho da lição).
- PDF: o texto desenhado como imagem (russo, japonês, chinês) informa a largura real ocupada, usada nas etiquetas das marcas.

## [3.17.1] - 2026-12-05

### Corrigido

- Lista "Cadernos abertos": no celular, "Sequência atual" e "Recorde" não quebram mais a linha no meio do valor.
- Traduções do painel de estudo: "Situação em" em espanhol, francês e italiano e o aviso de revisões pendentes em japonês e chinês ficaram mais naturais.

### Alterado

- Plano de melhorias: conferência visual do painel registrada (Edge nos temas claro e escuro, em computador e celular; pdf.js; Calibre); o que falta (aparelhos reais e falantes nativos) ficou em itens próprios. Os itens de lição nova (P5c), edição (P5d) e revisão (P6) dizem como registrar o dia, preencher `ultimaRevisao` e passar o `evento` ao gerar o PDF e o EPUB.

## [3.17.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, painel de estudo no PDF e no EPUB (fase P9b): uma área de metadados antes do sumário, montada uma vez em `montarPainel`, com "Situação em <data de geração>", os dados do Caderno, a última revisão no app (com o aviso de que aberturas fora do app não são registradas), sequência atual, recorde, total de dias, "Estudo interrompido em", status, lições atrasadas e para hoje, próxima revisão e o aviso de revisões pendentes depois de lição nova ou editada. No PDF é uma página própria; no EPUB, o capítulo `painel.xhtml`, com entrada no sumário.
- Lista "Cadernos abertos" da tela Revisar: "Hoje você precisa revisar X lições" (com as atrasadas) ou "Hoje não tem nada para revisar", sequência atual, recorde e status, calculados com a data de hoje.
- Textos novos nos 8 idiomas da interface.

## [3.16.0] - 2026-12-05

### Adicionado

- Caderno de Estudos, histórico de estudo (fase P9b, primeira parte): campos `diasEstudo` (dias de estudo, em ordem e sem repetição, até 3650), `ultimaRevisao` (última revisão concluída no app) e `horaCriacao` de cada lição, obrigatórios na versão 1 do formato (janela da Decisão 13). O Caderno nasce com o dia da criação, a lição nova registra o dia, e `registrarDiaEstudo` acrescenta o dia da revisão e da edição de uma lição.
- Cálculos puros do painel de estudo em `js/study/caderno-estudo.js`: sequência atual, recorde, total de dias, "Estudo interrompido em", situação das revisões (atrasadas, para hoje e futuras, com a próxima revisão), status do Caderno em seis textos, revisões pendentes e o aviso depois de lição nova ou editada.
- `formatarDataExtenso`: data por extenso com o dia da semana, no idioma da interface.
- Textos do status, dos avisos e das mensagens de validação nos 8 idiomas da interface.

## [3.15.2] - 2026-12-04

### Alterado

- Plano de melhorias, checkup dos prompts (Decisões 19 a 21):
  - palavras repetidas entre lições do Caderno (P5f): cada lição é independente, e a palavra que já está numa lição anterior do mesmo modo aparece com outra cor, um aviso e um link para a lição mais antiga, no app, no PDF e no EPUB, sem campo novo no JSON; o "combinado" continua juntando os repetidos como hoje;
  - a edição de uma lição fica no app, ao abrir o Caderno, com um botão por lição, e a palavra que já está na mesma lição não entra de novo (P5d);
  - novos campos do Caderno na v1, antes do Prompt 12: `ultimaRevisao` e `horaCriacao` de cada lição (P9b);
  - as operações do Gerenciar não mudam `versaoConteudo`; ela sobe uma vez, ao baixar a versão nova (P8a);
  - o mapa de páginas do EPUB usa os mesmos parâmetros do PDF, e a técnica do visualizador e a mudança na CSP ficam definidas no Gerenciar em EPUB (P8c);
  - a revisão do Caderno permite marcar palavras ou frases como fáceis ou difíceis (P6);
  - a opção de fonética fica na memória e no arquivo gerado, sem nada gravado no navegador, e a leitura em kana usa o campo `leituraKana` (P11);
  - o rebrand sobe a versão para 4.0.0 e a remoção dos formatos antigos, para 5.0.0;
  - o título dos vídeos fica em inglês na imagem, com o português e o espanhol nas legendas (R2).
- Prompts renumerados de 0 a 35: entra o Prompt 14 (palavras repetidas), a escolha do trecho de arquivos externos é dividida nos Prompts 23 e 24 (P12), e os READMEs e o histórico do projeto ganham o Prompt 31.

## [3.15.1] - 2026-12-04

### Alterado

- Plano de melhorias: hiragana e katakana no japonês (Decisão 18). A leitura em kana entra na fonética do modo Palavras (fase P11, Prompts 19 e 20), e a escrita da interface em japonês (漢字かな, ひらがな ou カタカナ) ganha a fase P13 (Prompt 21). Os prompts seguintes passam a 22 a 32.
- Plano de melhorias, revisão de coerência:
  - o sumário com datas passa do painel de estudo para a etapa do calendário (P9c);
  - a classificação das revisões fica só no painel (P9b) e é reutilizada pela revisão e pelo Gerenciar;
  - a edição de uma lição conta como dia de estudo (P5d), com aviso se houver revisões pendentes;
  - a fase P5 passa a dizer "lição";
  - a recuperação do JSON pelo PDF fica registrada como indisponível com a interface em japonês, chinês ou russo, e o conteúdo de material nesses idiomas e em coreano não é recuperável pelo PDF (P10b).

## [3.15.0] - 2026-12-04

### Alterado

- O Caderno de Estudos passa a chamar cada parte de "Lição" no lugar de "Sessão" (Decisão 10), nos oito idiomas: capa e cabeçalhos do PDF e do EPUB ("LIÇÃO 1 · PALAVRAS", "Lições: 2"), lista "Cadernos abertos" da tela Revisar ("2 lições") e mensagens de validação do Caderno. Em inglês "Lesson", em espanhol "Lección", em francês "Leçon", em italiano "Lezione", em russo "Урок", em japonês "レッスン" e em chinês "课". O cabeçalho segue a ordem de cada idioma: em chinês fica "第 1 课".
- A legenda de revisão dos PDFs e EPUBs, avulsos e do Caderno, passa a dizer "itens destacados precisam de atenção na próxima revisão." no lugar de "na próxima sessão.".
- Os dados e o comportamento não mudam: o formato do Caderno continua na versão 1, com o campo `sessoes`, e os capítulos do EPUB continuam `sessao-N.xhtml`. Nos materiais avulsos, "sessão" continua no sentido do tempo de estudo ("Sessão encerrada").

## [3.14.0] - 2026-12-04

Publica para quem tem o app instalado o que entrou na `main` desde a 3.13.1 (PRs #30 a #32).

### Adicionado

- Progresso da sessão em JSON. "💾 Salvar progresso (JSON)", ao lado das exportações PDF e EPUB nas telas de estudo e de texto, baixa o material (o mesmo pacote do PDF e do EPUB) e o estado da sessão: itens na ordem estudada, item atual, itens vistos, tempo, marcações da escuta ativa, trecho atual do leitor e palavras capturadas com contexto. O nome segue o padrão `progresso_<título>_<data>_<hora>.json`.
- "💾 Abrir progresso salvo (JSON)" na tela inicial. O arquivo é validado por inteiro (tamanho até 5 MB, JSON, identificação, versão, campos e tipos) antes de abrir a tela do material; nas telas de estudo aparece "Continuar de onde parou". Arquivos de outra versão são recusados, sem migração. Formato em `docs/FORMATO-PROGRESSO.md`.
- Aviso "Sair sem salvar o progresso?" ao sair de uma tela de estudo ou de texto por um link ou pelo botão "voltar" com progresso não salvo.
- Modelo do Caderno de Estudos em JSON (`js/study/caderno.js`), ainda sem interface: criar o Caderno com a primeira sessão, acrescentar sessões sem alterar as anteriores (`versaoConteudo`), calcular a próxima revisão com a escada de 1, 3, 7, 14, 30 e 60 dias e validar o arquivo, recusando outras versões sem migração. Formato em `docs/FORMATO-CADERNO.md`.
- PDF e EPUB do Caderno de Estudos, gerados a partir do JSON e ainda sem botões na interface: capa (com imagem opcional ou capa padrão), sumário (com links internos no PDF), uma sessão por página nova ou capítulo, com "Criado em", "Revisar em", "Etapa" e "Intervalo", e o mesmo conteúdo dos materiais avulsos. Os dois levam o JSON inteiro do Caderno, com marcador próprio, e o PDF devolve o mapa de páginas de cada sessão. Teto medido em `docs/FORMATO-CADERNO.md`.
- A tela Revisar reconhece o Caderno em JSON, PDF ou EPUB e o mostra numa lista própria, "Cadernos abertos", separada dos materiais. Cadernos de outra versão do formato são recusados, sem migração.
- Textos novos nos oito idiomas da interface. As traduções ainda não passaram por revisão de falantes nativos.

### Alterado

- Revisão do plano de melhorias: novas fases P9 ("Lição", painel e calendário), P10 (arquivos do Caderno e recuperação do JSON), P11 (fonética) e P12 (escolher o trecho), etapas do TTS ligadas ao fluxo e política de versão: todo PR sobe a versão, porque a `main` é publicada direto no site.
- O `CLAUDE.md` passa a citar os formatos do Caderno e do progresso, a regra de PDF e EPUB andarem juntos, os textos nos 8 idiomas e a versão em todo PR.

## [3.13.1] - 2026-12-03

### Alterado

- O README deixa de prometer uso offline. O cache do PWA acelera o carregamento, mas o site é online-first; os arquivos baixados (PDF, EPUB, MP3) continuam utilizáveis sem internet.
- A documentação deixa de prometer a leitura de arquivos de versões anteriores. Uma mudança de formato passa a valer só para os arquivos novos, sem migração; a leitura antiga que ainda existe no código é temporária e será removida (ver `PLANO-DE-MELHORIAS.md`). O comportamento do app não muda nesta versão.
- O plano registra a aprovação do rebrand para LLBY, com identificadores em inglês (Fase Q). O código continua em português até a etapa do rebrand.
- Fluxo do repositório: o Prettier exige fim de linha LF, a CI roda em todo pull request e a `main` só recebe mudanças por PR com a verificação aprovada.
- O jsPDF do site passa da 3.0.1 para a 4.2.1, a mesma versão usada nos testes (um teste confere se as duas coincidem). A 4.2.1 só usa recursos de JavaScript que o app já exige, então os navegadores atendidos continuam os mesmos.

### Segurança

- A leitura de PDFs passa a usar `isEvalSupported: false` no pdf.js 2.16, a proteção indicada para a CVE-2024-4367. O risco já era baixo, porque o app não desenha páginas de PDF e a Content-Security-Policy bloqueia `eval`. O pdf.js continua na 2.16 porque as versões 4+ exigem Chrome 125+ e Safari 18+; a atualização foi registrada no plano de melhorias.

## [3.13.0] - 2026-12-03

### Adicionado

- Exportação EPUB 3 nos modos Texto, Frases e Palavras, com o botão "📚 Exportar EPUB" ao lado do PDF. O arquivo usa o mesmo título, idioma e metadados do PDF, inclui o contexto, o significado e a nota das palavras quando existem, e acrescenta a tradução no fim quando essa opção está ligada. É gerado no navegador com o fflate, carregado sob demanda; nenhum texto é enviado a serviços externos. Estrutura e escolha da biblioteca em `docs/FORMATO-EPUB.md`.
- O EPUB faz o mesmo que o PDF: traz o mesmo conteúdo (cabeçalho, destaques de revisão, favoritos, fonte, checklist e dica), guarda o pacote de dados no OPF e pode ser reaberto para retomar a revisão. Novos módulos em `js/epub/` (exportação, importação e carregamento do fflate), separados do PDF.
- Área de importação de EPUB na tela Revisar, logo abaixo da área de PDF. EPUBs de outras fontes, sem DRM, são abertos como texto para ouvir, estudar frases ou extrair palavras.
- Kit de estudo EPUB + MP3 e "📚 Exportar EPUB combinado" na tela Revisar.
- Botão, mensagens e erros do EPUB nos oito idiomas da interface. As traduções novas ainda não passaram por revisão de falantes nativos.

### Corrigido

- PDFs de outras fontes que posicionam cada letra separadamente (espaçamento entre letras) eram lidos com espaço entre todas as letras ("O h o m e m"), o que impedia o estudo de palavras. As linhas afetadas agora são reconstruídas com as palavras corretas; as demais linhas e os PDFs comuns não mudam.
- Arquivos de outras fontes (PDF, EPUB, TXT) abriam sempre em inglês. Agora o idioma é detectado no próprio texto, no navegador, entre os idiomas do app; sem certeza, continua o padrão. No EPUB, um idioma declarado errado (comum em livros convertidos pelo Calibre) é corrigido pelo idioma do texto.
- Em EPUBs convertidos de MOBI, o sumário que aparece como capítulo comum ("Table of Contents") não entra mais no texto.

### Alterado

- A preparação do pacote de exportação (validação e tradução opcional) passa a ficar em `prepararPacoteExportacao`, compartilhada entre PDF e EPUB. `formatarDataCurta` passa para `js/core/utils.js`, e o diálogo do kit recebe o formato do arquivo. O PDF continua igual.

## [3.12.1] - 2026-12-03

### Corrigido

- Textos das telas internas, estados, mensagens e fluxos de exportação que continuavam em português passam a seguir o idioma da interface nos oito idiomas, inclusive os montados com números e nomes. As traduções novas ainda não passaram por revisão de falantes nativos.
- O PDF combinado da tela de revisão usa os rótulos no idioma da interface.
- O material do usuário em opções do quiz, ditado, lacuna, vocabulário capturado e listas não é mais alcançado pela tradução da interface.

### Removido

- Helper `raw()` de `js/core/dom.js`, sem uso no código da aplicação.

## [3.12.0] - 2026-12-03

### Adicionado

- Bloco "Apoie o projeto" no fim de todas as telas, com Pix, Bitcoin (BlueWallet) e HiddenSwap: QR codes no computador, botões no celular, endereço de Bitcoin copiável e imagens disponíveis offline.
- Rótulos do PDF exportado (títulos, legenda, checklist, dicas e rodapés) no idioma da interface, com rótulos em escritas não latinas rasterizados.
- Demonstração em vídeo e GIF no README, gravada com o reshoot a partir do roteiro versionado em `demo/`.
- Seletor de idioma da interface para oito idiomas e suporte inicial à localização, ainda parcial, dos textos e controles da aplicação.
- Estudo bilíngue alinhado no modo Textos: traduções fornecidas pela pessoa podem ser ouvidas separadamente e exportadas em pares no PDF.
- Repetição A–B de trechos arbitrários selecionados no texto, com cancelamento e sem incluir traduções alinhadas no trecho original.
- Preferências compactas de estudo e idiomas de interface/origem/destino no pacote PDF v3, preservando compatibilidade com materiais antigos e sem persistência no site.
- Modo shadowing opcional no leitor de textos: ocultar/revelar o texto e pausa automática para repetir cada frase.
- Exportação de MP3 com tags ID3v2.3 para título, tipo, idioma e data de revisão; listas podem ser embaralhadas mantendo a numeração do PDF.
- Importação local de SRT/VTT, treino cloze com áudio, links de consulta, destaque temporário de vocabulário e exportação TSV para Anki.
- Metadados de significado, nota e progresso por item no PDF; filtros e fila de revisão usam os dados do arquivo sem persistência no site.
- Presets de MP3, estimativa de tamanho, métricas locais por etapa e preparação/codificação em Workers com cancelamento.
- Plano de melhorias reformulado em torno de listening e arquivos portáteis, sem geração de conteúdo, conta ou persistência no site.

### Alterado

- Idioma da interface, idioma de origem e idioma de destino agora são configurações separadas; a escolha do idioma da interface vale somente durante a visita.
- A exportação PDF preserva traduções alinhadas, preferências compactas e metadados opcionais no pacote, mantendo explícita a escolha do conteúdo a incluir.
- A versão do app e o cache do service worker foram atualizados para incluir o novo módulo de localização.
- A tela inicial agora apresenta **Textos**, **Frases** e **Palavras** como opções independentes, além do acesso separado para abrir arquivos de estudo ou revisão.
- O modo Frases inclui escuta ativa: ouvir antes de revelar, classificar a compreensão e exportar as frases para revisão.
- O leitor de textos permite capturar palavras com a frase de origem; o contexto acompanha o flashcard e o PDF de palavras.
- O README inclui formas de apoiar o projeto e atualiza os fluxos de estudo com escuta ativa e vocabulário contextual.
- A abertura de arquivos agora destaca PDFs externos com texto selecionável e explica que PDFs digitalizados sem texto selecionável não são suportados.
- README, roadmap e capturas de tela acompanham o fluxo atualizado de abertura e estudo de arquivos.
- A exportação MP3 move o pós-processamento e a codificação para Worker para reduzir bloqueios da interface.
- O modo Palavras recebe termos soltos e não remove palavras comuns informadas explicitamente.
- Os PDFs de cada modo têm nomes com o tipo, o título e a data; README, roadmap e documentação do formato foram atualizados.
- Kit, PDF e MP3 voltaram a estar disponíveis como três ações explícitas nas telas de exportação; os MP3s agora também incluem tipo, título e data no nome.

## [3.11.0] - 2026-11-21

Fluxo centrado no material escolhido pela pessoa e sem persistência entre visitas.

### Alterado

- Tela inicial e navegação simplificadas para colar texto ou revisar um PDF.
- A criação de textos por tema, a configuração de chave Gemini e a tela de progresso foram removidas.
- Texto, preferências e andamento de estudo ficam somente na memória da página. PDFs baixados continuam sendo a forma de guardar materiais e datas de revisão.
- A tradução opcional do PDF usa apenas a API nativa do navegador, quando disponível.
- O player não chama a síntese de voz quando não encontra uma voz compatível com o idioma selecionado.
- README, arquitetura, roadmap, segurança e capturas foram alinhados ao fluxo atual.

### Removido

- Armazenamento de rascunhos, preferências, histórico e agenda no navegador.
- Geração de texto pela Wikipédia/Gemini e seus componentes de configuração.
- Backup de progresso e exportação JSON da tela Revisar.

## [3.10.0] - 2026-10-19

Criação de textos bem mais rápida.

### Alterado

- **Textos escritos em partes ao mesmo tempo**: 2 a 4 partes de ≈ 450 palavras, todas pedidas juntas, cada uma com um trecho do roteiro (no “Mergulhar no tema”, um trecho seguido do artigo da Wikipédia). Em teste com um Gemini simulado, o intermediário caiu de ~25 s para ~8 s e o fluente de ~25 s para ~9 s, já com o tamanho completo.
- **Raciocínio baixo** no Gemini (resposta mais rápida); se o modelo não aceitar o ajuste, o app segue sem ele.
- Só as partes que ficarem difíceis demais para o nível são simplificadas (antes, o texto inteiro era reescrito).
- No máximo 2 pedidos para continuar um texto curto (antes, 3).
- Wikipédia: buscas em inglês e em português em paralelo; artigo guardado durante a visita (“Gerar de novo” não busca de novo).

### Adicionado

- **Barra de progresso** em Criar textos: porcentagem, palavras escritas, tempo e partes prontas.
- **Preferência da IA** em Configurações: **Qualidade (Gemini Flash)** ou **Rapidez (Flash-Lite)**, ambos grátis; se o Flash-Lite não estiver disponível para a chave, o app usa o Flash.

## [3.9.1] - 2026-10-19

### Corrigido

- **Tela vazia depois de uma atualização.** O service worker montava a versão nova com arquivos vindos do cache HTTP do navegador (o GitHub Pages permite guardar cada arquivo por 10 minutos), então podia misturar arquivos de versões diferentes — por exemplo, um `main.js` novo importando algo de um arquivo antigo —, e o app não abria. Agora a instalação busca os arquivos direto do servidor (`cache: 'reload'`).

### Adicionado

- Se o app não abrir em 6 segundos, aparece o aviso “O app não carregou” com o botão **Atualizar o app**, que limpa o cache do modo offline e recarrega (o progresso e o modelo de voz do MP3 são mantidos).

## [3.9.0] - 2026-10-19

Revisão geral do app e da documentação.

### Adicionado

- **Número da versão no rodapé**, bem pequeno, à direita (vem de `js/config.js`; um teste garante que é igual ao `package.json` e ao service worker). O modelo de relato de problema pede essa versão.

### Alterado

- Capturas de tela da documentação refeitas com o app atual (inclui a página de tradução do PDF).
- Documentação revisada: README (tamanho por nível, tradução, compatibilidade da tradução, testes, publicação), ARQUITETURA (arquivos da exportação de áudio), FORMATO-PDF (ordem do layout), ROADMAP, CONTRIBUTING e descrição do PWA.

### Corrigido

- O aviso “a parte final veio da Wikipédia normal, que é mais difícil” aparecia também no nível intermediário; agora só no iniciante.
- Em textos da Wikipédia sem IA, a dica “gere de novo” (que traria o mesmo artigo) foi trocada por uma explicação sobre adaptar o nível com a IA.
- Estilo CSS sem uso removido.

## [3.8.0] - 2026-10-19

### Adicionado

- **Contadores de materiais criados** em “Meu progresso”: textos criados, PDFs gerados, MP3 gerados e kits de estudo (também no backup).
- **Importar backup juntando**: ao importar, escolha **Juntar** (soma o progresso do arquivo ao deste navegador) ou **Substituir**. Cada navegador tem uma identificação e guarda os próprios contadores; ao juntar, os contadores de cada origem são combinados pelo maior valor, então importar o mesmo arquivo de novo, ou juntar computador e celular nos dois sentidos, não conta nada em dobro. Sessões, histórico e agenda são unidos sem repetição (a revisão mais adiantada prevalece).
- **Lembrete de backup** discreto na tela inicial quando há progresso e o último backup tem mais de 14 dias; a data do último backup aparece em “Meu progresso”.

### Alterado

- Nome do arquivo de backup: `progresso-aprendendo-palavras_AAAA-MM-DD.json`.
- O total de PDFs exportados não fica mais limitado aos 100 últimos do histórico.

## [3.7.0] - 2026-10-19

### Adicionado

- **Tradução no fim do PDF**, numa página própria, para revisar rápido: nas listas de palavras e frases, cada item traduzido com o mesmo número da lista; nos textos, o texto inteiro com os mesmos parágrafos e títulos. Opção “Incluir a tradução no final do PDF” (ligada por padrão) no fim do estudo, na tela de texto e em Criar textos.
- Tradução pelo Gemini (se houver chave) ou pelo tradutor embutido do Chrome/Edge; sem tradutor, o PDF sai sem ela e o app avisa. Campo opcional `traducao` no pacote do PDF.
- A tradução fica guardada no PDF e é reaproveitada ao exportar de novo e ao combinar listas (só o que falta é traduzido).

## [3.6.0] - 2026-10-19

Textos maiores, arquivos mais simples.

### Alterado

- **O nível define o tamanho do texto**: iniciante 700, intermediário 1.200 e fluente 2.000 palavras, no mínimo (antes: 150 a 1.000, conforme “Tamanho”). O campo “Tamanho” saiu de Criar textos.
- Com o Gemini, se o texto sair curto, a IA continua (até 3 vezes) sem repetir o que já escreveu; textos longos vêm divididos em seções.
- Sem IA, artigos curtos da Simple English Wikipedia são completados com as seções do mesmo artigo na Wikipédia em inglês (o app avisa que essa parte é mais difícil).
- No PDF, os títulos de seção dos textos aparecem em destaque.
- Limite de resposta do Gemini maior (textos de 2.000 palavras não são cortados).
- Contagem de palavras e detecção de títulos unificadas (`text/extract.js`).

### Removido

- **Tradução e glossário**: o PDF, o MP3 e os flashcards ficam só com o conteúdo (texto, frases ou palavras). PDFs antigos com tradução continuam abrindo normalmente.

### Corrigido

- O corte do artigo da Wikipédia podia pular um parágrafo longo e pegar parágrafos das seções seguintes, deixando buracos no texto.

## [3.5.0] - 2026-10-18

### Adicionado

- **Passo a passo ilustrado para criar a chave do Gemini** no painel da IA (Criar textos e Configurações): 4 passos com ilustrações que seguem o tema claro/escuro, dicas para os erros mais comuns e botão **📋 Colar**.

### Alterado

- O painel aceita a chave colada com sobras (aspas, espaços, `GEMINI_API_KEY=…`), avisa na hora quando o texto não parece uma chave (sem gastar um pedido ao Google) e, se o Google recusar, mostra o motivo junto do campo e mantém o que foi colado.

## [3.4.0] - 2026-10-18

Áudio melhor e mais rápido, tradução também no estudo e revisão mais robusta.

### Adicionado

- **Ouvir enquanto gera**: o MP3 começa a tocar assim que os primeiros trechos ficam prontos.
- **Tradução falada no MP3** (opcional, nas listas): “window… janela”.
- **Tradução nos flashcards**: ao estudar um PDF que tem tradução, ela aparece abaixo de cada item (pode ser ocultada).
- **“Mais opções”** recolhido no flashcard e em Criar textos: as telas começam só com o essencial.
- **Content-Security-Policy**: a página só carrega código do próprio site e das CDNs e só conversa com a Wikipédia, o Gemini e o Hugging Face (modelo da voz), protegendo a chave do Gemini.

### Alterado

- **Volume do MP3 nivelado**: o Kokoro termina as frases bem mais baixo do que começa, o que soava como “trechos baixos e rompantes”; agora cada trecho é nivelado e as emendas são suavizadas.
- **MP3 mais rápido**: número do item e palavra num trecho só, frases curtas agrupadas, voz carregada enquanto o PDF do kit é gerado e áudio reaproveitado ao gerar de novo na mesma visita (lista numerada: −35% de tempo).
- **Revisar arquivo**: combina só arquivos do mesmo tipo e idioma; mostra as traduções em “Ver” e um selo “com tradução”; MP3 selecionados junto com os PDFs do kit são ignorados (antes davam erro).
- Textos reabertos mantêm o glossário ao exportar de novo (sem traduzir outra vez), e as palavras/frases tiradas deles levam as traduções para os flashcards.

## [3.3.0] - 2026-10-18

Arquivos de estudo mais completos para quem estuda sozinho.

### Adicionado

- **Kit de estudo (PDF + MP3)** com um clique no fim do estudo, na tela de texto e em Criar textos; os dois arquivos têm o mesmo nome.
- **Tradução para o português no PDF**: abaixo de cada palavra/frase ou, nos textos, numa seção “Glossário”. Usa o Gemini (se configurado) ou o tradutor embutido do Chrome/Edge; sem tradutor, o PDF sai sem tradução e o app avisa. Campo opcional `glossario` no pacote do PDF.
- **MP3 numerado**: nas listas, o áudio fala o número de cada item (“Number 3… window”) para acompanhar no PDF (pode ser desligado).
- **Ignorar palavras muito comuns** (“the”, “to”, “is”…) ao extrair palavras em inglês (ligado por padrão, com opção para desligar).

### Alterado

- Exportação de PDF unificada num só serviço (`js/services/export.js`), usado por todas as telas.
- PDFs combinados em “Revisar arquivo” mantêm as traduções dos arquivos originais.

### Corrigido

- Na tela de texto, a opção de tradução agora aparece ou some quando o idioma é trocado.

## [3.2.0] - 2026-10-18

Versão de simplificação: o app passa a ter uma única IA (Gemini) e um único motor de MP3 (Kokoro), ambos grátis.

### Removido

- **IA no navegador (WebLLM)**: exigia download de 0,9–2,3 GB, placa de vídeo compatível e levava minutos por texto.
- **MP3 pela OpenAI** (pago). Chaves da OpenAI salvas por versões anteriores são apagadas do navegador automaticamente.
- Passo extra de tradução do tema antes de criar textos (desnecessário com o Gemini; economiza um pedido da cota gratuita).
- Sugestões “Não era esse o assunto?” na criação de textos, que mostravam resultados sem relação.

### Alterado

- Configurações simplificadas: idioma, tema, chave do Gemini e vozes do MP3.
- Roadmap reescrito com a visão do app como gerador de material de estudo (PDF e MP3) e novas propostas.

### Corrigido

- Textos da Wikipédia não trazem mais a nota de navegação do topo (“For the American sport, see…”).
- Documentação atualizada (README, SECURITY, formato do PDF, arquitetura, guia de contribuição, modelo de issue) e capturas de tela novas.

## [3.1.0] - 2026-10-18

### Adicionado

- **Criar textos** (novo modo em destaque no menu), grátis:
  - **Diálogo** sobre um tema, com uma voz diferente para cada pessoa;
  - **Mergulhar no tema**: conteúdo explicativo de ½ a 2 páginas a partir da Wikipédia (Simple English para iniciantes), sem precisar de IA; opcionalmente adaptado ao nível;
  - **Texto por nível** (iniciante, intermediário, fluente), com métrica de legibilidade que mostra se o texto ficou no nível pedido. Sem IA, usa a Wikipédia do nível mais próximo.
  - Duas opções de IA: **online** (Google Gemini com chave gratuita — rápida e funciona no celular) e **no navegador** (WebLLM/WebGPU — offline e independente, para computadores com placa de vídeo).
  - Tema pode ser digitado em português: ele é traduzido antes, o texto sai no idioma de estudo e é conferido (com nova tentativa se vier no idioma errado); textos acima do nível pedido são simplificados automaticamente.
- **Exportar MP3** de textos, palavras e frases: voz neural Kokoro no navegador (grátis) ou OpenAI com chave própria; repetições e pausas configuráveis.
- Tela de **Configurações** (idioma de estudo, tema, modelo de IA, vozes do MP3).
- Atribuição da fonte (Wikipédia, CC BY-SA 4.0) no app e no PDF.
- [Roadmap](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/docs/ROADMAP.md) com avaliação do app e plano de melhorias.

### Alterado

- Idioma de estudo padrão para novos usuários: **inglês** (antes, português ou o idioma do navegador).
- No leitor de textos, diálogos não leem o nome do falante e usam duas vozes.
- Notificações não bloqueiam mais cliques (antes podiam cobrir botões de ação); no computador, aparecem no canto superior.

### Corrigido

- “Não agendar” a revisão ao exportar um PDF ainda agendava a revisão padrão.

## [3.0.0] - 2026-10-18

Reescrita completa do app.

### Adicionado

- **PDFs revisáveis:** cada PDF guarda um pacote com os dados exatos do estudo (itens, idioma, título e agenda de revisão), relido com fidelidade total na tela “Revisar arquivo”.
- **Revisão espaçada** (1 → 3 → 7 → 14 → 30 → 60 dias), agenda de revisões e aviso de revisões pendentes na tela inicial.
- Tela única **“Revisar arquivo”**: detecta sozinha PDFs de palavras, frases e textos (novos e antigos), TXT e JSON; permite combinar vários arquivos.
- **Leitor de textos frase a frase** com destaque, clique para pular, repetir frase, pausa entre frases e voltar/avançar.
- **Escolha de voz** por idioma com teste, priorização automática de vozes naturais e aviso quando não há voz instalada.
- Repetição da pronúncia (1×–3×) e velocidade da fala ajustável durante o estudo.
- Navegação no flashcard (anterior/próximo/ouvir) e **atalhos de teclado**.
- Transformar um texto em flashcards de palavras ou frases.
- PDFs com escrita não latina (russo, japonês, chinês, coreano).
- Estatísticas novas: dias seguidos, tempo por tipo de estudo, histórico com títulos.
- Rascunho do texto salvo automaticamente.
- Diálogos próprios (no lugar de `confirm()`), notificações acessíveis e tema que segue o sistema.
- Testes reais (Vitest) cobrindo extração, áudio, sessão, progresso, telas e ida e volta de PDFs; CI com lint e formatação; Dependabot; templates de issue e PR.

### Alterado

- Código migrado para **ES modules nativos**, sem variáveis globais e sem etapa de build.
- Interface redesenhada com CSS próprio (o Tailwind via CDN foi removido): carrega mais rápido, funciona offline e o tema escuro não depende mais de regras `!important`.
- Bibliotecas de PDF carregadas apenas quando usadas (jsPDF atualizado para 3.0.1).
- Dados de progresso e preferências da versão 2.x migrados automaticamente.

### Corrigido

- Modo **Frases** não abria (referência a `CONFIG` inexistente).
- **“Verificar estudo”** não abria (classe `AppAnalisador` inexistente) e nunca contava os itens dos arquivos.
- Palavras com menos de 5 letras (“casa”, “sol”, “the”) eram descartadas do estudo.
- Pausar não parava o temporizador; retomar e “Revisar série” criavam temporizadores paralelos; itens eram mostrados/falados em dobro.
- Sessões registradas duas vezes no progresso.
- “Ver palavras” quebrava ao ocultar a lista e com itens contendo apóstrofo (injeção de HTML).
- Textos do usuário e de arquivos importados agora são sempre escapados.
- Regras do tema escuro vazavam para o tema claro (texto escuro sobre o flashcard roxo).
- Botão flutuante “Voltar ao início” cobria o conteúdo no celular.
- PWA no GitHub Pages: caminhos absolutos, ícones ausentes do repositório e falha na instalação do service worker.
- Bandeiras dos idiomas apareciam como letras (“US”, “BR”) no Windows.
- Tabela de sessões da tela de progresso com HTML quebrado.

### Removido

- Tailwind via CDN, arquivos de rascunho e o relatório `eslint-report.json` versionado.
- Testes que testavam cópias do código em vez dos arquivos reais.

## [2.0.0] - 2026-07-09

- Texto personalizado com leitura em voz alta e exportação em PDF.
- Revisão de textos exportados.
- Tema escuro.
