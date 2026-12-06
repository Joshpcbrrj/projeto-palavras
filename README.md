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
- **Liberdade.** Sem conta, sem anúncios e sem rastreio. O conteúdo nunca sai do navegador, e os arquivos baixados pertencem a quem estuda: abrem em qualquer leitor e continuam com a pessoa.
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
- **Salva o progresso em JSON.** "💾 Salvar progresso (JSON)" baixa o material e o ponto em que você parou (item atual, itens vistos, marcações e palavras capturadas). Na tela inicial, "Abrir progresso salvo (JSON)" continua de onde parou. O app avisa antes de sair de uma sessão sem salvar. Formato em [`docs/FORMATO-PROGRESSO.md`](docs/FORMATO-PROGRESSO.md).
- **Funciona como PWA.** Instale no celular ou computador. O app usa a internet: o cache do PWA só acelera o carregamento e não garante uso offline. Os arquivos que você baixa (PDF, EPUB e MP3) continuam utilizáveis sem internet.

### Fluxo recomendado

1. Na tela inicial, escolha **Textos**, **Frases** ou **Palavras**.
2. Cole seu material: um texto para leitura, um texto com frases completas ou palavras soltas (uma por linha ou separadas por espaços).
3. Escolha o idioma, ouça e pratique. Palavras informadas diretamente são mantidas mesmo quando são palavras comuns do idioma.
4. Baixe o PDF do modo escolhido. O nome inclui o tipo, o título e a data; a tradução para português é opcional e depende do tradutor nativo do navegador.
5. Em outra visita, abra **PDF ou arquivo para estudar/revisar**. PDFs exportados retomam a revisão; PDFs externos com texto selecionável podem ser ouvidos como texto ou encaminhados para frases e palavras. EPUBs têm uma área própria, logo abaixo: os exportados pelo app retomam a revisão, e os de outras fontes (sem DRM) são abertos como texto.

Também é possível abrir TXT, MD, SRT e VTT como texto. A agenda de revisão é atualizada no próximo PDF baixado; ela não fica armazenada no aplicativo.

### Dois jeitos de estudar

- **Por lições avulsas, sem Caderno.** Cada material vira um PDF ou EPUB próprio, com a revisão do próprio arquivo. É o jeito mais simples: nenhum dos avisos de arquivos do Caderno aparece.
- **Por um Caderno de Estudos.** Várias lições do mesmo assunto num só lugar, com metadados (título, idioma, criador, capa), revisão espaçada por lição (1, 3, 7, 14, 30 e 60 dias) e um painel com sequência de estudo, revisões do dia e calendário. Crie o Caderno a partir do material que você está estudando ("Criar Caderno", na área de exportação), converta um PDF ou EPUB avulso ("Converter em Caderno", na tela Revisar) e acrescente lições novas enviando o JSON, o PDF ou o EPUB do Caderno ("Incrementar ao Caderno"). Cada Caderno é de um idioma só (por exemplo, inglês), e cada lição guarda a variante (inglês dos EUA ou do Reino Unido). O app abre o Caderno na tela de revisão e baixa os arquivos dele; revisar e gerenciar chegam nas próximas versões. Formato em [`docs/FORMATO-CADERNO.md`](docs/FORMATO-CADERNO.md).
- **Vários Cadernos, do jeito que você quiser.** Cada Caderno é um arquivo seu, com o nome que você escolher. Tenha um por idioma ou divida o mesmo idioma por temas: "Inglês — Músicas", "Inglês — Trabalho", "Japonês — Animes", "Grego — Novo Testamento". A tela Revisar abre vários ao mesmo tempo, e o site não guarda nenhuma lista: você organiza os arquivos nas pastas que preferir.

### Quais arquivos guardar (Caderno)

O site não guarda nada: o Caderno só existe nos arquivos que você baixa. O **JSON é o arquivo principal**, com todos os dados; o PDF e o EPUB são para ler e estudar. Ao baixar, escolha um de dois jeitos:

