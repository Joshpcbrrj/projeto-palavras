<div align="center">

<img src="icons/icon.svg" alt="" width="88" height="88" />

# Aprendendo Palavras

**Estude textos, frases ou palavras com áudio e baixe um PDF para revisar depois.**

[![CI](https://github.com/Joshpcbrrj/projeto-palavras/actions/workflows/ci.yml/badge.svg)](https://github.com/Joshpcbrrj/projeto-palavras/actions/workflows/ci.yml) [![Cobertura de testes](https://codecov.io/gh/Joshpcbrrj/projeto-palavras/branch/main/graph/badge.svg)](https://codecov.io/gh/Joshpcbrrj/projeto-palavras) [![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-green.svg)](LICENSE) [![PWA](https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8)](https://web.dev/progressive-web-apps/)

[**Abrir o aplicativo →**](https://joshpcbrrj.github.io/projeto-palavras/)

</div>

## Filosofia

O Aprendendo Palavras é feito com carinho para a comunidade. Cada pessoa estuda com um material único e pessoal: o texto que escolheu, a letra da música de que gosta, o trecho do livro que está lendo, a cena do filme que quer entender. O app segue estes princípios:

- **Educação.** O app existe para ajudar a aprender. É gratuito e de código aberto, e cada funcionalidade precisa ajudar a estudar melhor.
- **Estilo.** O material é da pessoa e tem a cara dela, a começar pelo nome de cada Caderno. O PDF, o EPUB e o Caderno são feitos com cuidado, para dar vontade de voltar a estudar: a tradução acompanha cada linha logo embaixo, e não no fim do arquivo.
- **Liberdade.** Sem conta, sem anúncios e sem rastreio. O app abre os arquivos localmente e eles pertencem a quem estuda. Se autorizar o uso de vozes online, o fornecedor pode processar o texto falado.
- **Para todas as culturas.** Idiomas e tradições de todos os povos são bem-vindos, inclusive para quem estuda a Bíblia, o Alcorão ou outros livros enquanto aprende um idioma. Todo texto em escrita não latina mostra em cima a forma em letras latinas, para quem ainda não lê aquela escrita acompanhar e pronunciar.

## Demonstração

[![Demonstração: colar um texto em inglês, ver as 3 frases encontradas e estudar cada uma como flashcard](docs/demo/demo-final-readme.gif)](docs/demo/demo-final.mp4)

Clique no GIF para ver o vídeo com legendas. A demonstração é gravada com o [reshoot](https://github.com/mumit/reshoot) a partir do roteiro em [`demo/`](demo/BRIEF.md); para regravá-la depois de mudar o app, rode `reshoot run demo/reshoot.toml` (Linux ou WSL).

## Capturas de tela

As imagens abaixo mostram a escolha entre os três modos de estudo, a entrada de material e a revisão do PDF.

| Escolher o modo                                                                                                                | Colar texto                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/menu.png" alt="Tela inicial com as opções Textos, Frases, Palavras e revisão de PDF" width="420" /> | <img src="docs/screenshots/texto-proprio.png" alt="Editor para colar, digitar ou abrir um texto" width="420" /> |

| Estudar frases                                                                                              | Estudar palavras                                                                                                                 |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/frases.png" alt="Entrada de texto para separar e praticar frases" width="420" /> | <img src="docs/screenshots/palavras.png" alt="Entrada de palavras soltas, uma por linha ou separadas por espaços" width="420" /> |

| Ouvir e capturar vocabulário                                                                                                           | Abrir e estudar documentos                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/leitura.png" alt="Leitor de texto com a palavra selecionada e sua frase de origem capturada" width="420" /> | <img src="docs/screenshots/revisar.png" alt="Tela para abrir PDFs e arquivos de estudo ou revisão" width="420" /> |

| Flashcards com contexto                                                                                              | Tema escuro                                                                                    |
| -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/flashcard-contexto.png" alt="Flashcard de palavra com sua frase de origem" width="420" /> | <img src="docs/screenshots/flashcard-escuro.png" alt="Flashcard no tema escuro" width="420" /> |

| Escuta ativa                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/escuta-ativa.png" alt="Flashcard de frase com controles para revelar e classificar a compreensão" width="420" /> |

## O que o aplicativo faz

- **Oferece três modos diretos.** Em **Textos**, cole, digite ou abra um `.txt`/`.md` para ouvir a leitura. Em **Frases**, cole um texto com frases completas. Em **Palavras**, informe palavras soltas, de preferência uma por linha.
- **Ajuda a praticar listening.** Ouça o texto frase a frase, com destaque da frase atual, velocidade ajustável e controles de pausa, repetição e navegação. O modo shadowing oculta o texto e permite revelá-lo quando quiser, com pausa para repetir. Em **Frases**, a escuta ativa permite ouvir antes de revelar e marcar cada frase para revisão; listas de frases e palavras são embaralhadas por padrão.
- **Guarda vocabulário em contexto.** No leitor de texto, selecione uma palavra ou expressão para estudá-la junto com a frase de origem; o contexto aparece no flashcard e no PDF de palavras.
- **Oferece opções de exportação leves.** Gere um kit com PDF ou EPUB e MP3, somente o PDF, somente o EPUB (para ler em e-readers) ou somente o MP3. O EPUB é gerado no navegador, tem o mesmo conteúdo e os mesmos metadados do PDF e pode ser reaberto pelo app como o PDF. O MP3 oferece presets, estimativa de duração/tamanho, prévia, progresso e cancelamento; a preparação e codificação ocorrem em Worker. Os arquivos incluem metadados para identificar o material e sua revisão.
- **Gera PDFs revisáveis.** O PDF pode levar data geral e progresso, significado e nota por item; esses dados só persistem quando o novo arquivo é baixado. Abra-o depois para retomar o estudo, sem conta ou histórico no site.
- **Importa material de outras fontes.** Abra PDFs com texto selecionável, TXT, MD, SRT ou VTT e escolha ouvir textos, praticar frases ou extrair palavras. Legendas são processadas localmente; PDFs digitalizados sem texto selecionável não são suportados.
- **Inclui ferramentas opcionais de prática.** No leitor, capture vocabulário com contexto, destaque temporário, links para dicionário/YouGlish e treino cloze com áudio. Exporte listas de frases/palavras em TSV para Anki; o PDF permanece o arquivo principal de revisão.
- **Mantém a sessão temporária.** Textos, arquivos abertos, preferências e andamento não são guardados entre visitas. Baixe o PDF para manter um material e selecione-o novamente na próxima sessão.
- **Salva o Marcador.** "🔖 Salvar marcador" baixa o material e o ponto em que você parou (item atual, itens vistos, marcações e palavras capturadas). O Marcador é o arquivo `.json` do seu progresso. Na tela inicial (seção "Continuar") e na subpágina Idiomas, "Abrir marcador" continua de onde parou. O app avisa antes de sair de uma sessão sem salvar. Formato em [`docs/FORMATO-PROGRESSO.md`](docs/FORMATO-PROGRESSO.md).
- **Funciona como PWA.** Instale no celular ou computador. O app usa a internet: o cache do PWA só acelera o carregamento e não garante uso offline. Os arquivos que você baixa (PDF, EPUB e MP3) continuam utilizáveis sem internet.

### Fluxo recomendado

A tela inicial é organizada pelo Caderno: **Criar Caderno**, **Abrir Caderno** e **Editar Caderno** no alto; a seção **Criar conteúdo**, com um cartão por tipo (Idiomas, Documentação, Ler, Diário, Música, Conteúdo livre e **Mais tipos**); e a seção **Continuar** (**Abrir conteúdo salvo**, **Abrir marcador** e, com um Caderno aberto, o **Calendário de revisões**, com o que revisar hoje e nos próximos dias, e a entrada da **Fila do dia** quando há algo para hoje). Para ler ou estudar, escolha **Ler**, selecione o formato (PDF, EPUB, SRT ou TXT) e abra o arquivo. Para retomar um conteúdo no editor, use **Abrir conteúdo salvo**.

Todo conteúdo nasce avulso: no editor, **Salvar avulso** baixa o conteúdo em `.shn`, JSON, PDF ou EPUB, e **Abrir conteúdo salvo** o reabre para editar ou adicionar a um Caderno. Um conteúdo de Idiomas reaberto mostra as palavras, as frases ou o texto só para leitura, com **Estudar agora**.

O editor prepara um arquivo por vez. Você pode continuar escrevendo. Se editar durante a geração, o app avisa uma vez que as mudanças ficam para o próximo download. Salve novamente para incluí-las. As etiquetas ficam só no Caderno. Mesmo depois de baixar o avulso, o editor pede confirmação antes de descartar uma etiqueta digitada ou adicionada.

Cada cartão (menos **Idiomas**, que leva à subpágina de estudo) abre o editor geral: tipo, idioma, título, os campos do tipo (a data no Diário) e o campo **Texto**, com a prévia em forma de livro. **Adicionar ao caderno** põe o conteúdo num Caderno aberto (escolhendo a posição), em outro arquivo ou num Caderno novo. Em **Editar Caderno**, escolha um Caderno aberto nesta visita ou use **Abrir outro arquivo**; **Editar um conteúdo** pede o número e o título do conteúdo.

Ao reabrir um Caderno em **Adicionar ao caderno**, você mantém a escolha mesmo se a lista mudar de ordem. O título, o criador e as opções do Caderno novo ficam no diálogo até você fechar. Se o destino ou a posição não existir mais, escolha de novo antes de adicionar.

Dentro de **Editar Caderno**, **Gerenciar páginas e conteúdos** aplica os campos válidos e abre o Caderno escolhido sem pedir o arquivo novamente. A tela indica **Caderno já aberto**. Para guardar as alterações, use **Salvar meu Caderno**. Reabrir o mesmo Caderno com alterações pendentes preserva a edição da visita. Baixe-a antes de trocar de versão.

Para estudar idiomas sem Caderno:

1. Na tela inicial, abra **Idiomas** (nos atalhos) e escolha **Textos**, **Frases** ou **Palavras**.
2. Cole seu material: um texto para leitura, um texto com frases completas ou palavras soltas (uma por linha ou separadas por espaços).
3. Escolha o idioma, ouça e pratique. Palavras informadas diretamente são mantidas mesmo quando são palavras comuns do idioma.
4. Baixe o PDF do modo escolhido. O nome inclui o tipo, o título e a data; a tradução para português é opcional e depende do tradutor nativo do navegador.
5. Em outra visita, use **Abrir arquivo** na tela inicial (PDF, EPUB, SRT ou TXT). PDFs e EPUBs exportados retomam a revisão; os de outras fontes (PDF com texto selecionável, EPUB sem DRM, TXT, MD, SRT e VTT) abrem no visualizador, que mostra as páginas, os capítulos ou as partes do arquivo e deixa usar o arquivo inteiro ou só um trecho: ouvir como texto, estudar as frases ou as palavras, abrir como um conteúdo novo (uma letra com cifra, um trecho de livro) ou copiar. Um Caderno abre direto no card "Cadernos abertos".

Também é possível abrir TXT, MD, SRT e VTT como texto. A agenda de revisão é atualizada no próximo PDF baixado; ela não fica armazenada no aplicativo.

### Dois jeitos de estudar

- **Por conteúdos avulsos, sem Caderno.** Cada material vira um PDF ou EPUB próprio, com a revisão do próprio arquivo. É o jeito mais simples: nenhum dos avisos de arquivos do Caderno aparece.
- **Por um Caderno de Estudos.** Vários conteúdos do mesmo assunto num só lugar, com metadados (título, idioma, criador, capa), revisão espaçada por conteúdo (1, 3, 7, 14, 30 e 60 dias) e um painel com sequência de estudo, revisões do dia e calendário. Crie o Caderno a partir do material que você está estudando ("Criar Caderno", na área de exportação), converta um PDF ou EPUB avulso ("Converter em Caderno", na tela Revisar) e acrescente novos conteúdos a um Caderno aberto ou a outro que você abre na hora, pelo `.shn`, o JSON, o PDF ou o EPUB ("Adicionar ao caderno"). Cada Caderno é de um idioma só (por exemplo, inglês), e cada conteúdo guarda a variante (inglês dos EUA ou do Reino Unido). O app abre o Caderno na tela de revisão, revisa os conteúdos e baixa os arquivos dele. Em **Gerenciar Caderno**, você vê as páginas do Caderno como PDF ou EPUB e apaga páginas e conteúdos, muda a ordem e as datas de revisão e marca os itens como "Entendi" ou "Revisar", com "Desfazer". Formato em [`docs/FORMATO-CADERNO.md`](docs/FORMATO-CADERNO.md).
- **Um Caderno começado do zero.** Na tela inicial, **"Criar Caderno"** abre o Caderno sem precisar de um material antes: escolha o tipo (Idiomas, Música, Poesia, Roteiro, Livro, Frases, Anotações, Culinária ou Misto), o idioma e escreva o primeiro conteúdo; o modo de revisão e as etiquetas ficam em "Mais opções". O Caderno criado abre na tela Revisar, e o botão **"Novo conteúdo"** do card acrescenta outros, escritos no app. Cada tipo aceita os tipos de conteúdo que combinam com ele, mais Anotação, Palavras, Frases, Texto e Texto com tradução; o Caderno de Idiomas aceita só esses quatro últimos, e o Misto aceita todos. Os tipos que o Caderno recebe ficam à vista ao criar e no Caderno aberto. Quer pôr uma Receita num Caderno de Música? O app avisa que o tipo é restrito e oferece **"Tornar Misto"**. No **"Editar Caderno"** do card (e do Gerenciar) você troca o título, o criador e o tipo e, na mesma visita, desfaz o "Tornar Misto": o Caderno volta ao tipo anterior, e os conteúdos de outros tipos continuam lá. Baixe o `.shn` com "Salvar meu Caderno" para guardá-lo.
- **Vários Cadernos, do jeito que você quiser.** Cada Caderno é um arquivo seu, com o nome que você escolher. Tenha um por idioma ou divida o mesmo idioma por temas: "Inglês — Músicas", "Inglês — Trabalho", "Japonês — Animes", "Grego — Novo Testamento". A tela Revisar abre vários ao mesmo tempo, e o site não guarda nenhuma lista: você organiza os arquivos nas pastas que preferir.

### Como revisar um Caderno

1. Na tela **Revisar**, abra o `.shn` ou o JSON do Caderno (um PDF ou EPUB do Caderno pede um dos dois).
2. Em "Cadernos abertos", use a fila de revisões atrasadas e de hoje para passar pelos conteúdos pendentes, um por vez, ou o botão **"Revisar"** de qualquer conteúdo, mesmo antes da data.
3. O conteúdo abre na tela de estudo do modo escolhido: Palavras e Frases em flashcards, escuta ativa, ditado ou quiz; Texto em leitura e shadowing, com a voz da variante do conteúdo. Marque "Entendi" ou "Revisar" nos itens (no Texto, as frases para revisar).
4. Toque em **"Concluir revisão"** e responda pelo conteúdo inteiro: **"Lembrei"** ou **"Preciso rever"**. O app sugere uma resposta pelo que você marcou, mas quem decide é você. A próxima data segue o modo de revisão do Caderno.
5. De volta à tela Revisar, o Caderno aparece como "Revisado no app, ainda não baixado", com o resumo. Revise mais conteúdos se quiser e use **"Salvar meu Caderno"** para baixar a versão nova em `.shn`. O arquivo que você enviou não muda.

Com vários Cadernos abertos, use **"Revisar a fila do dia"**, na tela inicial ou no dia de hoje do calendário. A fila junta os conteúdos atrasados e os de hoje, com os mais atrasados primeiro. Escolha quantos revisar agora (2, 5, 10, 20 ou todos): o resto fica em "Para depois", sem mudar de data. Ao concluir um conteúdo, você volta à fila e escolhe seguir para o próximo ou parar. No fim, baixe os Cadernos revisados para guardar as revisões.

Na mesma tela, a **"Sessão de erros"** é uma prática curta de 5, 10 ou 20 itens: os marcados "Revisar", os de conteúdos vencidos e alguns que você já sabe. Suas marcas entram no Caderno, e as datas de revisão não mudam.

Num Caderno de recordação (sem revisão), não há o que revisar: os conteúdos ficam guardados para consulta.

### Quais arquivos guardar (Caderno)

O site não guarda nada: o Caderno só existe nos arquivos que você baixa. O **`.shn` é o arquivo principal**, com os textos, as imagens e o progresso num arquivo só; o PDF e o EPUB são para ler e estudar. O painel de download tem:

- **"Salvar meu Caderno (.shn)"**, a ação principal. Este arquivo é o seu Caderno; guarde-o para continuar depois.
- **"Salvar em JSON"**, logo abaixo: também guarda o Caderno inteiro e reabre no app. De imagem, guarda só a capa, que hoje é a única do Caderno.
- **"Versão para ler ou imprimir":** o PDF e o EPUB, sem a cópia dos dados. Para revisar no app, abra o `.shn` ou o JSON (o app reconhece o Caderno e pede um dos dois se estiver faltando).
- **"Baixar tudo (ZIP)":** o `.shn`, o PDF e o EPUB num arquivo só, sem o JSON.
- **"O que vai em cada arquivo":** uma tabela que mostra, para o seu Caderno, se os textos, as notas, o progresso e as imagens vão em cada arquivo e qual deles reabre como Caderno.

Todos os arquivos de uma versão têm o mesmo nome-base. Guarde o `.shn`, de preferência em mais de um lugar.

Até a 3.55.0, o painel também tinha o PDF e o EPUB **completos**, com uma cópia do Caderno dentro. Os que você já baixou abrem até a 4.0.0. Se um deles é o único arquivo do seu Caderno, abra-o e use "Salvar meu Caderno".

**O que já está guardado.** O editor de conteúdo, o card "Cadernos abertos" e o Gerenciar Caderno têm uma linha de estado, com ícone e texto:

- **○ Sem alterações para salvar:** nada mudou desde que a página abriu ou desde o último arquivo.
- **✎ Alterações ainda não guardadas:** existem só nesta página. No editor, salve avulso ou adicione a um Caderno; no Gerenciar, use "Salvar meu Caderno".
- **⏳ Preparando o arquivo…:** você pode continuar escrevendo. O que mudar agora não entra neste arquivo, e o app avisa uma vez.
- **✓ Arquivo gerado:** o navegador recebeu o arquivo. Confira na pasta de downloads se ele terminou de baixar: o app não sabe se o aparelho gravou.
- **📓 As mudanças estão só neste Caderno aberto:** o conteúdo entrou no Caderno desta visita, mas ainda não está em nenhum arquivo. Use "Salvar meu Caderno". O PDF e o EPUB não guardam as mudanças: só o `.shn` (sozinho ou no ZIP) e o JSON guardam.

Nada disso fica no navegador: ao recarregar a página, o que não foi baixado se perde, e o app pergunta antes de sair.

**Não faça com o Caderno em outros programas:** não converta o PDF ou o EPUB para outro formato, não "imprima como PDF", não edite nem salve de novo em editores de PDF ou de e-books. Ler em qualquer leitor não tem problema. Um arquivo convertido ou editado perde a cópia dos dados: o app avisa que a cópia do JSON foi quebrada e pede o `.shn`, o JSON ou outro Caderno íntegro. Com um deles, você continua estudando normalmente, e o app repete o aviso nos três downloads seguintes, também dentro do novo Caderno.

Um `.shn` alterado fora do app também é recusado, com o motivo.

**Verificar arquivo:** na tela inicial, em "Continuar", diz o que há num `.shn`, JSON, PDF ou EPUB do app, se está inteiro e o que dá para refazer, sem abrir nada. Serve para conferir uma cópia guardada.

**Sem o `.shn` nem o JSON:** no Caderno com a cópia quebrada, ou no Caderno leve aberto sozinho, o botão **"Refazer o Caderno a partir dos conteúdos"** lê os conteúdos do próprio PDF ou EPUB e monta um Caderno novo, para salvar em `.shn`. A recuperação é parcial: antes de confirmar, o app mostra o que foi recuperado e a lista exata do que se perdeu. O Caderno refeito é uma nova versão, marcada como recuperada (`recuperadoEm`). Tudo acontece no navegador, sem OCR.

> [!IMPORTANT]
> **É possível refazer o Caderno a partir do PDF ou do EPUB, mas pode haver perda de:**
>
> - a hora de criação de cada conteúdo (fica 00:00);
> - as preferências de estudo e de áudio de cada conteúdo (modo, velocidade, repetições e pausas);
> - o nível do material (iniciante, intermediário ou fluente);
> - as marcas de favorito dos conteúdos que não mostram a seção "Minhas palavras importantes";
> - o idioma da tradução dos conteúdos sem tradução;
> - as linhas em branco e os espaços extras dos textos;
> - os identificadores internos dos conteúdos (o app cria outros);
> - em textos com trechos marcados "Revisar", a divisão em parágrafos em volta desses trechos;
> - os dias de estudo anteriores ao calendário do Caderno (as 12 semanas que ele mostra);
> - **só no PDF:** as aspas curvas, travessões e reticências (o PDF os troca por sinais simples). A capa volta dos dois: igual no EPUB e possivelmente recomprimida no PDF.
>
> **EPUB ou PDF?** Prefira o EPUB: ele recupera o texto de todos os conteúdos, em qualquer idioma. Nos testes, os dois devolveram 98% dos campos que aparecem na página (48 de 49); a única diferença foi a divisão em parágrafos em volta de um trecho marcado.
>
> **Limites do PDF:**
>
> - com a interface em japonês, chinês ou russo, os rótulos do PDF saem como imagem, e a recuperação pelo PDF não é oferecida (use o EPUB);
> - com a interface em outro idioma, os conteúdos de material em japonês, coreano, chinês ou russo perdem o texto, porque esse texto também foi desenhado como imagem;
> - um PDF digitalizado ou só com imagens é recusado.
>
> **Conversões:**
>
> - um PDF passado por "imprimir como PDF" continua recuperável;
> - um EPUB convertido para EPUB pelo Calibre também;
> - um arquivo convertido de PDF para EPUB, ou de EPUB para PDF, muda de desenho, e a recuperação é recusada.

<!-- Aviso dos arquivos da versão 3 (Decisões 24 e 97). -->

> [!WARNING]
> **Arquivos avulsos da versão 3 e a versão 4.0.0.** A partir da 4.0.0, os PDFs, EPUBs e JSONs de progresso avulsos (os materiais estudados fora de um Caderno) deixam de abrir no app. O PDF e o EPUB continuam legíveis em qualquer leitor. Os Cadernos da versão 3 (`.shn` e JSON) também deixam de abrir: o suporte vale só do SkillHNotes 1.0 (4.0.0) em diante (Decisão 97). A tela Revisar mostra um aviso quando um arquivo avulso do app está aberto.

## Áudio e compatibilidade

### Leitura no aplicativo

O player usa a [Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API), a síntese de voz oferecida pelo navegador e pelo sistema operacional. Não há servidor de áudio nem custo por reprodução. A disponibilidade e a qualidade das vozes variam por dispositivo e idioma; o aplicativo não usa silenciosamente uma voz de outro idioma quando não encontra uma compatível.

A melhor voz pode ser online mesmo quando há uma voz local disponível. Antes de usar uma voz online ou de origem incerta, o app pede autorização porque o navegador pode enviar o texto ao fornecedor da voz. Isso vale tanto para a escolha automática quanto para a manual, inclusive ao testar uma voz.

Você pode permitir vozes online, usar apenas vozes locais compatíveis quando disponíveis ou estudar sem áudio. A escolha vale durante a visita e se perde ao recarregar a página. Cancelar ou pressionar Esc interrompe o pedido atual sem registrar uma escolha.

### Exportação opcional de MP3

O MP3 usa a voz neural Kokoro no navegador e está disponível **somente em inglês**; para outros idiomas, o app avisa que a pronúncia terá sotaque inglês. O arquivo é mono, otimizado para voz, recebe metadados ID3 e pode ser gerado sozinho ou junto com o PDF no kit. Na primeira utilização, o modelo pode exigir um download de **90 a 330 MB**; WebGPU é usado quando disponível, com fallback para WASM. A síntese, preparação e codificação ficam em Workers para manter a interface responsiva; o cancelamento interrompe os Workers ativos.

### Tradução opcional no PDF

A tradução para português usa a API de tradução nativa do navegador, quando disponível. O suporte depende do navegador e do par de idiomas; quando indisponível, o PDF é gerado sem a tradução e o aplicativo informa isso. Não há integração com Gemini ou outra API de texto.

### Navegadores atendidos

O app funciona no Chrome, no Edge, no Firefox e no Safari, no computador e no celular. O piso de cada parte, medido pelos recursos que cada uma usa (Prompt 23, feito):

| Parte                                                   | Chrome e Edge | Firefox | Safari (macOS e iOS) |
| ------------------------------------------------------- | ------------- | ------- | -------------------- |
| App, estudo, EPUB e Caderno em JSON                     | 98            | 98      | 15.4                 |
| Exportar PDF (jsPDF) e MP3                              | 98            | 98      | 15.4                 |
| Abrir PDF (reabrir, Caderno em PDF e refazer o Caderno) | 103           | 115     | 16.4                 |

- O núcleo usa `<dialog>`, `Object.hasOwn`, `crypto.randomUUID` e `structuredClone`, que pedem Safari 15.4 e Firefox 98. A divisão de palavras em japonês e chinês usa `Intl.Segmenter` quando existe (Firefox 125 ou mais); sem ele, o app divide pelos espaços.
- Para abrir PDFs, o app usa o pdf.js 4.10.38 (build legacy), a versão mais nova que ainda atende o Safari 16.4 e o Chrome 109 do Windows 7 e 8.1. Ele roda num worker em módulo, que o Firefox só tem a partir da versão 114 (a ESR 115 atende).
- Num iPhone ou iPad preso no iOS 15 (iPhone 6s, 7 e SE de 1ª geração), o app funciona, mas não abre PDFs: use o Caderno em JSON ("Salvar em JSON") e o EPUB, que abrem nesses aparelhos.
- O `browserslist` do `package.json` guarda o piso, e o ESLint (`eslint-plugin-compat`) e os testes do projeto recusam recursos acima dele.

## Privacidade

- O aplicativo é estático e não tem backend, conta ou banco de dados de usuário.
- O texto e o progresso da sessão ficam apenas na memória da página e são descartados ao recarregar ou fechar.
- A leitura por voz usa os recursos do navegador; a síntese das vozes online pode envolver o provedor do navegador.
- Bibliotecas de PDF, modelo de MP3 e arquivos do PWA podem ser baixados de CDNs para habilitar os recursos; o cache só acelera o carregamento. O texto não é enviado pelo aplicativo a um serviço de geração de texto.
- Dados legados gravados por versões anteriores nas chaves próprias do Aprendendo Palavras são removidos ao iniciar. Chaves genéricas de outros sites não são alteradas.

Consulte [SECURITY.md](SECURITY.md) para relatar vulnerabilidades.

## Executar localmente

O aplicativo usa HTML, CSS e ES modules nativos; não há etapa de build. Node.js 24 ou superior é necessário para executar o servidor de desenvolvimento e os testes.

```bash
git clone https://github.com/Joshpcbrrj/projeto-palavras.git
cd projeto-palavras
npm install
npm run dev
```

O Vite informa o endereço local, normalmente `http://localhost:5173`.

### Comandos

| Comando                 | Descrição                                    |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Inicia o servidor de desenvolvimento         |
| `npm test`              | Executa os testes                            |
| `npm run test:coverage` | Executa os testes com relatório de cobertura |
| `npm run lint`          | Executa ESLint                               |
| `npm run format:check`  | Verifica a formatação com Prettier           |
| `npm run check`         | Executa lint, formatação e testes            |
| `npm run test:e2e`      | Testes de ponta a ponta (Playwright)         |
| `npm run epubcheck`     | Valida os EPUBs de exemplo com o EPUBCheck   |

## Arquitetura e qualidade

O PWA é servido pelo GitHub Pages. O service worker mantém os arquivos estáticos e as bibliotecas necessárias; preferências e materiais de estudo não são persistidos.

- [`docs/FUNCIONALIDADES.md`](docs/FUNCIONALIDADES.md) — índice das funcionalidades, com uma página por funcionalidade: acesso, regras, limites, erros, módulos e testes.
- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) — módulos, fluxo do player, PDFs e cache do PWA.
- [`docs/FORMATO-PDF.md`](docs/FORMATO-PDF.md) — estrutura dos materiais exportados.
- [`docs/FORMATO-EPUB.md`](docs/FORMATO-EPUB.md) — estrutura do EPUB, reabertura e escolha da biblioteca.
- [`docs/FORMATO-SHN.md`](docs/FORMATO-SHN.md) — arquivo `.shn`, com o Caderno, as imagens e o progresso.
- [`docs/FORMATO-PROGRESSO.md`](docs/FORMATO-PROGRESSO.md) — progresso da sessão em JSON: campos, validação e versão.
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — análise do produto antes do Caderno (histórico); o plano atual está em [`prompts/README.md`](prompts/README.md) e no [`DECISOES.md`](DECISOES.md).

Os testes usam Vitest e jsdom para validar extração, sessões, leitura em voz alta simulada, revisão de arquivos, integridade de PDFs e atualização do PWA. `npm run test:coverage` aplica os limites globais configurados em `vitest.config.js`.

Ao alterar os arquivos estáticos ou a política de segurança, execute `npm run check`. A versão publicada deve permanecer igual em `package.json`, `js/config.js` e `sw.js` para invalidar corretamente o cache do PWA.

## Apoie o projeto

O Aprendendo Palavras é gratuito e aberto. Se ele ajuda você a estudar, você pode apoiar o desenvolvimento:

|                                                                                   Pix                                                                                    |                                           Bitcoin (BlueWallet)                                            |                                                                      Outras criptomoedas (HiddenSwap)                                                                      |
| :----------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| <a href="https://nubank.com.br/cobrar/1i7whc/6b00f69e-18fc-4ede-8251-9aa5ab30882a"><img src="docs/img/donate-pix.png" alt="QR code para apoiar com Pix" width="180"></a> | <img src="docs/img/donate-bitcoin.png" alt="QR code para apoiar com Bitcoin pela BlueWallet" width="180"> | <a href="https://hiddenswap.com/pay/U5SUjiUR"><img src="docs/img/donate-hiddenswap.png" alt="QR code para apoiar com outras criptomoedas pelo HiddenSwap" width="180"></a> |
|                                        [Pagar com Pix](https://nubank.com.br/cobrar/1i7whc/6b00f69e-18fc-4ede-8251-9aa5ab30882a)                                         |                               `bc1qpavyz63u90f5y8mawj0lydn55hr3f9l9kum7mq`                                |                                                        [Pagar pelo HiddenSwap](https://hiddenswap.com/pay/U5SUjiUR)                                                        |

Os QR codes foram copiados de [Joshpcbrrj/syllabook](https://github.com/Joshpcbrrj/syllabook/tree/main/docs/img) e são distribuídos sob a licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). O código deste projeto continua sob MIT.

## Contribuir

Relatos de bugs e propostas de melhoria são bem-vindos. Consulte [CONTRIBUTING.md](CONTRIBUTING.md) e o [Código de Conduta](CODE_OF_CONDUCT.md) antes de abrir uma contribuição.

## Licença

O código do aplicativo é distribuído sob a licença [MIT](LICENSE). Os QR codes da seção de apoio têm licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) e a atribuição da origem está indicada naquela seção.

## De onde vieram as ideias

O app nasceu de personagens que copiam, absorvem ou roubam as habilidades dos outros, e de uma playlist que não combina nada com nada. A história, a ideia por trás de cada funcionalidade e as referências e easter eggs estão em [Filosofia do app](docs/FILOSOFIA-DO-APP.md).
