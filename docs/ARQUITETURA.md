# Arquitetura

O Aprendendo Palavras é um PWA estático, sem backend, conta ou etapa de build. O navegador carrega `js/main.js` como ES module; o Vite serve o projeto localmente e os testes usam Vitest.

## Princípios

- **Material fornecido pela pessoa:** a jornada começa ao colar, digitar ou abrir um texto. Não há geração automática por tema ou integração com IA de texto.
- **Sem persistência de estudo:** textos, preferências e estado das telas ficam na memória da página e somem ao recarregar ou fechar. PDFs e EPUBs baixados são a forma de guardar e continuar um material, e o progresso de uma sessão pode ser baixado em JSON (`study/progresso.js`). O service worker armazena somente os arquivos do aplicativo e bibliotecas.
- **Lógica separada da interface:** extração de texto, sessões, formato de PDF, leitor e síntese de voz são módulos independentes das telas.
- **HTML seguro por padrão:** a tag `html` de `js/core/dom.js` escapa os valores interpolados. Conteúdo de texto e arquivos é tratado como dado.
- **Dependências sob demanda:** bibliotecas de PDF, EPUB (fflate) e voz neural só são usadas quando o recurso correspondente é solicitado.

## Módulos

```text
index.html
  └── js/main.js → core/router.js → screens/*
                                 ├── text/* → study/session.js
                                 ├── study/progresso.js → progresso da sessão em JSON
                                 ├── study/caderno.js → modelo do Caderno e revisão espaçada
                                 ├── study/caderno-copia.js → Caderno leve ou completo (cópia e soma)
                                 ├── study/caderno-material.js → criar, converter e incrementar a partir de um material
                                 ├── study/caderno-editar.js → editar uma lição do Caderno
                                 ├── audio/* → Web Speech API
                                 ├── pdf/* → exportar, importar e validar materiais
                                 ├── services/export.js → PDF + tradução opcional
                                 ├── services/export-epub.js → epub/* → EPUB 3 (mesmo pacote do PDF)
                                 ├── services/caderno-arquivos.js → download do Caderno (JSON, PDF, EPUB, ZIP)
                                 ├── services/caderno-enviado.js → leitura do Caderno enviado para incrementar
                                 └── epub/importer.js → reabrir EPUBs (área própria em Revisar)
```