- **JSON e Caderno leve, separados (recomendado).** O PDF ou EPUB leve não leva a cópia dos dados, então fica menor. Para revisar no app, abra o JSON (o app reconhece o Caderno leve e pede o JSON se ele estiver faltando).
- **Só o Caderno completo.** O PDF ou EPUB leva uma cópia do JSON, compactada e protegida por soma de verificação, e reabre no app sozinho. Os arquivos ficam maiores, e a cópia deixa de valer se o arquivo for alterado.

Dá para baixar tudo num ZIP ou um arquivo de cada vez, sempre com o mesmo nome-base. O botão "Baixar JSON" aparece nos dois jeitos. Guarde o JSON junto com o Caderno, de preferência em mais de um lugar.

**Não faça com o Caderno em outros programas:** não converta o PDF ou o EPUB para outro formato, não "imprima como PDF", não edite nem salve de novo em editores de PDF ou de e-books. Ler em qualquer leitor não tem problema. Um arquivo convertido ou editado perde a cópia dos dados: o app avisa que a cópia do JSON foi quebrada e pede o JSON (ou outro Caderno íntegro). Com o JSON, você continua estudando normalmente, e o app repete o aviso nos três downloads seguintes, também dentro do novo Caderno.

**Sem o JSON:** no Caderno com a cópia quebrada, ou no Caderno leve aberto sozinho, o botão **"Refazer o JSON a partir das lições"** lê as lições do próprio PDF ou EPUB e monta um JSON novo. A recuperação é parcial: antes de confirmar, o app mostra o que foi recuperado e a lista exata do que se perdeu. O JSON refeito é uma nova versão do Caderno, marcada como recuperada (`recuperadoEm`). Tudo acontece no navegador, sem OCR.

> [!IMPORTANT]
> **É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:**
>
> - a hora de criação de cada lição (fica 00:00);
> - as preferências de estudo e de áudio de cada lição (modo, velocidade, repetições e pausas);
> - o nível do material (iniciante, intermediário ou fluente);
> - as marcas de favorito das lições que não mostram a seção "Minhas palavras importantes";
> - o idioma da tradução das lições sem tradução;
> - as linhas em branco e os espaços extras dos textos;
> - os identificadores internos das lições (o app cria outros);
> - em textos com trechos marcados "Revisar", a divisão em parágrafos em volta desses trechos;
> - os dias de estudo anteriores ao calendário do Caderno (as 12 semanas que ele mostra);
> - **só no PDF:** a imagem de capa e as aspas curvas, travessões e reticências (o PDF os troca por sinais simples).
>
> **EPUB ou PDF?** Prefira o EPUB: ele recupera o conteúdo de todas as lições, em qualquer idioma. Nos testes, os dois devolveram 98% dos campos que aparecem na página (48 de 49); a única diferença foi a divisão em parágrafos em volta de um trecho marcado.
>
> **Limites do PDF:**
>
> - com a interface em japonês, chinês ou russo, os rótulos do PDF saem como imagem, e a recuperação pelo PDF não é oferecida (use o EPUB);
> - com a interface em outro idioma, as lições de material em japonês, coreano, chinês ou russo perdem o conteúdo, porque esse texto também foi desenhado como imagem;
> - um PDF digitalizado ou só com imagens é recusado.
>
> **Conversões:**
>
> - um PDF passado por "imprimir como PDF" continua recuperável;
> - um EPUB convertido para EPUB pelo Calibre também;
> - um arquivo convertido de PDF para EPUB, ou de EPUB para PDF, muda de desenho, e a recuperação é recusada.

## Áudio e compatibilidade

### Leitura no aplicativo

O player usa a [Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API), a síntese de voz oferecida pelo navegador e pelo sistema operacional. Não há servidor de áudio nem custo por reprodução. A disponibilidade e a qualidade das vozes variam por dispositivo e idioma; o aplicativo não usa silenciosamente uma voz de outro idioma quando não encontra uma compatível.

As vozes marcadas pelo navegador como online podem ser processadas pelo provedor do navegador. Para uma experiência melhor, instale uma voz para o idioma estudado nas configurações de fala do seu dispositivo.

### Exportação opcional de MP3

