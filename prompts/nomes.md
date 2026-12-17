# Nomes do código: antigo → novo

Tabela preenchida pelo Prompt 16 (feito) (identificadores em inglês, Decisão 34). Os prompts foram escritos com os nomes antigos: quem executa um prompt depois do Prompt 16 (feito) usa esta tabela (contrato de execução, item 3). As tabelas estão em ordem alfabética do nome antigo.

O que não mudou: os campos dos formatos (JSON do Caderno e do progresso, marcador do PDF e do EPUB), as chaves de tradução (o texto em português), os textos da interface, as variáveis de CSS (`--superficie`, `--texto`, `--primaria`), os nomes de evento, as classes do PDF e do EPUB e os valores guardados nos arquivos. O campo `sessoes` e os arquivos `sessao-N.xhtml` ficam até o Prompt 32.

## Glossário

| Português                            | Inglês                              | Observação                                                 |
| ------------------------------------ | ----------------------------------- | ---------------------------------------------------------- |
| Caderno                              | notebook                            |                                                            |
| Lição / sessão (do Caderno)          | lesson                              | o campo `sessoes` e `sessao-N.xhtml` ficam até o Prompt 32 |
| sessão (tempo de estudo)             | session                             | `StudySession` já está em inglês                           |
| revisão / revisar                    | review                              |                                                            |
| Entendi / Revisar (itens)            | understood / needsReview            | texto da interface não muda                                |
| Lembrei / Preciso rever (lição)      | remembered / needsReviewAgain       | texto da interface não muda                                |
| incrementar (o Caderno)              | appendLesson                        | acrescentar lição                                          |
| pacote (do material)                 | package                             |                                                            |
| marcador                             | marker                              |                                                            |
| cópia leve / completa                | light copy / full copy              | os valores `leve` e `completo` ficam (estão no marcador)   |
| cópia quebrada                       | broken copy                         |                                                            |
| recuperar / recuperação              | recover / recovery                  |                                                            |
| Cadernos abertos / materiais abertos | open notebooks / open materials     |                                                            |
| Palavras / Frases / Texto            | words / sentences / text            | o catálogo en-US já usa "Sentences"                        |
| trecho                               | passage                             |                                                            |
| idioma / idioma da interface         | language / UI language              |                                                            |
| voz / motor                          | voice / engine                      |                                                            |
| tradução                             | translation                         |                                                            |
| capa / painel / calendário           | cover / dashboard / calendar        |                                                            |
| dia de estudo / sequência / recorde  | study day / streak / longest streak |                                                            |
| marcação (de escuta)                 | (listening) mark                    |                                                            |
| aviso / mensagem / texto             | notice / message / text             |                                                            |
| enviado (arquivo)                    | uploaded                            |                                                            |
| jeito de guardar                     | save option                         |                                                            |

Prefixos de verbo: `ler` → read/parse, `gerar` → generate, `montar` → build, `abrir` → open, `baixar` → download, `exportar` → export, `obter` → get, `criar` → create, `ligar`/`conectar` → bind, `eh` → is, `tem` → has, `html…` → `…Html`.

## Identificadores

Funções, classes e constantes exportadas, e os nomes internos citados nos prompts e nos documentos. Um nome interno que não está aqui segue o glossário.