| Pasta       | Responsabilidade                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core/`     | DOM seguro, navegação por hash, leitura de arquivos, carregamento de scripts e utilitários.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `screens/`  | Menu, entrada/leitura de texto, estudo em flashcards e revisão de arquivos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `text/`     | Extração de palavras e frases, filtragem de palavras comuns, segmentação de texto para leitura e detecção do idioma de arquivos externos (`idioma.js`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `study/`    | `StudySession`, sessão cancelável que controla os itens, áudio, intervalo e progresso temporário; `progresso.js` cria e valida o progresso da sessão em JSON; `caderno.js` cria, incrementa e valida o Caderno de Estudos e calcula a revisão espaçada por lição; `caderno-estudo.js` calcula a sequência, o status, a situação das revisões e o calendário de estudo do Caderno; `caderno-copia.js` prepara e abre a cópia do Caderno no PDF e no EPUB (leve ou completa, com soma SHA-256); `cadernos-abertos.js` junta os arquivos do mesmo Caderno na tela Revisar (o leve e o de cópia quebrada aguardam o JSON); `caderno-material.js` cria, converte e incrementa o Caderno a partir de um material, com o idioma-base e a variante por lição; `caderno-editar.js` edita uma lição (itens, campos, parágrafos e variante) e compara itens pela Decisão 19; `resultado-estudo.js` monta o resultado do estudo das telas Estudo e Texto (marcações, progresso por item e modo); `materiais-abertos.js` faz as contas dos materiais abertos na tela Revisar (fila de hoje, itens fracos e vencidos, combinação de materiais). |
| `audio/`    | Seleção de voz, fala, leitura frase a frase e exportação MP3 opcional.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `pdf/`      | Estrutura dos materiais, layouts PDF, tradução nativa opcional, importação e leitura temporária de formatos antigos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `services/` | `settings.js` mantém preferências apenas em memória; `export.js` coordena a geração do PDF; `export-epub.js` gera o EPUB a partir do mesmo pacote; `caderno-arquivos.js` gera e baixa os arquivos do Caderno nos dois jeitos de guardar (ZIP ou um por vez, com o mesmo nome-base; o ZIP sai com os formatos que deram certo); `caderno-enviado.js` lê o Caderno enviado para incrementar (JSON, PDF ou EPUB); `storage.js` remove chaves específicas de versões anteriores.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `epub/`     | Exportação EPUB 3 com o mesmo conteúdo do PDF e o pacote embutido no OPF, importação de EPUBs (do app e de outras fontes) e carregamento sob demanda do fflate.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `ui/`       | Componentes reutilizáveis, diálogos (todos abertos por `abrirDialogo`, em `dialog.js`), notificações, tema, controles de exportação, o painel de download do Caderno (`cadernoDownload.js`) e as ações de criar, converter e incrementar um Caderno (`cadernoAcoes.js`) e de editar uma lição (`cadernoEditar.js`), e o card "Cadernos abertos" da tela Revisar (`cadernosAbertos.js`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Fluxos principais

### Texto e leitura

1. `TextScreen` mantém o texto em memória e recebe texto colado, digitado ou de `.txt`/`.md`; legendas `.srt`/`.vtt` são limpas localmente por `text/subtitles.js`.
2. `text/extract.js` separa frases e palavras para o estudo.
3. `TextReader` divide textos longos em trechos e chama `Speaker.falar()`.
4. `VoiceManager` escolhe uma voz compatível com o idioma. Se nenhuma estiver disponível, `Speaker` não chama a síntese e a tela informa a limitação.
5. A seleção de uma palavra no leitor guarda, em memória, a frase de origem e encaminha ambos ao modo Palavras.
6. O shadowing é opcional: mantém o texto desfocado até a pessoa revelar, volta a ocultá-lo ao avançar frase e insere uma pausa proporcional para repetição em voz alta.
7. Vocabulário capturado e cloze com áudio permanecem em memória; links externos de dicionário e YouGlish não exigem API.

### Escuta ativa

No modo Frases, `StudySession` pode aguardar um avanço manual. A tela toca a frase sob demanda, revela o texto depois da tentativa e guarda a classificação “entendi” ou “revisar” apenas na sessão. A exportação pode incluir as frases marcadas para revisão.

### Idioma da interface

O português é o texto de origem. `services/i18n.js` é o núcleo (`traduzir`, `traduzirModelo`, `aplicarIdiomaInterface`) e traduz o DOM conforme ele muda. As traduções ficam em `js/i18n/`, um catálogo por idioma de `IDIOMAS_INTERFACE` (menos o pt-BR), com o texto em português como chave. Os catálogos são importados juntos, porque `traduzir()` é síncrono e a troca de idioma é imediata. Frases montadas com valores usam chaves com marcadores, como `Frase {atual} de {total}`: o valor `{t}` também é traduzido, e os demais são mantidos como vieram. Conteúdo do usuário fica fora da tradução com o atributo `data-i18n-ignore`; instruções do app escritas dentro de uma área ignorada precisam chamar `traduzir()` diretamente. Os rótulos do PDF seguem `idiomaInterface` do pacote. `tests/i18n-telas.test.js` e `tests/pdf-idiomas.test.js` acusam textos sem tradução.

### PDF e revisão

`services/export.js` monta um pacote validado por `pdf/format.js` e o envia ao `pdf/exporter.js`. O documento visível contém o material e a agenda; os metadados embutidos preservam os dados estruturados — incluindo contexto, significado, nota e progresso opcional por item — para uma reabertura fiel. A tradução é opcional e usa a API nativa do navegador quando suportada. O app não mantém uma biblioteca, histórico ou agenda local.

Na reabertura de arquivos de outras fontes (PDF, EPUB, TXT), `text/idioma.js` detecta o idioma pelo próprio texto (sistema de escrita e palavras funcionais), sem serviços externos; sem certeza, vale o idioma padrão. Em PDFs que posicionam cada letra separadamente, `pdf/importer.js` reconstrói as linhas espaçadas letra a letra ("O h o m e m") a partir dos fragmentos não combinados do pdf.js, aproveitando só os espaços: as letras nunca mudam.

### EPUB

`services/export-epub.js` usa `prepararPacoteExportacao`, a mesma preparação do PDF (pacote validado e tradução opcional), e chama `epub/exporter.js`, que monta um EPUB 3 com os mesmos metadados e o mesmo conteúdo do PDF (cabeçalho, destaques de revisão, favoritos, fonte, checklist e tradução opcional). Como no PDF, o pacote de dados vai embutido (no OPF, na propriedade `ap:pacote`), com o mesmo marcador e a mesma versão. `epub/importer.js`, separado do importador de PDF, reabre o EPUB com fidelidade total ou, para EPUBs de outras fontes, extrai o texto dos capítulos na ordem de leitura. Na tela Revisar, a área de EPUB fica logo abaixo da área de PDF, e há também o kit EPUB + MP3 e o EPUB combinado. O ZIP é gerado e lido pelo fflate, carregado sob demanda do jsDelivr. Estrutura em [`FORMATO-EPUB.md`](FORMATO-EPUB.md).

`ReviewScreen` lê PDFs com PDF.js e também aceita TXT, MD, SRT, VTT e, temporariamente, JSON de materiais legados. Filtros de itens fracos/vencidos, fila “Para hoje” e mesclagem consultam somente arquivos abertos nesta visita. A exportação TSV para Anki gera um download local. Ao concluir uma revisão e baixar um novo PDF, a próxima data é gravada nesse novo documento.

### Progresso em JSON

O botão "Salvar progresso (JSON)" das telas de estudo e de texto baixa o material (o mesmo pacote do PDF e do EPUB, validado por `pdf/format.js`) e o estado da sessão: itens na ordem estudada, item atual, itens vistos, tempo, marcações da escuta ativa, trecho atual do leitor e palavras capturadas. Na tela inicial, "Abrir progresso salvo (JSON)" valida o arquivo inteiro em `study/progresso.js` antes de abrir a tela do material; a tela de estudo oferece "Continuar de onde parou". Arquivos de outra versão são recusados, sem migração. O roteador pergunta antes de sair de uma tela com progresso não salvo (`podeSair`). Estrutura em [`FORMATO-PROGRESSO.md`](FORMATO-PROGRESSO.md).

### Caderno de Estudos

#### Modelo e revisão

`study/caderno.js` define o Caderno em JSON: metadados, `versaoConteudo` e uma lista ordenada de lições (campo `sessoes`), cada uma com data e etapa de revisão e com o `conteudo` no mesmo pacote de `pdf/format.js`. As funções são puras e não alteram os objetos recebidos: `criarNovoCaderno`, `incrementarSessao`, `calcularProximaRevisao` (escada `ETAPAS_REVISAO`; acerto avança, erro volta para 1 dia) e `validarCaderno`, que recusa arquivos de outro tipo ou de outra versão, sem migração. O Caderno também guarda o histórico de estudo (`diasEstudo`, `ultimaRevisao` e a `horaCriacao` de cada lição; `registrarDiaEstudo` acrescenta o dia), e `study/caderno-estudo.js` faz os cálculos puros sobre ele: sequência atual, recorde, total, estudo interrompido, status do Caderno, revisões pendentes e `situacaoRevisoes`, a única classificação das revisões (atrasadas, para hoje e futuras), reutilizada pelas marcas do sumário (`marcasRevisao`), pela revisão e pelo Gerenciar, e `calendarioEstudo`, as últimas 12 semanas completas a partir de `diasEstudo`, com o primeiro dia da semana do idioma da interface. Todos recebem a data `hoje`; a sequência só existe nos arquivos baixados, nunca no site.

#### PDF e EPUB do Caderno

`study/caderno-conteudo.js` monta os dados prontos para desenhar (capa, painel de estudo com `montarPainel`, calendário com `montarCalendario`, sumário com "Lição {n}", a data de revisão por extenso e as marcas, e lições com o cabeçalho de revisão), e os dois formatos usam essa mesma montagem, que a tela Revisar também usa para o calendário de cada Caderno aberto: `pdf/caderno.js` gera o PDF com sumário de links internos e o mapa de páginas de cada lição, reaproveitando o desenho dos materiais de `pdf/exporter.js`; `epub/caderno.js` gera o EPUB com o XHTML de `epub/exporter.js`. O JSON é o arquivo principal (Decisão 11, P10): o PDF e o EPUB saem leves (só a identificação do Caderno, para baixar junto com o JSON) ou completos (com a cópia do JSON compactada e a soma SHA-256), conforme `study/caderno-copia.js`; no EPUB completo, a cópia é o arquivo `OEBPS/caderno.json`. Os dois mostram no painel a identificação visível, só latina e com o modo do arquivo, que reconhece um Caderno sem a cópia.

#### Cadernos abertos na tela Revisar

A tela Revisar reabre o JSON, o PDF e o EPUB numa lista própria, "Cadernos abertos": confere a soma do Caderno completo e deixa o Caderno leve "Aguardando o JSON" até o JSON do mesmo `id` ser aberto (`study/cadernos-abertos.js`). A cópia alterada ou ausente é a **cópia quebrada** (Prompt 11): o importador devolve uma entrada própria, o app avisa na hora e pede o JSON; quando os dois se encontram, o Caderno ganha `copiaQuebradaEm` e o aviso reforçado, que aparece antes dos três downloads seguintes e dentro dos arquivos baixados (`registrarCopiaQuebrada`, `consumirAvisoCopiaQuebrada` e `encerrarAvisoCopiaQuebrada` em `study/caderno.js`; o desconto por versão fica em `cadernoParaDownload`, de `services/caderno-arquivos.js`).

A lógica do card fica fora da tela (Prompt 15): `ui/cadernosAbertos.js` guarda o estado dos Cadernos abertos da visita, monta o card e trata os cliques e as mudanças dele; `study/cadernos-abertos.js` também resume cada Caderno aberto (`resumoCadernoAberto`), escolhe a versão de cada download (`versaoParaDownload`) e dá o nome do JSON refeito (`nomeJsonRefeito`). `ReviewScreen.js` só liga o card à tela.

#### Refazer o JSON (recuperação)

Sem o JSON, "Refazer o JSON a partir das lições" (`services/caderno-recuperar.js`) lê as lições do próprio arquivo, sem OCR: `epub/caderno-recuperar.js` percorre a estrutura do XHTML, e `pdf/caderno-recuperar.js` lê o texto posicionado do pdf.js, calibrado pela etiqueta da lição. Os dois entregam a mesma estrutura a `study/caderno-recuperar.js`, que monta uma nova versão do Caderno com `recuperadoEm` e a lista exata das perdas, mostrada antes da confirmação.

#### Download

O painel "Baixar arquivos do Caderno" (`ui/cadernoDownload.js`, sobre `services/caderno-arquivos.js`) oferece o jeito separado (JSON e Caderno leve, recomendado) ou só o Caderno completo, com "Baixar tudo (ZIP)" e um botão por arquivo; os avisos de arquivos (lembrete no topo, aviso de "só o Caderno", oferta ao abrir um completo e versões diferentes do mesmo `id`) aparecem só quando há Caderno em uso. O JSON é sempre a fonte: revisões e edições atualizam o JSON primeiro, e o PDF e o EPUB são gerados a partir dele.

#### Criar, converter e incrementar

Criar, converter e incrementar (P5a, P5b, P5c, P5g e P7, Prompt 12) ficam em `study/caderno-material.js` (lógica pura), `services/caderno-enviado.js` (leitura do Caderno enviado, validado antes de qualquer alteração e nunca alterado, com o leve, o completo sem JSON e a cópia quebrada tratados como na tela Revisar) e `ui/cadernoAcoes.js` (botões na área de exportação das telas Estudo e Texto, "Converter em Caderno" em cada material avulso da tela Revisar e a versão nova para download, com o painel do Prompt 10).

#### Idioma

Idioma (Decisão 22): o campo `idioma` do Caderno guarda só o idioma-base (`en`, `pt`), fixo depois da criação, e cada lição guarda a variante em `conteudo.idioma`; `validarCaderno` e `incrementarSessao` exigem a mesma base em todas as lições. A capa e o painel mostram o nome do idioma-base; o cabeçalho de cada lição e a lista de lições do app mostram a variante, que a recuperação lê.

#### Editar uma lição

Editar uma lição (P5d e P5e, Prompt 13) fica em `study/caderno-editar.js` (lógica pura: `editarLicao` reconstrói o conteúdo da lição por `criarPacote`, soma 1 em `versaoConteudo` e registra o dia de estudo, sem mudar a etapa nem a data de revisão) e `ui/cadernoEditar.js` (o diálogo, aberto pelo botão "Editar" de cada lição na lista "Cadernos abertos"). A versão editada vai para o mesmo diálogo de download, com `evento: licaoEditada`, e substitui o Caderno da lista, com o selo "Editado no app, ainda não baixado".

#### Lição e sessão

Revisar e gerenciar vêm nas fases P6 a P8. Na interface, no PDF e no EPUB, cada parte do Caderno se chama "lição"; os nomes internos (`sessoes`, `incrementarSessao`, `sessao-N.xhtml`) continuam até o rebrand (fase Q2). "Sessão" segue valendo nos materiais avulsos, no sentido do tempo de estudo (`StudySession`, "Sessão encerrada"). Estrutura em [`FORMATO-CADERNO.md`](FORMATO-CADERNO.md).

### Áudio

O player principal usa a Web Speech API e as vozes disponíveis no navegador/sistema. A disponibilidade e a qualidade variam conforme dispositivo e idioma; vozes online do navegador podem processar a fala pelo provedor correspondente.

A exportação oferece cinco opções nas telas de estudo e de texto: kit PDF + MP3, somente PDF, kit EPUB + MP3, somente EPUB ou somente MP3. Ao lado delas fica "Salvar progresso (JSON)". O kit usa o mesmo nome-base nos dois arquivos. O áudio usa Kokoro em Worker e transfere o pós-processamento/MP3 para Workers canceláveis; é normalizado e codificado como MP3 mono a 24 kHz/64 kbps. Recebe tags ID3v2.3 para título, app, tipo, ano, idioma e data de revisão. Palavras e frases podem ser embaralhadas sem alterar sua numeração de referência no PDF. Presets, estimativa, prévia e tempos por etapa são locais à página. O Kokoro está disponível em inglês e pode baixar um modelo de 90 a 330 MB na primeira utilização; para outros idiomas, a tela avisa sobre o sotaque inglês.

A síntese roda no Worker e seleciona WebGPU quando há adaptador disponível, usando WASM quantizado como fallback. A síntese dos segmentos é sequencial para limitar o uso de memória; pré-processamento de PCM e codificação lamejs rodam fora da thread da interface. As métricas separam carga do modelo, síntese, pós-processamento e codificação, sem telemetria.

## PWA, cache e segurança

`sw.js` pré-armazena os arquivos do aplicativo e as bibliotecas de PDF e EPUB. Recursos carregados do jsDelivr e do Hugging Face são usados pela exportação opcional de MP3. O cache do PWA não guarda textos, arquivos importados ou preferências.

`index.html` define a Content Security Policy. Ela permite os scripts locais e as CDNs utilizadas; não autoriza chamadas ao Gemini ou à Wikipédia. O script inline de tema é liberado por hash, verificado em `tests/project.test.js`.

Ao alterar os arquivos estáticos, atualize a versão do service worker. Mantenha `package.json`, `js/config.js` e `sw.js` sincronizados; um teste de integridade verifica a igualdade.

## Testes

- `tests/` valida extração, sessões, síntese de voz simulada, importação e exportação de PDFs, telas em jsdom e cache/CSP do PWA.
- `npm run check` executa ESLint, Prettier e a suíte de testes com cobertura (`npm run test:coverage`).
- `vitest.config.js` aplica os limites globais (instruções e linhas 98%, funções e ramificações 97%) e 100% em `js/study/` e `js/pdf/format.js`: um ramo novo sem teste nesses módulos quebra a validação.
- A suíte roda em `vmThreads` (um jsdom por worker). `tests/setup.js` instala o `crypto.subtle` do Node e desmonta, depois de cada teste, as telas montadas com `montarTela` (`tests/helpers/telas.js`).
- O pre-commit (Husky e lint-staged) roda ESLint, Prettier e `vitest related --run`, só com os testes ligados aos arquivos alterados. A suíte inteira roda no `npm run check` e na CI.

Os testes com APIs de voz usam implementações simuladas; disponibilidade e qualidade de voz ainda devem ser verificadas nos navegadores e dispositivos de destino.