O MP3 usa a voz neural Kokoro no navegador e está disponível **somente em inglês**; para outros idiomas, o app avisa que a pronúncia terá sotaque inglês. O arquivo é mono, otimizado para voz, recebe metadados ID3 e pode ser gerado sozinho ou junto com o PDF no kit. Na primeira utilização, o modelo pode exigir um download de **90 a 330 MB**; WebGPU é usado quando disponível, com fallback para WASM. A síntese, preparação e codificação ficam em Workers para manter a interface responsiva; o cancelamento interrompe os Workers ativos.

### Tradução opcional no PDF

A tradução para português usa a API de tradução nativa do navegador, quando disponível. O suporte depende do navegador e do par de idiomas; quando indisponível, o PDF é gerado sem a tradução e o aplicativo informa isso. Não há integração com Gemini ou outra API de texto.

## Privacidade

- O aplicativo é estático e não tem backend, conta ou banco de dados de usuário.
- O texto e o progresso da sessão ficam apenas na memória da página e são descartados ao recarregar ou fechar.
- A leitura por voz usa os recursos do navegador; a síntese das vozes online pode envolver o provedor do navegador.
- Bibliotecas de PDF, modelo de MP3 e arquivos do PWA podem ser baixados de CDNs para habilitar os recursos; o cache só acelera o carregamento. O texto não é enviado pelo aplicativo a um serviço de geração de texto.
- Dados legados gravados por versões anteriores nas chaves próprias do Aprendendo Palavras são removidos ao iniciar. Chaves genéricas de outros sites não são alteradas.

Consulte [SECURITY.md](SECURITY.md) para relatar vulnerabilidades.

## Executar localmente

O aplicativo usa HTML, CSS e ES modules nativos; não há etapa de build. Node.js 22 ou superior é necessário para executar o servidor de desenvolvimento e os testes.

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

## Arquitetura e qualidade

O PWA é servido pelo GitHub Pages. O service worker mantém os arquivos estáticos e as bibliotecas necessárias; preferências e materiais de estudo não são persistidos.

- [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) — módulos, fluxo do player, PDFs e cache do PWA.
- [`docs/FORMATO-PDF.md`](docs/FORMATO-PDF.md) — estrutura dos materiais exportados.
- [`docs/FORMATO-EPUB.md`](docs/FORMATO-EPUB.md) — estrutura do EPUB, reabertura e escolha da biblioteca.
- [`docs/FORMATO-PROGRESSO.md`](docs/FORMATO-PROGRESSO.md) — progresso da sessão em JSON: campos, validação e versão.
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — análise do produto e próximos passos.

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

Este app foi feito por alguém de gosto bem misturado. Na mesma tarde cabem um anime, um solo de guitarra do Megadeth, um trap do Oruam, uma música do BTS, o Renato Russo cantando em italiano, uma novela mexicana, um clássico do cinema de 1939 e um capítulo da Bíblia. Nada disso combina no papel: são referências opostas, vindas do Japão, dos Estados Unidos, do Brasil, da Coreia, da Itália, da França, do México, da Austrália e da Grécia antiga. É justamente essa a ideia: a cultura não tem fronteira, e cada gosto é uma porta para um idioma novo. O que você estuda pode ter a sua cara, por mais variada que ela seja.

O app nasceu de uma pergunta: e se a gente pudesse aprender como os personagens que copiam, absorvem ou roubam as habilidades dos outros? Na ficção, quase sempre são vilões e quase sempre pagam caro. Aqui, aprender com o que os outros criaram é o jeito mais antigo de estudar, e ninguém sai roubado: você ouve, repete, guarda e, com o tempo, aquilo vira seu. Cada ideia do app tem um desses personagens por trás (algumas já estão no app; outras ainda vão chegar):