| Nome antigo                      | Nome novo                           | Tipo              |
| -------------------------------- | ----------------------------------- | ----------------- |
| `abrirCopiaCaderno`              | `openNotebookCopy`                  | função            |
| `abrirCriarCaderno`              | `openCreateNotebook`                | função            |
| `abrirDialogo`                   | `openDialog`                        | função            |
| `abrirEditarLicao`               | `openEditLesson`                    | função            |
| `abrirEntradaCaderno`            | `openNotebookEntry`                 | função            |
| `abrirExportacaoMp3`             | `openMp3Export`                     | função            |
| `abrirIncrementarCaderno`        | `openAppendLesson`                  | função            |
| `abrirKit`                       | `openKit`                           | função            |
| `abrirKitEpub`                   | `openEpubKit`                       | função            |
| `abrirProgresso`                 | `openProgress`                      | função            |
| `abrirZip`                       | `openZip`                           | função            |
| `adicionarMetadadosId3`          | `addId3Metadata`                    | função            |
| `adicionarTraducao`              | `addTranslation`                    | função            |
| `alternador`                     | `toggle`                            | função            |
| `alternadorTraducao`             | `translationToggle`                 | função            |
| `alternarMarcacaoTrecho`         | `togglePassageMark`                 | função            |
| `alternarTema`                   | `toggleTheme`                       | função            |
| `amostra`                        | `sample`                            | função            |
| `aparar`                         | `trimSilence`                       | função            |
| `aplicarIdiomaInterface`         | `applyUiLanguage`                   | função            |
| `aplicarTemaEscolhido`           | `applyChosenTheme`                  | função            |
| `ARQUIVO_COPIA_CADERNO`          | `NOTEBOOK_COPY_FILE`                | constante         |
| `ARQUIVO_JSON`                   | `JSON_FILE`                         | constante         |
| `ARQUIVOS_APP`                   | `APP_FILES`                         | constante (sw.js) |
| `ARQUIVOS_CADERNO`               | `NOTEBOOK_FILES`                    | constante         |
| `ARQUIVOS_CDN`                   | `CDN_FILES`                         | constante (sw.js) |
| `arquivosDoJeito`                | `filesForOption`                    | função            |
| `atualizarAlternadorTraducao`    | `updateTranslationToggle`           | função            |
| `atualizarIdiomaCadernos`        | `updateNotebooksLanguage`           | função            |
| `atualizarPainelDownload`        | `updateDownloadPanel`               | função            |
| `avisarCadernosAbertos`          | `notifyOpenNotebooks`               | função            |
| `AVISO_ARQUIVOS_VERSAO_3`        | `VERSION_3_FILES_NOTICE`            | constante         |
| `AVISO_FALTOU_NO_ZIP`            | `ZIP_MISSING_NOTICE`                | constante         |
| `AVISO_SEM_TRADUTOR`             | `NO_TRANSLATOR_NOTICE`              | constante         |
| `AVISO_SEM_TRADUTOR_EPUB`        | `NO_TRANSLATOR_NOTICE_EPUB`         | constante         |
| `avisoCopiaQuebradaPendente`     | `pendingBrokenCopyNotice`           | constante         |
| `avisoFaltouNoZip`               | `zipMissingNotice`                  | constante         |
| `avisoRevisoesPendentes`         | `pendingReviewsNotice`              | função            |
| `AVISOS_CADERNO_EPUB`            | `EPUB_NOTEBOOK_NOTICES`             | constante         |
| `AVISOS_CADERNO_PDF`             | `PDF_NOTEBOOK_NOTICES`              | constante         |
| `AVISOS_COPIA_QUEBRADA`          | `BROKEN_COPY_NOTICES`               | constante         |
| `avisosCopiaQuebrada`            | `brokenCopyNotices`                 | interno           |
| `baixarArquivo`                  | `downloadFile`                      | função            |
| `baixarArquivoCaderno`           | `downloadNotebookFile`              | função            |
| `baixarDoPainel`                 | `downloadFromPanel`                 | função            |
| `baixarZipCaderno`               | `downloadNotebookZip`               | função            |
| `base64ParaUtf8`                 | `base64ToUtf8`                      | função            |
| `botoesDoJeito`                  | `buttonsForOption`                  | constante         |
| `botoesExportacao`               | `exportButtons`                     | função            |
| `bytesDaCapa`                    | `coverBytes`                        | função            |
| `CABECALHO_LICAO_1`              | `LESSON_1_HEADER`                   | constante         |
| `cabecalhoTela`                  | `screenHeader`                      | função            |
| `cabeEmLatin1`                   | `fitsLatin1`                        | função            |
| `CACHE_APP`                      | `APP_CACHE`                         | constante (sw.js) |
| `CACHE_CDN`                      | `CDN_CACHE`                         | constante (sw.js) |
| `cadernoCompleto`                | `fullNotebook`                      | função            |
| `cadernoParaDownload`            | `notebookForDownload`               | constante         |
| `calcularPausaShadowingMs`       | `shadowingPauseMs`                  | função            |
| `calcularProximaRevisao`         | `computeNextReview`                 | função            |
| `calendarioEstudo`               | `studyCalendar`                     | função            |
| `carimboArquivo`                 | `fileTimestamp`                     | função            |
| `carregarScript`                 | `loadScript`                        | função            |
| `CDN_INTEGRIDADE`                | `CDN_INTEGRITY`                     | constante         |
| `chaveItem`                      | `itemKey`                           | constante         |
| `CHAVES_ANTIGAS`                 | `OLD_KEYS`                          | interno           |
| `chavesDoCatalogo`               | `catalogKeys`                       | função            |
| `classificarRevisao`             | `classifyReview`                    | função            |
| `cliqueCaderno`                  | `notebookClick`                     | função            |
| `codificarPacote`                | `encodePackage`                     | função            |
| `combinarIdiomas`                | `combineLanguages`                  | função            |
| `compararVersoes`                | `compareVersions`                   | função            |
| `conectarSeletorVoz`             | `bindVoiceSelect`                   | função            |
| `conectarVelocidade`             | `bindSpeed`                         | função            |
| `confirmar`                      | `confirmDialog`                     | função            |
| `confirmarSaidaSemSalvar`        | `confirmLeaveUnsaved`               | função            |
| `consumirAvisoCopiaQuebrada`     | `consumeBrokenCopyNotice`           | função            |
| `contarPalavras`                 | `countWords`                        | função            |
| `contextosCombinados`            | `combinedContexts`                  | função            |
| `controleVelocidade`             | `speedControl`                      | função            |
| `converterEmCaderno`             | `convertToNotebook`                 | função            |
| `copiaAlterada`                  | `changedCopy`                       | interno           |
| `copiaAusente`                   | `missingCopy`                       | interno           |
| `copiaCompletaEpub`              | `fullEpubCopy`                      | constante         |
| `copiaCompletaPdf`               | `fullPdfCopy`                       | constante         |
| `copiaLeve`                      | `lightCopy`                         | função            |
| `copiaQuebradaEm`                | `brokenCopyOn`                      | interno           |
| `COR`                            | `COLOR`                             | constante         |
| `corpoMaterial`                  | `materialBody`                      | função            |
| `corpoTraducao`                  | `translationBody`                   | função            |
| `criarCadernoDoMaterial`         | `createNotebookFromMaterial`        | função            |
| `criarEscopoEventos`             | `createEventScope`                  | função            |
| `criarMotor`                     | `createEngine`                      | função            |
| `criarNovoCaderno`               | `createNotebook`                    | função            |
| `criarPacote`                    | `createPackage`                     | função            |
| `criarProgresso`                 | `createProgress`                    | função            |
| `criarRasterizador`              | `createRasterizer`                  | função            |
| `criarRevisao`                   | `createReview`                      | função            |
| `criarRouter`                    | `createRouter`                      | função            |
| `criarSynthFalso`                | `createFakeSynth`                   | função            |
| `DATA_REVISAR`                   | `REVIEW_DATE`                       | interno           |
| `dataEpub`                       | `epubDate`                          | função            |
| `dataISO`                        | `isoDate`                           | função            |
| `dataPdf`                        | `pdfDate`                           | função            |
| `decodificarCaderno`             | `decodeNotebook`                    | função            |
| `decodificarPacote`              | `decodePackage`                     | função            |
| `definirNavegador`               | `setNavigator`                      | função            |
| `desenharMaterial`               | `drawMaterial`                      | função            |
| `desenharRodapes`                | `drawFooters`                       | função            |
| `desenharTraducaoSeHouver`       | `drawTranslationIfAny`              | função            |
| `desmontarTelas`                 | `unmountScreens`                    | função            |
| `detectarIdioma`                 | `detectLanguage`                    | função            |
| `detectarIdiomaInterface`        | `detectUiLanguage`                  | função            |
| `diasEstudo`                     | `studyDays`                         | interno           |
| `diferencaDias`                  | `daysBetween`                       | função            |
| `dividirParaLeitura`             | `splitForReading`                   | função            |
| `documentoXhtml`                 | `xhtmlDocument`                     | função            |
| `editarItens`                    | `editItems`                         | interno           |
| `editarLicao`                    | `editLesson`                        | função            |
| `ehArquivoDeAudio`               | `isAudioFile`                       | função            |
| `ehArquivoEpub`                  | `isEpubFile`                        | função            |
| `ehDialogo`                      | `isDialogue`                        | função            |
| `ehLinhaEspacada`                | `isSpacedLine`                      | função            |
| `ehPalavraComum`                 | `isCommonWord`                      | função            |
| `ehSoSumario`                    | `isTocOnly`                         | função            |
| `embaralhar`                     | `shuffle`                           | função            |
| `encerrarAvisoCopiaQuebrada`     | `dismissBrokenCopyNotice`           | função            |
| `entradaCaderno`                 | `notebookEntry`                     | função            |
| `entradaCadernoSemMarcador`      | `notebookEntryWithoutMarker`        | função            |
| `ERRO_BIBLIOTECA_EPUB`           | `EPUB_LIBRARY_ERROR`                | constante         |
| `ERRO_DOWNLOAD_CADERNO`          | `NOTEBOOK_DOWNLOAD_ERROR`           | constante         |
| `ERRO_DOWNLOAD_EPUB`             | `EPUB_DOWNLOAD_ERROR`               | constante         |
| `ErroCaderno`                    | `NotebookError`                     | classe            |
| `ErroImportacao`                 | `ImportError`                       | classe            |
| `ErroProgresso`                  | `ProgressError`                     | classe            |
| `ErroRecuperacao`                | `RecoveryError`                     | classe            |
| `ESCOLHA_PADRAO`                 | `DEFAULT_CHOICE`                    | constante         |
| `escolher`                       | `choose`                            | função            |
| `escolherDispositivo`            | `chooseDevice`                      | função            |
| `Escritor`                       | `Writer`                            | classe            |
| `esperar`                        | `wait`                              | função            |
| `estadoCadernosVazio`            | `emptyOpenNotebooksState`           | constante         |
| `ESTADOS_LEITOR`                 | `READER_STATES`                     | constante         |
| `ESTADOS_SESSAO`                 | `SESSION_STATES`                    | constante         |
| `estadoVazio`                    | `emptyState`                        | função            |
| `ESTILO`                         | `STYLESHEET`                        | constante         |
| `estimarDuracao`                 | `estimateDuration`                  | função            |
| `estimarDuracaoMs`               | `estimateDurationMs`                | função            |
| `estudoInterrompidoEm`           | `streakBrokenOn`                    | função            |
| `estudouHoje`                    | `studiedToday`                      | função            |
| `etapaAtual`                     | `currentStep`                       | interno           |
| `etapaRevisao`                   | `reviewStep`                        | interno           |
| `etapas`                         | `steps`                             | função            |
| `ETAPAS_REVISAO`                 | `REVIEW_STEPS`                      | constante         |
| `EVENTOS_ESTUDO`                 | `STUDY_EVENTS`                      | constante         |
| `exportarCadernoPdf`             | `exportNotebookPdf`                 | função            |
| `exportarEpub`                   | `exportEpub`                        | função            |
| `exportarEpubCaderno`            | `exportNotebookEpub`                | função            |
| `exportarEpubComBotao`           | `exportEpubFromButton`              | função            |
| `exportarMaterialEpub`           | `exportMaterialEpub`                | função            |
| `exportarMaterialPdf`            | `exportMaterialPdf`                 | função            |
| `exportarPdf`                    | `exportPdf`                         | função            |
| `exportarPdfComBotao`            | `exportPdfFromButton`               | função            |
| `extrairCadernoEpub`             | `extractNotebookFromEpub`           | função            |
| `extrairCadernoPdf`              | `extractNotebookFromPdf`            | função            |
| `extrairFrases`                  | `extractSentences`                  | função            |
| `extrairItensNumerados`          | `extractNumberedItems`              | função            |
| `extrairPalavras`                | `extractWords`                      | função            |
| `extrairTextoCapitulo`           | `extractChapterText`                | função            |
| `extrairTextoLegendas`           | `extractSubtitleText`               | função            |
| `extrairTextoPdf`                | `extractPdfText`                    | função            |
| `filaHoje`                       | `todayQueue`                        | função            |
| `formatarDataBR`                 | `formatDateBR`                      | função            |
| `formatarDataCurta`              | `formatShortDate`                   | função            |
| `formatarDataExtenso`            | `formatLongDate`                    | função            |
| `formatarDuracao`                | `formatDuration`                    | função            |
| `formatarTexto`                  | `formatText`                        | função            |
| `formatarVelocidade`             | `formatSpeed`                       | função            |
| `FORMATO_CADERNO`                | `NOTEBOOK_FORMAT`                   | constante         |
| `FORMATO_PROGRESSO`              | `PROGRESS_FORMAT`                   | constante         |
| `FORMATOS_CADERNO`               | `NOTEBOOK_FORMATS`                  | constante         |
| `geradoEm`                       | `generatedAt`                       | interno           |
| `gerarArquivoCaderno`            | `generateNotebookFile`              | função            |
| `gerarArquivoEpubCaderno`        | `generateNotebookEpubFile`          | função            |
| `gerarDocumentoCaderno`          | `generateNotebookDocument`          | função            |
| `gerarDocumentoPdf`              | `generatePdfDocument`               | função            |
| `gerarEpub`                      | `generateEpub`                      | função            |
| `gerarEpubCaderno`               | `generateNotebookEpub`              | função            |
| `gerarId`                        | `generateId`                        | função            |
| `gerarMp3`                       | `generateMp3`                       | função            |
| `gerarPdfCaderno`                | `generateNotebookPdf`               | função            |
| `gerarTsvAnki`                   | `generateAnkiTsv`                   | função            |
| `gerarZipCaderno`                | `generateNotebookZip`               | função            |
| `gruposCombinaveis`              | `combinableGroups`                  | função            |
| `HOJE_RECUPERAR`                 | `RECOVERY_TODAY`                    | constante         |
| `horaCriacao`                    | `creationTime`                      | interno           |
| `htmlBotoesCaderno`              | `notebookButtonsHtml`               | função            |
| `htmlBotoesDownload`             | `downloadButtonsHtml`               | função            |
| `htmlCalendarioCaderno`          | `notebookCalendarHtml`              | função            |
| `htmlCartaoCadernos`             | `notebooksCardHtml`                 | função            |
| `htmlDownloadCaderno`            | `notebookDownloadHtml`              | função            |
| `htmlListaLicoes`                | `lessonListHtml`                    | função            |
| `htmlSeletorVariante`            | `variantSelectHtml`                 | função            |
| `ID_CADERNO_VALIDO`              | `VALID_NOTEBOOK_ID`                 | constante         |
| `IDENTIFICACAO_VISIVEL`          | `VISIBLE_ID`                        | constante         |
| `identificacaoCaderno`           | `notebookIdentification`            | função            |
| `IDIOMA_DESTINO_PADRAO`          | `DEFAULT_TARGET_LANGUAGE`           | constante         |
| `IDIOMA_INTERFACE_PADRAO`        | `DEFAULT_UI_LANGUAGE`               | constante         |
| `IDIOMA_PADRAO`                  | `DEFAULT_LANGUAGE`                  | constante         |
| `IDIOMA_TRADUCAO`                | `TRANSLATION_LANGUAGE`              | constante         |
| `idiomaBase`                     | `baseLanguage`                      | constante         |
| `idiomaBasePeloNome`             | `baseLanguageByName`                | função            |
| `idiomaDestino`                  | `targetLanguage`                    | interno           |
| `idiomaDoEpub`                   | `epubLanguage`                      | função            |
| `idiomaInterface`                | `uiLanguage`                        | interno           |
| `idiomaLicao`                    | `lessonLanguage`                    | interno           |
| `idiomaOrigem`                   | `sourceLanguage`                    | interno           |
| `idiomaPeloNome`                 | `languageByName`                    | função            |
| `IDIOMAS`                        | `LANGUAGES`                         | constante         |
| `IDIOMAS_BASE`                   | `BASE_LANGUAGES`                    | constante         |
| `IDIOMAS_INTERFACE`              | `UI_LANGUAGES`                      | constante         |
| `idLicao`                        | `lessonId`                          | interno           |
| `imagemCapa`                     | `coverImage`                        | interno           |
| `incrementarComMaterial`         | `appendLessonFromMaterial`          | função            |
| `incrementarSessao`              | `appendLesson`                      | função            |
| `indiceAtual`                    | `currentIndex`                      | interno           |
| `iniciarIdiomaInterface`         | `initUiLanguage`                    | função            |
| `iniciarTema`                    | `initTheme`                         | função            |
| `iniciarWorkerKokoro`            | `startKokoroWorker`                 | função            |
| `iniciarWorkerMp3`               | `startMp3Worker`                    | função            |
| `INTERFACES_SEM_RECUPERACAO_PDF` | `UI_LANGUAGES_WITHOUT_PDF_RECOVERY` | constante         |
| `interfaceSemTexto`              | `uiWithoutText`                     | interno           |
| `interpretarEpub`                | `parseEpub`                         | função            |
| `interpretarJSON`                | `parseJson`                         | função            |
| `interpretarLegado`              | `parseLegacy`                       | função            |
| `interpretarPdf`                 | `parsePdf`                          | função            |
| `interpretarTexto`               | `parseText`                         | função            |
| `itensCombinados`                | `combinedItems`                     | constante         |
| `itensComMarcacao`               | `markedItems`                       | constante         |
| `itensDaSelecao`                 | `selectionItems`                    | função            |
| `itensFracos`                    | `weakItems`                         | constante         |
| `itensRepetidos`                 | `repeatedItems`                     | função            |
| `itensVencidos`                  | `dueItems`                          | constante         |
| `JEITOS_GUARDAR`                 | `SAVE_OPTIONS`                      | constante         |
| `jsonCompactoCaderno`            | `compactNotebookJson`               | função            |
| `KokoroMotor`                    | `KokoroEngine`                      | classe            |
| `LARGURA_UTIL`                   | `CONTENT_WIDTH`                     | constante         |
| `LEGADO`                         | `LEGACY`                            | interno           |
| `legendaRevisao`                 | `reviewCaption`                     | função            |
| `LEMBRETE_CADERNO`               | `NOTEBOOK_REMINDER`                 | constante         |
| `lerArquivo`                     | `readFile`                          | função            |
| `lerArquivoEpub`                 | `readEpubFile`                      | função            |
| `lerArquivoProgresso`            | `readProgressFile`                  | função            |
| `lerBytesDoArquivo`              | `readFileBytes`                     | função            |
| `lerCadernoEnviado`              | `readUploadedNotebook`              | função            |
| `lerCampos`                      | `readFields`                        | função            |
| `lerData`                        | `parseDate`                         | função            |
| `lerDataLocal`                   | `parseLocalDate`                    | função            |
| `lerDetalhesItem`                | `readItemDetails`                   | função            |
| `lerEscolha`                     | `readChoice`                        | função            |
| `lerEtiquetaLicao`               | `readLessonTag`                     | função            |
| `lerFonte`                       | `readSource`                        | função            |
| `lerIdentificacaoVisivel`        | `readVisibleIdentification`         | função            |
| `lerImagemCapa`                  | `readCoverImage`                    | função            |
| `lerMarcadorCaderno`             | `readNotebookMarker`                | função            |
| `lerProgresso`                   | `parseProgress`                     | função            |
| `lerTextoDoArquivo`              | `readFileText`                      | função            |
| `lerXml`                         | `parseXml`                          | função            |
| `licaoDoMaterial`                | `lessonFromMaterial`                | função            |
| `licaoEditada`                   | `lessonEdited`                      | interno           |
| `licaoNova`                      | `newLesson`                         | interno           |
| `licoesDoCaderno`                | `notebookLessons`                   | função            |
| `ligarAlternadorTraducao`        | `bindTranslationToggle`             | função            |
| `ligarBotoesCaderno`             | `bindNotebookButtons`               | função            |
| `limitar`                        | `clamp`                             | função            |
| `LIMITE_CACHE_AMOSTRAS`          | `SAMPLE_CACHE_LIMIT`                | interno           |
| `LIMITE_PREPARO_MS`              | `SETUP_TIMEOUT_MS`                  | constante         |
| `LIMITES`                        | `LIMITS`                            | constante         |
| `_limparCacheAudio`              | `_clearAudioCache`                  | função            |
| `limparCadernos`                 | `clearNotebooks`                    | função            |
| `_limparMateriaisAbertos`        | `_clearOpenMaterials`               | função            |
| `limparPersistenciaLegada`       | `clearLegacyStorage`                | função            |
| `limparXml`                      | `cleanXml`                          | função            |
| `linhasPreenchidas`              | `filledLines`                       | constante         |
| `MARCA_ESTUDO`                   | `STUDY_MARK`                        | constante         |
| `MARCACOES_ESCUTA`               | `LISTENING_MARKS`                   | constante         |
| `marcacoesEscuta`                | `listeningMarks`                    | interno           |
| `marcacoesEscutaSalvas`          | `savedListeningMarks`               | constante         |
| `marcacoesTexto`                 | `textMarks`                         | interno           |
| `MARCADOR`                       | `MARKER`                            | constante         |
| `MARCADOR_CADERNO`               | `NOTEBOOK_MARKER`                   | constante         |
| `MARCAS_REVISAO`                 | `REVIEW_MARKS`                      | constante         |
| `marcasRevisao`                  | `reviewMarks`                       | função            |
| `MARGEM`                         | `MARGIN`                            | constante         |
| `MATERIAIS_EM_IMAGEM_PDF`        | `PDF_IMAGE_MATERIALS`               | constante         |
| `materiaisDoGrupo`               | `groupMaterials`                    | constante         |
| `materialConvertivel`            | `isConvertibleMaterial`             | constante         |
| `MAXIMO_DIAS_ESTUDO`             | `MAX_STUDY_DAYS`                    | constante         |
| `MAXIMO_PALAVRAS_CAPTURADAS`     | `MAX_CAPTURED_WORDS`                | constante         |
| `MAXIMO_SESSOES`                 | `MAX_LESSONS`                       | constante         |
| `medirFidelidade`                | `measureFidelity`                   | função            |
| `mensagemErroCaderno`            | `notebookErrorMessage`              | função            |
| `mensagemRevisoesHoje`           | `todayReviewsMessage`               | função            |
| `MENSAGENS_CADERNO`              | `NOTEBOOK_MESSAGES`                 | constante         |
| `MENSAGENS_EDICAO`               | `EDIT_MESSAGES`                     | constante         |
| `MENSAGENS_ENVIO`                | `UPLOAD_MESSAGES`                   | constante         |
| `MENSAGENS_MATERIAL`             | `MATERIAL_MESSAGES`                 | constante         |
| `MENSAGENS_PROGRESSO`            | `PROGRESS_MESSAGES`                 | constante         |
| `MENSAGENS_RECUPERACAO`          | `RECOVERY_MESSAGES`                 | constante         |
| `mesmoItem`                      | `sameItem`                          | constante         |
| `metadadosCombinados`            | `combinedMetadata`                  | função            |
| `modoDeEstudo`                   | `studyMode`                         | função            |
| `modoDoJeito`                    | `modeForOption`                     | constante         |
| `MODOS_CADERNO`                  | `NOTEBOOK_MODES`                    | constante         |
| `montarArquivosEpub`             | `buildEpubFiles`                    | função            |
| `montarArquivosEpubCaderno`      | `buildNotebookEpubFiles`            | função            |
| `montarCadernoRecuperado`        | `buildRecoveredNotebook`            | função            |
| `montarCalendario`               | `buildCalendar`                     | função            |
| `montarConteudoCaderno`          | `buildNotebookContent`              | função            |
| `montarPainel`                   | `buildDashboard`                    | função            |
| `montarTela`                     | `mountScreen`                       | função            |
| `mostrarErroCaderno`             | `showNotebookError`                 | função            |
| `mostrarNovaVersao`              | `showNewVersion`                    | função            |
| `MOTIVOS_COPIA_QUEBRADA`         | `BROKEN_COPY_REASONS`               | constante         |
| `mudancaCaderno`                 | `notebookChange`                    | função            |
| `naoReconhecido`                 | `unrecognized`                      | interno           |
| `navegar`                        | `navigate`                          | função            |
| `NIVEIS`                         | `LEVELS`                            | constante         |
| `nivelar`                        | `normalizeLoudness`                 | função            |
| `nivelDaMarcacao`                | `markLevel`                         | constante         |
| `nomeArquivoMp3`                 | `mp3FileName`                       | função            |
| `nomeArquivoPdf`                 | `pdfFileName`                       | função            |
| `nomeArquivoProgresso`           | `progressFileName`                  | função            |
| `nomeBaseCaderno`                | `notebookBaseName`                  | função            |
| `nomeBaseKit`                    | `kitBaseName`                       | função            |
| `nomeIdiomaCaderno`              | `notebookLanguageName`              | função            |
| `nomeJsonRefeito`                | `rebuiltJsonName`                   | constante         |
| `nomeTipo`                       | `typeName`                          | função            |
| `normalizar`                     | `normalize`                         | constante         |
| `normalizarIdioma`               | `normalizeLanguage`                 | função            |
| `normalizarTexto`                | `normalizeText`                     | função            |
| `novaSessao`                     | `newLesson`                         | interno           |
| `obterEncoderMp3`                | `getMp3Encoder`                     | função            |
| `obterFflate`                    | `getFflate`                         | função            |
| `obterJsPDF`                     | `getJsPdf`                          | função            |
| `obterPdfJs`                     | `getPdfJs`                          | função            |
| `obterTradutor`                  | `getTranslator`                     | função            |
| `ORIGENS`                        | `ORIGINS`                           | constante         |
| `outroIdioma`                    | `otherLanguage`                     | interno           |
| `OuvirEnquantoGera`              | `PlayWhileGenerating`               | classe            |
| `PALAVRA_ANTIGA`                 | `OLD_WORD`                          | constante         |
| `palavrasCapturadas`             | `capturedWords`                     | interno           |
| `paraInt16`                      | `toInt16`                           | função            |
| `paraLatin1`                     | `toLatin1`                          | função            |
| `parametrosEstudo`               | `studyParams`                       | função            |
| `pareceTitulo`                   | `looksLikeTitle`                    | função            |
| `pedeAvisoSeparados`             | `needsSeparateFilesNotice`          | constante         |
| `PENDENCIAS_ACESSIBILIDADE`      | `ACCESSIBILITY_EXCEPTIONS`          | interno           |
| `PERDAS`                         | `LOSSES`                            | constante         |
| `PERDAS_SEMPRE`                  | `ALWAYS_LOST`                       | constante         |
| `podeSair`                       | `canLeave`                          | interno           |
| `pontuarVoz`                     | `scoreVoice`                        | função            |
| `preferenciasEstudo`             | `studyPreferences`                  | interno           |
| `PREFIXO_EPUB`                   | `EPUB_PREFIX`                       | constante         |
| `prepararCopiaCaderno`           | `prepareNotebookCopy`               | função            |
| `prepararPacoteExportacao`       | `prepareExportPackage`              | função            |
| `prepararTrecho`                 | `prepareSegment`                    | função            |
| `PRIMEIRO_DIA_SEMANA`            | `FIRST_WEEKDAY`                     | constante         |
| `progressoDaSessao`              | `sessionProgress`                   | função            |
| `progressoDosItens`              | `itemsProgress`                     | função            |
| `PROPRIEDADE_CADERNO`            | `NOTEBOOK_PROPERTY`                 | constante         |
| `PROPRIEDADE_PACOTE`             | `PACKAGE_PROPERTY`                  | constante         |
| `proximaRevisao`                 | `nextReview`                        | função            |
| `reamostrar`                     | `resample`                          | função            |
| `recordeSequencia`               | `longestStreak`                     | função            |
| `recuperadoEm`                   | `recoveredAt`                       | interno           |
| `recuperarCadernoEpub`           | `recoverNotebookFromEpub`           | função            |
| `recuperarCadernoPdf`            | `recoverNotebookFromPdf`            | função            |
| `refazerJsonDoCaderno`           | `rebuildNotebookJson`               | função            |
| `refluirTexto`                   | `reflowText`                        | função            |
| `registrarArquivoCaderno`        | `registerNotebookFile`              | função            |
| `registrarCadernoAberto`         | `registerOpenNotebook`              | função            |
| `registrarCopiaQuebrada`         | `recordBrokenCopy`                  | função            |
| `registrarDiaEstudo`             | `recordStudyDay`                    | função            |
| `registrosDaLicao`               | `lessonRecords`                     | interno           |
| `resolverCaminho`                | `resolvePath`                       | função            |
| `resumoCadernoAberto`            | `openNotebookSummary`               | função            |
| `revisadoEm`                     | `reviewedAt`                        | interno           |
| `revisarEm`                      | `reviewOn`                          | interno           |
| `revisoesPendentes`              | `pendingReviews`                    | função            |
| `ROTAS`                          | `ROUTES`                            | constante         |
| `rotulo`                         | `label`                             | função            |
| `rotulosRecuperacao`             | `recoveryLabels`                    | função            |
| `salvarProgresso`                | `saveProgress`                      | função            |
| `secaoFavoritos`                 | `favoritesSection`                  | função            |
| `secaoFonte`                     | `sourceSection`                     | função            |
| `segmentado`                     | `segmented`                         | função            |
| `segundosAtivos`                 | `activeSeconds`                     | interno           |
| `seletorIdioma`                  | `languageSelect`                    | função            |
| `seletorRevisao`                 | `reviewSelect`                      | função            |
| `seletorVoz`                     | `voiceSelect`                       | função            |
| `SELO_COPIA_QUEBRADA`            | `BROKEN_COPY_BADGE`                 | constante         |
| `seloRevisao`                    | `reviewBadge`                       | função            |
| `SEMANAS_CALENDARIO`             | `CALENDAR_WEEKS`                    | constante         |
| `semLicoes`                      | `withoutLessons`                    | interno           |
| `semPalavrasComuns`              | `withoutCommonWords`                | função            |
| `semSessoes`                     | `withoutLessons`                    | interno           |
| `semTexto`                       | `withoutText`                       | interno           |
| `separarFalante`                 | `splitSpeaker`                      | função            |
| `sequenciaAtual`                 | `currentStreak`                     | função            |
| `serializarCaderno`              | `serializeNotebook`                 | função            |
| `serializarProgresso`            | `serializeProgress`                 | função            |
| `sessaoAtual`                    | `currentSession`                    | interno           |
| `SITE_APP`                       | `APP_SITE`                          | constante         |
| `situacaoEnvio`                  | `uploadState`                       | função            |
| `situacaoNovaVersao`             | `newVersionState`                   | função            |
| `situacaoRevisoes`               | `reviewSummary`                     | função            |
| `SITUACOES_ENVIO`                | `UPLOAD_STATES`                     | constante         |
| `somarDias`                      | `addDays`                           | função            |
| `somaSha256`                     | `sha256Hex`                         | função            |
| `STATUS_CADERNO`                 | `NOTEBOOK_STATUS`                   | constante         |
| `statusCaderno`                  | `notebookStatus`                    | função            |
| `statusRevisao`                  | `reviewStatus`                      | função            |
| `suavizarBordas`                 | `fadeEdges`                         | função            |
| `TAMANHO_MAXIMO_CADERNO`         | `MAX_NOTEBOOK_SIZE`                 | constante         |
| `TAMANHO_MAXIMO_CAPA`            | `MAX_COVER_SIZE`                    | constante         |
| `TAMANHO_MAXIMO_PROGRESSO`       | `MAX_PROGRESS_SIZE`                 | constante         |
| `TAXA_PADRAO`                    | `DEFAULT_SAMPLE_RATE`               | constante         |
| `temaAtual`                      | `currentTheme`                      | função            |
| `temCadernoEmUso`                | `hasNotebookInUse`                  | constante         |
| `temListaDeComuns`               | `hasCommonWordList`                 | função            |
| `TEMPO_MAXIMO`                   | `MAX_PAUSE`                         | constante         |
| `TEMPO_MINIMO`                   | `MIN_PAUSE`                         | constante         |
| `TEMPO_PADRAO`                   | `DEFAULT_PAUSE`                     | constante         |
| `temTraducao`                    | `hasTranslation`                    | função            |
| `textoIdentificacao`             | `identificationText`                | função            |
| `textos`                         | `texts`                             | constante         |
| `TEXTOS_ARQUIVOS_CADERNO`        | `NOTEBOOK_FILE_TEXTS`               | constante         |
| `TEXTOS_CRIAR_CADERNO`           | `CREATE_NOTEBOOK_TEXTS`             | constante         |
| `TEXTOS_EDITAR_LICAO`            | `EDIT_LESSON_TEXTS`                 | constante         |
| `TEXTOS_RECUPERACAO`             | `RECOVERY_TEXTS`                    | constante         |
| `TIPO_MIME_EPUB`                 | `EPUB_MIME_TYPE`                    | constante         |
| `TIPOS`                          | `TYPES`                             | constante         |
| `tituloPadrao`                   | `defaultTitle`                      | função            |
| `totalDiasEstudo`                | `totalStudyDays`                    | função            |
| `traducaoParagrafos`             | `paragraphsTranslation`             | interno           |
| `traducoesConhecidas`            | `knownTranslations`                 | função            |
| `tradutorNavegador`              | `browserTranslator`                 | função            |
| `traduzir`                       | `translate`                         | função            |
| `traduzirItens`                  | `translateItems`                    | função            |
| `traduzirModelo`                 | `translateTemplate`                 | interno           |
| `traduzirTexto`                  | `translateText`                     | função            |
| `trechoAtual`                    | `currentPassage`                    | interno           |
| `trechosNovos`                   | `newPassages`                       | função            |
| `ultimaRevisao`                  | `lastReview`                        | interno           |
| `unicos`                         | `unique`                            | função            |
| `utf8ParaBase64`                 | `utf8ToBase64`                      | função            |
| `validarCaderno`                 | `validateNotebook`                  | função            |
| `validarEpub`                    | `validateEpub`                      | função            |
| `validarPacote`                  | `validatePackage`                   | função            |
| `validarSessao`                  | `validateSession`                   | interno           |
| `valorMarcacaoEscuta`            | `listeningMarkValue`                | constante         |
| `valorRotulado`                  | `labeledValue`                      | função            |
| `valorSegmentado`                | `segmentedValue`                    | função            |
| `varianteDaLicao`                | `lessonVariant`                     | função            |
| `variantesDoIdioma`              | `languageVariants`                  | constante         |
| `variantesEscolhiveis`           | `selectableVariants`                | função            |
| `VELOCIDADE_FALA`                | `SPEECH_RATE`                       | constante         |
| `verificarAcessibilidade`        | `checkAccessibility`                | interno           |
| `VERSAO`                         | `VERSION`                           | constante (sw.js) |
| `VERSAO_CADERNO`                 | `NOTEBOOK_VERSION`                  | constante         |
| `VERSAO_PACOTE`                  | `PACKAGE_VERSION`                   | constante         |
| `VERSAO_PROGRESSO`               | `PROGRESS_VERSION`                  | constante         |
| `versaoConteudo`                 | `contentVersion`                    | interno           |
| `versaoParaDownload`             | `downloadVersion`                   | função            |
| `voz`                            | `voice`                             | constante         |
| `vozDeAltaQualidade`             | `isHighQualityVoice`                | função            |
| `vozes`                          | `voices`                            | constante         |
| `VOZES_KOKORO`                   | `KOKORO_VOICES`                     | constante         |