- 👁️ **Copiar para aprender.** Kakashi Hatake (_Naruto_), o ninja que copia, aprende olhando e repetindo com o Sharingan. É o shadowing: ouvir a frase e repetir até a pronúncia virar sua. O mesmo Kakashi lembra que "aqueles que não valorizam seus companheiros são ainda piores que lixo". Por isso o app é feito para a comunidade, e dá para mandar uma lição a alguém.
- 🌑 **Absorver tudo.** Barba Negra (_One Piece_), com a Yami Yami no Mi, absorve os poderes de outras frutas. Orochimaru (_Naruto_) diz: "Eu quero obter todas as técnicas e compreender verdadeiramente tudo neste mundo", e por isso busca tempo infinito. Aqui dá para juntar idiomas, músicas, livros e versículos, em quantos Cadernos você quiser. O tempo infinito a gente não tem, mas a revisão espaçada faz cada minuto render.
- 🤝 **Tomar e passar adiante.** All For One (_My Hero Academia_) toma as individualidades das pessoas e pode concedê-las a outras. A versão do bem: você baixa os seus arquivos, eles são seus, e uma lição pode ir para um amigo sem ninguém perder nada.
- 🧤 **Mais de um poder.** A Vampira (_X-Men_) avisa: "Meu poder é o seu poder, e eu posso pegar mais de um!" Inglês, japonês, coreano, grego: dá para estudar mais de um idioma ao mesmo tempo, cada um no seu Caderno.
- 🌀 **Agora é seu.** Kevin Levin, o Kevin 11 de _Ben 10_, diz: "Eu os absorvi. Todo o poder deles agora é meu." É o que acontece quando a revisão faz uma palavra ficar: ela passa a ser sua, e os arquivos do seu estudo também.
- 🕷️ **A alma do dono original.** Para Kuroro Lúcifer (_Hunter × Hunter_), o verdadeiro prazer de quem rouba uma habilidade é explorar a alma do dono original. Estudar com a letra, o livro ou o filme que você ama é isso: conhecer quem escreveu. Por isso cada material guarda a sua origem.
- 🧠 **O peso na mente.** Yuu Otosaka (_Charlotte_) acumula habilidades com o Plunder, mas a mente dele carrega um peso enorme. Aprender muito não pode virar fardo: você escolhe a fila do dia, o limite, a meta, o adiar e as férias.
- 🔥 **O medo de que se apague.** Kurapika (_Hunter × Hunter_): "Eu não temo a morte. Eu só temo que minha raiva desapareça com o tempo." O que a gente aprende também se apaga com o tempo. A revisão em 1, 3, 7, 14, 30 e 60 dias é o que mantém a chama acesa.
- 👁️ **Lembrar que eram pessoas.** Kurapika passa anos recuperando os olhos da família, que foram parar nas mãos de mafiosos, executivos, milionários, um guru, um político e até do filho de um imperador. O que mais dói nele é que todos esqueceram que "aqueles olhos um dia pertenceram a seres humanos... à minha família". Ele fez de tudo para tê-los de volta e, mesmo assim, não precisou matar ninguém. Toda letra, todo livro e todo versículo foi escrito por alguém. O app guarda a origem de cada material e não busca o conteúdo dos outros por você: aprender com o que os outros criaram, sem esquecer quem criou e sem ferir ninguém.
- ⚡ **Força não é tudo.** Cell diz a Trunks (_Dragon Ball Z_), em tradução aproximada: "Você realmente me supera... Mas, desse jeito, não pode me derrotar." Estudar horas num dia só e sumir depois não funciona. Um pouco todo dia vence.
- ⏳ **O inevitável.** Brainiac (_Super Choque_): "Você está apenas adiando o inevitável." Pode adiar uma revisão quando a vida apertar, que ela espera por você. O inevitável, aqui, é aprender.
- 🎩 **A cabeça e os membros.** Kuroro também diz à Trupe Fantasma que o líder pode ser substituído e que o grupo é o que importa. O código é aberto: se um dia o autor sumir, a comunidade continua.
- 🤖 **Para quê?** Amazo (_Liga da Justiça Sem Limites_) acumula todo o conhecimento do mundo e continua vazio, até perguntar: "Esse é o meu propósito? Simplesmente ser... uma testemunha?" Saber sem motivo cansa. Por isso o Caderno tem a nota "Por que estou estudando".