## Arquivos

| Caminho antigo                                         | Caminho novo                                        |
| ------------------------------------------------------ | --------------------------------------------------- |
| `e2e/apoio.js`                                         | `e2e/support.js`                                    |
| `e2e/arquivos.spec.js`                                 | `e2e/files.spec.js`                                 |
| `e2e/caderno.spec.js`                                  | `e2e/notebook.spec.js`                              |
| `e2e/estudo.spec.js`                                   | `e2e/study.spec.js`                                 |
| `e2e/servidor.js`                                      | `e2e/server.js`                                     |
| `js/epub/caderno-recuperar.js`                         | `js/epub/notebook-recovery.js`                      |
| `js/epub/caderno.js`                                   | `js/epub/notebook.js`                               |
| `js/pdf/caderno-recuperar.js`                          | `js/pdf/notebook-recovery.js`                       |
| `js/pdf/caderno.js`                                    | `js/pdf/notebook.js`                                |
| `js/services/caderno-arquivos.js`                      | `js/services/notebook-files.js`                     |
| `js/services/caderno-enviado.js`                       | `js/services/uploaded-notebook.js`                  |
| `js/services/caderno-recuperar.js`                     | `js/services/notebook-recovery.js`                  |
| `js/study/caderno-conteudo.js`                         | `js/study/notebook-content.js`                      |
| `js/study/caderno-copia.js`                            | `js/study/notebook-copy.js`                         |
| `js/study/caderno-editar.js`                           | `js/study/notebook-edit.js`                         |
| `js/study/caderno-estudo.js`                           | `js/study/notebook-study.js`                        |
| `js/study/caderno-material.js`                         | `js/study/notebook-material.js`                     |
| `js/study/caderno-recuperar.js`                        | `js/study/notebook-recovery.js`                     |
| `js/study/caderno.js`                                  | `js/study/notebook.js`                              |
| `js/study/cadernos-abertos.js`                         | `js/study/open-notebooks.js`                        |
| `js/study/materiais-abertos.js`                        | `js/study/open-materials.js`                        |
| `js/study/progresso.js`                                | `js/study/progress.js`                              |
| `js/study/resultado-estudo.js`                         | `js/study/study-result.js`                          |
| `js/text/comuns.js`                                    | `js/text/common-words.js`                           |
| `js/text/idioma.js`                                    | `js/text/language.js`                               |
| `js/ui/cadernoAcoes.js`                                | `js/ui/notebookActions.js`                          |
| `js/ui/cadernoDownload.js`                             | `js/ui/notebookDownload.js`                         |
| `js/ui/cadernoEditar.js`                               | `js/ui/notebookEdit.js`                             |
| `js/ui/cadernosAbertos.js`                             | `js/ui/openNotebooks.js`                            |
| `scripts/gerar-epubs-exemplo.js`                       | `scripts/generate-sample-epubs.js`                  |
| `tests/caderno-arquivos-tela.test.js`                  | `tests/notebook-files-screen.test.js`               |
| `tests/caderno-arquivos.test.js`                       | `tests/notebook-files.test.js`                      |
| `tests/caderno-calendario.test.js`                     | `tests/notebook-calendar.test.js`                   |
| `tests/caderno-copia-quebrada.test.js`                 | `tests/notebook-broken-copy.test.js`                |
| `tests/caderno-copia.test.js`                          | `tests/notebook-copy.test.js`                       |
| `tests/caderno-criar.test.js`                          | `tests/notebook-create.test.js`                     |
| `tests/caderno-editar.test.js`                         | `tests/notebook-edit.test.js`                       |
| `tests/caderno-epub.test.js`                           | `tests/notebook-epub.test.js`                       |
| `tests/caderno-estudo.test.js`                         | `tests/notebook-study.test.js`                      |
| `tests/caderno-painel.test.js`                         | `tests/notebook-dashboard.test.js`                  |
| `tests/caderno-pdf.test.js`                            | `tests/notebook-pdf.test.js`                        |
| `tests/caderno-recuperar-epub-limites.test.js`         | `tests/notebook-recovery-epub-limits.test.js`       |
| `tests/caderno-recuperar-funcoes.test.js`              | `tests/notebook-recovery-functions.test.js`         |
| `tests/caderno-recuperar-pdf-limites.test.js`          | `tests/notebook-recovery-pdf-limits.test.js`        |
| `tests/caderno-recuperar-tela.test.js`                 | `tests/notebook-recovery-screen.test.js`            |
| `tests/caderno-recuperar.test.js`                      | `tests/notebook-recovery.test.js`                   |
| `tests/caderno-revisar.test.js`                        | `tests/notebook-review.test.js`                     |
| `tests/caderno.test.js`                                | `tests/notebook.test.js`                            |
| `tests/cadernos-abertos.test.js`                       | `tests/open-notebooks.test.js`                      |
| `tests/fixtures/recuperar/caderno.json`                | `tests/fixtures/recovery/notebook.json`             |
| `tests/fixtures/recuperar/calibre-epub-para-epub.epub` | `tests/fixtures/recovery/calibre-epub-to-epub.epub` |
| `tests/fixtures/recuperar/calibre-pdf-para-epub.epub`  | `tests/fixtures/recovery/calibre-pdf-to-epub.epub`  |
| `tests/helpers/caderno-copia.js`                       | `tests/helpers/notebook-copy.js`                    |
| `tests/helpers/caderno-recuperar.js`                   | `tests/helpers/notebook-recovery.js`                |
| `tests/helpers/licao.js`                               | `tests/helpers/lesson.js`                           |
| `tests/helpers/telas.js`                               | `tests/helpers/screens.js`                          |
| `tests/i18n-telas.test.js`                             | `tests/i18n-screens.test.js`                        |
| `tests/idioma.test.js`                                 | `tests/language.test.js`                            |
| `tests/materiais-abertos.test.js`                      | `tests/open-materials.test.js`                      |
| `tests/progresso-telas.test.js`                        | `tests/progress-screens.test.js`                    |
| `tests/progresso.test.js`                              | `tests/progress.test.js`                            |
| `tests/resultado-estudo.test.js`                       | `tests/study-result.test.js`                        |

## Classes, ids e atributos da interface

Os nomes das classes, dos ids e dos atributos `data-*` da interface seguem o glossário, palavra por palavra: `caderno-licoes__painel` → `notebook-lessons__panel`, `btnLimparLista` → `btnClearList`, `data-caderno-enviado` → `data-uploaded-notebook`. Nenhum deles é citado nos prompts. Ficam como estavam:

- as classes e os ids do PDF e do EPUB (`painel-id`, `marca`, `rodape`, `calendario`, as âncoras `#licao:` e `#nota:`), que fazem parte dos arquivos gerados. Na interface, `.marca` e `.rodape` viraram `.brand` e `.footer`;
- os modificadores do toast (`toast--sucesso`, `toast--erro`, `toast--aviso`, `toast--info`), que vêm dos nomes dos métodos do toast;
- `data-i18n-ignore`, já em inglês.