- 🥋 **Lutar com o que estiver à mão.** Jackie Chan transforma escada, cadeira e guarda-chuva em golpe, e treina cada cena até ela sair perfeita, nem que leve dezenas de tentativas. Aqui é igual: a letra da música, a legenda do filme, o versículo e o texto do trabalho viram material de estudo, e a repetição faz o resto.
- 😏 **Malícia não é maldade.** O Forfun já cantou a diferença entre as duas. Copiar o sotaque, roubar uma expressão, absorver uma letra inteira: isso é malícia de quem aprende. Maldade seria tirar algo de alguém, e aqui ninguém perde nada.

Na ficção, quem junta habilidades costuma pagar caro. Aqui, o preço é só um pouco de constância, e nada do que você junta é tirado de alguém: cada idioma aprendido aproxima você de quem fala aquele idioma. É a ideia de _We Are the World_, de Michael Jackson e Lionel Richie: gente de todo lugar cantando junto, cada um com a sua voz. Depois de Babel, cada povo foi para um lado. O app é um jeito pequeno de voltar a cantar junto, uma lição por vez.

## Referências e easter eggs

Todo projeto feito com carinho tem as suas piscadinhas. Os personagens que inspiraram o app estão logo acima. Aqui estão as outras referências, de quem fez este app para quem vai usar. Se você se reconhecer em alguma, este app também é seu.

### Na playlist

Grande parte de quem aprende um idioma começa cantando sem entender. Aqui, a música vira lição: a letra, a forma latina em cima quando a escrita não é latina, e a tradução embaixo de cada linha.

- 🌱 **_Sowing the seeds of love_**, de Tears for Fears. Cada lição é uma semente: um pedaço de texto, uma letra ou uma cena que alguém escolheu para aprender. Revise na data certa e o jardim floresce (sim, um dia o Caderno vai virar um jardim de verdade).
- 🌌 **_Mikrokosmos_ (소우주)**, do BTS. Cada pessoa que estuda é um pequeno universo. O fandom do K-pop pode colar a letra com a romanização, cantar junto e, de quebra, descobrir que aprendeu coreano no caminho. ARMY, a romanização vai em cima. 💜
- 🎤 **_Rebelde_, do RBD.** Quem cresceu cantando em espanhol já começou o curso sem saber. Cole a letra, cante junto e descubra que dá para ser rebelde e estudar ao mesmo tempo.
- 🪩 **_Neon Ballroom_, do Silverchair.** Uma banda que começou na adolescência e cresceu disco a disco. Quem aprendeu inglês com o rock dos anos 90 sabe: a gente também cresce uma letra por vez.
- 🔔 **_For Whom the Bell Tolls_, do Metallica.** A música veio do livro de Hemingway, e o título do livro veio de John Donne, o poeta de "nenhum homem é uma ilha". Ninguém aprende sozinho: por isso o app é feito para a comunidade.
- 🛠️ **_Rust in Peace_, do Megadeth.** O que não se revisa enferruja. A revisão em 1, 3, 7, 14, 30 e 60 dias é o óleo da engrenagem: nada de deixar o seu vocabulário descansar em ferrugem.
- 🎸 **_For the Love of God_, de Steve Vai.** Uma música instrumental feita com devoção e horas de prática. Cada pessoa que repete a mesma frase até ela sair certa conhece esse caminho: o shadowing é a escala do guitarrista.
- 🗾 **_Undertow_, de Marty Friedman.** Uma balada de guitarra para ouvir enquanto revisa. Nem toda lição precisa de letra.
- 🎧 **Oruam, o _Trapstar_.** Em versão de estudante: _"s3m l0g1n, s3m r4str3i0: n4 m1nh4 c4b3ç4 só 3ntr4 0 qu3 3u 3sc0lh1 4pr3nd3r."_ O app não espia o que você estuda, não guarda nada em servidor e não decide por você. Trapstar estuda no próprio ritmo.
- 🛹 **A lábia do Chorão, do Charlie Brown Jr.** Em versão de estudante: _"Palavra certa, na hora certa, no idioma de quem eu quero conquistar."_ É para isso que serve o shadowing: ouvir muito, repetir até soar natural e, no dia do encontro, da entrevista ou da viagem, ter a frase na ponta da língua.
- 💧 **_Cry Baby_, do Lil Peep.** Errou o ditado de novo? Pode chorar, cry baby, sem vergonha. Aqui ninguém leva bronca: "Preciso rever" não é derrota, é só a lição voltando amanhã para você tentar outra vez.
- 🌹 **_La Vie en rose_, na voz da ZAZ.** Um clássico francês com cara de café de esquina. Ouça devagar, verso a verso, e veja o francês ficar cor-de-rosa. É o que acontece quando um idioma deixa de assustar.
- 🇮🇹 **_La Solitudine_, na voz de Renato Russo.** No disco _Equilíbrio Distante_, o Renato cantou em italiano e mostrou que dá para sentir uma língua antes de dominar a gramática. Estudar sozinho não precisa ser solidão: a tradução embaixo de cada linha faz companhia.

Do _Trapstar_ ao _Cry Baby_, de _La Vie en rose_ a _Rust in Peace_, a playlist não combina nada com nada, e é assim mesmo: cada música é de um país, de uma época e de uma tribo, e todas cabem no mesmo Caderno.

### Na estante e na tela

- 🍥 **Para quem é otaku:** aquela abertura de anime que você canta sem saber o que diz pode virar lição, com rōmaji em cima e tradução embaixo. No fim, você vai entender a letra e talvez até pedir o lámen em japonês.
- 🎬 **Rhett Butler**, em _E o Vento Levou_ (1939): "Francamente, minha querida, eu não dou a mínima." É a postura do app sobre os seus dados: ele não coleta, não rastreia e não quer saber o que você estuda. E sobre o seu ritmo também: sem cobrança, sem ranking.
- 💍 **"Meu precioso"**, como diz o Gollum em _O Senhor dos Anéis_. O JSON do seu Caderno é o seu precioso: guarde com carinho e em mais de um lugar. A diferença é que este precioso não corrompe ninguém, e dá para fazer cópias.
- 🏰 **"Eu vou pra Disneylândia!"**, como o Will em _Um Maluco no Pedaço_. É o que dá vontade de gritar quando o jardim inteiro floresce ou quando você entende a letra inteira sem olhar a tradução.

### Na fé e nos antigos

- 📖 **Para o pastor, a professora da escola dominical e quem estuda teologia:** cole João 1 em grego, em inglês ou em espanhol, com o livro, o capítulo e o versículo de cada frase, e a tradução acompanhando linha a linha. Quem estuda o Alcorão, a Torá ou outros livros sagrados em tradução também tem lugar aqui.
- 🗼 **Torre de Babel:** "No mundo todo, havia apenas uma língua, um só idioma" (Gênesis 11:1). Depois de Babel, cada um foi para um lado. A gente tenta juntar de novo, uma lição por vez.
- 🏛️ **Para quem quer ler os antigos:** grego e latim também entram. Ler Platão no original é ótimo; soltar um λόγος no churrasco também.

### O seu caderno

<p align="center"><img src="docs/img/caderno-e-maca.svg" alt="Ilustração original de um caderno preto com a palavra Caderno e uma maçã vermelha ao lado" width="240" /></p>

Quem viu _Death Note_ lembra do caderno preto que caiu do céu e da maçã que o shinigami nunca dispensava. O seu Caderno também é preto no fundo da mochila digital, também é só seu e também guarda o que você escreve nele, mas funciona ao contrário: nada do que você anota aqui acaba. Cada palavra, cada verso, cada versículo e cada fala de filme que entra no seu Caderno ganha uma data de revisão, volta quando precisa voltar e fica com você para sempre. Ninguém escreve nele por você, ninguém lê sem a sua permissão e ninguém tira de você, porque ele não mora num servidor: mora nos seus arquivos. Escreva nele o que você ama ouvir, cantar, rezar e ler. Seja qual for a sua playlist, a sua estante ou a sua fé, o material é seu, o estudo é seu, e o app só ajuda você a ouvir, repetir e lembrar. Feito com carinho para a comunidade. 🌱🍎

🐷 _Isso é tudo, pessoal!_, como o Gaguinho no fim dos desenhos dos Looney Tunes.
