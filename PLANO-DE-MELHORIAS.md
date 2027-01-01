# Plano de melhorias — Aprendendo Palavras

## Manutenção do desenvolvimento (Decisão 96)

Seguir o [plano de desenvolvimento com Claude e Codex](prompts/planejamento/otimizacao-desenvolvimento-ia.md) nos marcos da rodada.

- [ ] Estabilização 12 — registrar linha de base, fontes, obrigações e inventário histórico.
- [ ] Estabilização 13 — conferir contrato, instruções, matriz dos 74 IDs, ferramentas e recuperação pelo Git.
- [ ] Estabilização 14 — comparar os dois agentes e comprovar preservação das regras e regressão completa.

## Prioridade de 18/12/2026 — estabilização

Seguir a [ordem e os critérios por achado](prompts/estabilizacao/README.md) das Decisões 86–95 antes da Nota. As entregas abaixo permanecem abertas até comprovação.

- [ ] 01–02 — proteger estado exportado, etiquetas, destino e rascunhos.
- [ ] 03–05 — descartar operações tardias, conferir navegação, acessibilidade, instruções e consentimento de voz.
- [ ] 06–08 — testar fronteiras, contratos neutros e extração seletiva do EPUB.
- [ ] 09–11 — resolver conflitos por campo, preparar idiomas por demanda e indicar pendências.
- [ ] 12–14 — documentar cada funcionalidade, automatizar consistência e reconciliar regressões.
- [ ] Após o Editor Markdown e seu ciclo — entregar seleção por linhas antes do 11 principal.

Os itens 12.2 e 12.4 entram no [Prompt 4c](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md) (Decisão 102d). Verificar localmente tipo, versão, integridade, contagens, recuperação, dependências e limites antes de incorporar, reutilizando leitores e validadores. Resumir o que acompanha as saídas leve, completa e separada, arquivos complementares e perdas. Retomar desfazer e refazer em memória em 10, 13b e 13c.

## Prioridades de 16/12/2026 (Decisão 79)

- [ ] Depois do merge da E13 2/2 e do ciclo 05, executar Prompt 1 (cascata, capturas e cache) e Prompt 2 (medição depois da E13 e contratos de navegação), com ciclo 05 após cada merge. Retomar funcionalidades no Prompt 4. A ordem completa está em [prompts](prompts/README.md).
- [ ] Progresso avulso acima de 5 MiB. A serialização aceita um texto de 5.242.880 caracteres ASCII e a leitura recusa o JSON resultante. Testar a fronteira em bytes UTF-8 na exportação e evitar anunciar sucesso para arquivo que não reabre. Tratar separadamente da escolha do Caderno.
- [ ] Salvar no arquivo original somente como opção autorizada, com detecção de conflitos e download preservado. Depois do Prompt 40 (Decisões 100b e 102e).


> Plano reformulado em 01/12/2026. A aplicação é gratuita, estática e online-first, voltada a listening e à geração de arquivos portáteis para revisão.

## 1. Direção do produto

**A pessoa traz um texto, frases ou palavras; o site ajuda a ouvir e praticar; os arquivos baixados levam o estudo e a data de revisão para qualquer dispositivo.**

### Princípios que não devem ser quebrados

1. Sem conta, login, banco de dados, backend, sincronização ou status de estudo salvo no site.
2. O conteúdo é criado/encontrado externamente. O site não gera textos nem exige IA, chaves ou serviço pago de geração; arquivos de runtime/modelo TTS podem ser carregados pela internet.
3. Listening vem primeiro: ouvir, repetir, revelar o texto e rever.
4. Textos conservam ordem e contexto; listas de palavras/frases tocam em ordem aleatória por padrão.
5. Os arquivos baixados são o estudo portátil. Cada PDF de sessão carrega conteúdo, metadados e próxima data de revisão. O **Caderno** usa o **JSON como fonte dos dados e arquivo principal** e o **PDF e o EPUB como visualizações geradas a partir dele**; a pessoa baixa os arquivos para controle pessoal. O JSON é sempre oferecido e é o arquivo recomendado para guardar (Decisão 11). O site não guarda nenhum dos dois: o progresso em memória só é preservado quando um arquivo é baixado.
6. O site é online-first: não exigir nem prometer funcionamento offline da aplicação ou dos motores; tratar falhas de rede com mensagens e opção de tentar novamente. A inferência de áudio pode continuar local no navegador.
7. Kokoro permanece o motor TTS principal e padrão. Outros motores são opções explícitas escolhidas pelo usuário antes da geração; nunca há troca silenciosa.
8. PDFs, EPUBs, JSONs e MP3s exportados continuam sendo arquivos portáteis que podem ser usados offline; isso não implica que o site gere áudio sem conexão.

## 2. O que já existe e diagnóstico técnico

| Área | Estado real |
| --- | --- |
| Entrega | PWA estático em ES modules, sem backend; hospedagem planejada no GitHub Pages. |
| Texto | `TextReader` divide o texto em frases, permite iniciar numa frase clicada, navegar, pausar, repetir e ajustar velocidade. |
| Voz no site | `speechSynthesis`/`SpeechSynthesisUtterance`; a qualidade e disponibilidade dependem do navegador e das vozes instaladas. Há proteções para quirks do Chrome e iOS. |
| Palavras e frases | Flashcards e escuta ativa; as sessões já usam embaralhamento aleatório por padrão. O texto fonte não é embaralhado. |
| PDF e revisão | Pacote v3 embutido em `Keywords`; contém data de criação, título, idioma de origem e destino, tipo, conteúdo, tradução/contextos opcionais, progresso por item, favoritos e marcações de trechos difíceis. A próxima data de revisão também aparece no PDF. |
| MP3 | Kokoro no navegador, em Worker; escolhe WebGPU se houver adapter e WASM quantizado quando não houver. Se a carga WebGPU falhar, o erro fica visível e a pessoa pode solicitar explicitamente uma nova tentativa em WASM; motor/backend não mudam silenciosamente. Síntese sequencial, cache em memória da sessão limitado por tamanho, progresso/cancelamento entre trechos e codificação MP3 com lamejs. O modelo ONNX q8 é listado com cerca de 92,4 MB e a variante fp32 com cerca de 326 MB. |
| Metadados MP3 | Agora inclui tags ID3v2.3 com título, app, tipo, ano, idioma e data de revisão, quando escolhida. |
| Limitação de desempenho | Primeiro uso baixa o modelo (cerca de 90–330 MB). A síntese é sequencial para limitar memória; preparação de PCM e codificação MP3 rodam em Workers. Ainda faltam medições comparáveis em desktop e celular reais. |
| Dados locais | Preferências e estudo são temporários na página. O service worker pode guardar o shell e bibliotecas; cache de modelos é oportunista e não é requisito do produto. O site não salva material ou estado de revisão. |

### APIs de áudio: escolha adequada ao objetivo

- **Web Speech API:** adequada a ouvir diretamente no site sem baixar o modelo Kokoro; não entrega PCM confiável para salvar em MP3. Instalar uma voz local melhora privacidade e disponibilidade.
- **Web Audio (`AudioContext`):** já é usado para prévia dos trechos gerados; é apropriado para reprodução de PCM, não é por si só um codificador MP3.
- **Web Workers:** mantêm o modelo Kokoro fora da UI e executam preparação de PCM/codificação MP3 para preservar a responsividade; medir dispositivos reais antes de novas otimizações.
- **WebGPU:** acelera dispositivos compatíveis, mas não é universal; usar o caminho WASM quando não houver adapter e, se WebGPU falhar após a seleção, informar o erro e só tentar WASM após ação explícita do usuário.
- **MediaRecorder:** grava uma reprodução em tempo real e não garante MP3 uniforme; não substituir o encoder por ele.
- **File System Access / IndexedDB:** não usar para guardar estado de estudo no navegador nem criar armazenamento próprio de modelos. Exceção da Decisão 100(b): no Chrome e no Edge, a File System Access pode gravar por cima do arquivo que a própria pessoa abriu, com a permissão só na memória da visita e o download sempre disponível.

## 3. Entregas desta rodada

- [x] Shadowing no leitor de Textos: ocultar/revelar o texto e reiniciar a revelação ao avançar frase. Isso não inclui o fluxo separado de shadowing no modo Frases (A2).
- [x] Ordem aleatória do MP3 de listas, mantendo repetições agrupadas e numeração original do PDF.
- [x] Tags ID3 no MP3 com título, app, tipo, ano, idioma e data de revisão, quando informada.
- [x] Aleatoriedade na sessão de estudo já existia; a preferência padrão é aleatória e a sequência continua disponível.
- [x] Data global de revisão já existia no PDF e no pacote embutido.
- [x] Idioma da interface separado dos idiomas de origem/destino, com seletor para oito opções; a localização das telas foi concluída na versão 3.12.1 (E3).
- [x] H6/H7 e I2: pares de texto bilíngue alinhados, repetição de seleção A–B e preferências compactas portáteis no pacote PDF.
- [x] Rótulos do PDF exportado (títulos, legenda, checklist, dicas e rodapés) no idioma da interface, com rasterização dos rótulos não latinos. A validação nos oito idiomas está registrada em E6.
- [x] Bloco "Apoie o projeto" no fim de todas as telas, com Pix, Bitcoin (BlueWallet) e HiddenSwap: QR codes no computador, botões no celular, endereço de Bitcoin copiável, textos nos oito idiomas e imagens no cache offline.
- [x] Demonstração em vídeo e GIF no README, gravada com o reshoot a partir do roteiro versionado em `demo/`, com dados fictícios. Para regravar depois de mudar a interface: `reshoot run demo/reshoot.toml` em Linux ou WSL; se um botão ou campo mostrado na demo mudar, ajustar `demo/storyboard.toml`.
- [x] Versão 3.12.0 sincronizada em `package.json`, `js/config.js` e `sw.js`, para que quem já tem o app instalado receba a atualização.

## 4. Próximas fases

**Leitura dos checkboxes:** `[x]` significa concluído no escopo descrito; `[ ]` significa pendente. Quando algo já existe mas falta validar, o item deve dizer isso explicitamente — não marcar como concluído. Os testes funcionais gerais reportados pelo usuário não comprovam geração TTS, qualidade de pronúncia, acessibilidade ou desempenho.

### Fase A — Qualidade de listening e mobile

- [x] **A1a — Testes manuais funcionais reportados pelo usuário.** Desktop: Google Chrome e Microsoft Edge. Android: Google Chrome. O usuário confirmou que as funcionalidades atuais funcionaram nos três ambientes; isso não valida separadamente TTS, acessibilidade ou desempenho.
- [ ] **A1b — Completar a validação mobile/acessível.** Safari iOS ainda não testado; verificar separadamente gesto inicial, foco, teclado móvel, alvos ≥44 px e `prefers-reduced-motion`.
  - [x] Instruções quando faltar voz (Prompt 19 (feito), 3.27.0): aviso com os passos para o sistema detectado, outra variante e voz só online, comprovados por `tests/voice-status.test.js` e pelo teste de ponta a ponta "nenhuma voz no navegador" (Chromium e Firefox; o WebKit do Playwright não tem síntese de voz). Falta conferir num Windows sem a voz do idioma, num Android e num Linux sem speech-dispatcher (Prompt 30).
- [x] **A2 — Shadowing no modo Frases.** Ouvir sem texto, repetir no ritmo da pessoa, revelar e avançar sem classificar se preferir. Os controles são liberados assim que a fala termina, sem pausa artificial; a pessoa controla quanto tempo leva para repetir. Coberto por `tests/screens.test.js`.
- [x] **A3 — Repetição A–B.** Marcar início/fim, manter loop previsível, destacar a frase atual e sair pelo botão ou Esc.
- [x] **A4 — Escada de velocidade.** Reproduzir a mesma frase em velocidades graduais sem alterar a preferência global.
- [x] **A5 — Atalhos e foco acessíveis.** Não interceptar digitação; suportar teclado/leitor de tela e foco nos controles após revelar.

### Fase B — MP3 eficiente, mensurável e confortável

- [ ] **B1 — Medir cada etapa em dispositivos reais.** O app já separa carga fria/quente do modelo, síntese, pós-processamento e codificação; falta comparar amostras curtas/longas em desktop e celular, sem telemetria nem conteúdo salvo.
- [ ] **B2 — Validar o processamento em Worker.** Pós-processamento e encoder já foram movidos para Worker; falta comparar tempo/responsividade com a execução anterior em aparelhos reais e verificar limites de memória.
- [x] **B3 — Cancelar durante síntese.** Interromper também o trabalho do Worker, liberar recursos e nunca oferecer download parcial.
- [x] **B4 — Presets de exportação.** Oferecer leitura corrida e shadowing com pausa, repetição, velocidade e ordem aleatória; manter numeração alinhada ao PDF.
- [x] **B5 — Prévia e estimativa.** Informar motor WebGPU/WASM, tamanho inicial do modelo, duração/tamanho aproximados e permitir cancelar antes do download.

**Observação de desempenho, ainda não benchmark:** uma única geração fria no site publicado produziu um MP3 em inglês de aproximadamente 4 segundos. A sessão registrou 33,0 s de carga do modelo, 13,2 s de síntese e 0,5 s de codificação (46,6 s no total). Não houve comparação quente/fria controlada nem repetição em aparelhos diferentes; manter B1/B2 pendentes.

### Fase C — PDF e progresso que viajam com a pessoa

- [x] **C1 — Progresso por item no PDF.** Campos v3 opcionais; gravar somente ao exportar; manter compatibilidade com PDFs existentes.
- [x] **C2 — Filtrar revisão.** Oferecer todos, itens fracos ou vencidos quando o PDF contém essas informações.
- [x] **C3 — Significado e nota por item.** Imprimir e embutir dados opcionais sem persistência no site.
- [x] **C4 — Fila “Para hoje”.** Ordenar apenas arquivos abertos nesta visita pela data do próprio arquivo e indicar atrasado/hoje/futuro.
- [x] **C5 — Mesclar sem duplicatas.** Preservar contexto, tradução, nota e o progresso mais útil.

### Fase D — Entrada e saída complementar (sem deixar o app pesado)

- [x] **D1 — Importar `.srt` / `.vtt`.** Remover timestamps/tags localmente, recompor frases e permitir ouvir texto ou estudar frases.
- [x] **D2 — Cloze com áudio.** Ocultar uma palavra da frase, tocar o contexto e revelar a solução sem reconhecimento de fala.
- [x] **D3 — Links de dicionário e YouGlish.** Abrir links com `target="_blank"` e `rel="noopener"`, sem API ou CSP adicional.
- [x] **D4 — Exportar TSV para Anki.** Frente/verso/contexto, mantendo PDF como exportação principal.
- [x] **D5 — Destacar vocabulário capturado.** Manter o destaque somente na sessão atual, sem histórico no site.

### Fase E — Idiomas da interface, do material e da tradução

**Ordem:** E1 é modelagem de domínio e precede os seletores. E2/E3 (interface) são independentes da PoC de TTS e usarão os oito idiomas escolhidos pelo usuário. E4/E6 (origem e localização do PDF) também não comprovam suporte de áudio. E5 depende das combinações que a API de tradução do navegador realmente oferece; a PoC de TTS só bloqueia a divulgação de combinações motor/idioma/voz.

- [x] **E1 — Separar os três idiomas.** `idiomaInterface`, `idiomaOrigem` e `idiomaDestino` são preferências distintas em memória; origem e destino são registrados no pacote, preservando `idioma` para compatibilidade. Não inferir que mudar a interface também deve mudar o idioma falado. A implementação está em `js/config.js`, `js/services/settings.js`, `js/pdf/format.js` e nos serviços/telas de exportação; coberta por `tests/settings.test.js`, `tests/translate.test.js` e `tests/format.test.js`.
- [x] **E2 — Seletor de idioma da interface.** O seletor oferece português (Brasil), inglês, espanhol, francês, japonês, chinês, russo e italiano ao lado do tema. Usa um controle nativo rotulado, muda o idioma da página e mantém a escolha somente em memória nesta visita. Coberto por `tests/i18n.test.js` e verificado no navegador em larguras móveis; isso não comprova acessibilidade completa com leitor de tela.
- [x] **E3 — Traduzir toda a interface.** Concluído na versão 3.12.1: telas internas, diálogos, mensagens, estados e fluxos de exportação, inclusive frases montadas com números e nomes. `tests/i18n-telas.test.js` monta as telas reais e acusa texto que sobre em alfabeto latino (usando o russo como detector), confere as mensagens de tempo de execução, a paridade de chaves e marcadores entre os catálogos e a preservação do conteúdo da pessoa. Ficam como estão, de propósito: nomes nativos no seletor de idioma, material da pessoa, títulos padrão gravados como conteúdo e o cabeçalho do TSV. As traduções novas não passaram por revisão de falantes nativos nem por conferência visual em aparelhos reais.
- [x] **E4 — Idioma de origem do material.** A língua de leitura permanece visível, define a reprodução/filtros e é preservada nos metadados, sem alterar o texto original. Coberto por `tests/settings.test.js`, `tests/format.test.js` e `tests/screens.test.js`.
- [x] **E5 — Idioma de destino da tradução.** O destino é escolhido separadamente; traduções nativas do navegador respeitam o par disponível, informam indisponibilidade e mantêm a exportação do original. Também é possível informar pares alinhados manualmente. Coberto por `tests/translate.test.js`, `tests/screens.test.js` e `tests/pdf-roundtrip.test.js`.
- [x] **E6 — PDF localizado e compatível.** Concluído na versão 3.12.1: `tests/pdf-idiomas.test.js` gera palavras, frases, texto e texto alinhado nos oito idiomas, com e sem tradução, acusa rótulos que continuem em português e reabre o PDF em cada idioma; `tests/pdf-roundtrip.test.js` cobre a leitura de PDFs antigos. O PDF combinado também passou a usar o idioma da interface. O desenho dos rótulos não latinos foi testado com rasterizador simulado, sem conferência visual em navegadores.

### Fase F — Revisão imediata por item e no texto

- [x] **F1 — Shadowing sem espera artificial.** Assim que a fala da frase terminar, habilitar imediatamente repetir, revelar/classificar e seguir; não exigir uma pausa adicional antes de liberar os controles. Coberto por `tests/screens.test.js`.
- [x] **F2 — Marcação visual de revisão em listas.** Frases e palavras marcadas como “revisar” aparecem com fundo/cor distinta, legenda e o rótulo “REVISAR”, para que o indicador não dependa apenas da cor; coberto pelo fluxo de exportação e `tests/pdf-roundtrip.test.js`.
- [x] **F3 — Marcar frases difíceis no modo Textos.** Durante a reprodução frase a frase, é possível marcar/desmarcar a frase atual como “revisar”; a seleção fica na sessão, é embutida no PDF e reaparece ao reabri-lo, sem alterar o texto original. Coberto por `tests/screens.test.js`, `tests/format.test.js` e `tests/pdf-roundtrip.test.js`.
- [x] **F4 — Escolha explícita do conteúdo do PDF.** Mantida a escolha existente entre itens para revisar, entendidos, estudados ou todos; não é gerado um PDF parcial automaticamente. As opções continuam acessíveis antes da exportação e são verificadas em `tests/screens.test.js`.
- [x] **F5 — Favoritos separados da revisão.** Palavras/frases podem ser marcadas como importantes independentemente da classificação de revisão. O PDF embute os favoritos e só imprime a seção “Minhas palavras importantes” quando a pessoa a seleciona; a escolha é mantida no pacote. Coberto por `tests/screens.test.js`, `tests/format.test.js` e `tests/pdf-roundtrip.test.js`.

### Fase G — Revisão visual e experiência de uso

- [ ] **G1 — Auditoria UX/UI responsiva.** Rever hierarquia visual, densidade, alinhamento, tipografia, contraste, estados de reprodução, erros e vazios em telas pequenas e grandes; priorizar ações de ouvir, revelar, repetir e revisar.
- [ ] **G2 — Controles consistentes e acessíveis.** Agrupar idioma e tema no cabeçalho; revisar rótulos/ícones, foco, navegação por teclado, alvos de toque, leitores de tela e `prefers-reduced-motion`.
  - [ ] Pendências do axe nos testes de ponta a ponta (Prompt 18, feito), listadas em `PENDENCIAS_ACESSIBILIDADE` (`e2e/apoio.js`), para um PR `fix/...` próprio:
    - [ ] `color-contrast` (séria): o texto secundário fica abaixo de 4,5:1, nos dois temas. O `--texto-3` (#64748b) sobre o fundo do app, e textos com opacidade: saudação do início, rodapé e versão do app, subtítulos das telas, ajudas dos campos e dos alternadores, metadados dos materiais abertos, cabeçalhos e dias futuros do calendário do Caderno, etapas do estudo, ajuda das áreas de arquivo, aba "Ouvir", botões fantasma e "Estudar de novo".
    - [ ] `label-content-name-mismatch` (séria): o `aria-label` do link da marca ("Aprendendo Palavras — início") não contém o slogan visível ("Cole, ouça e revise").
- [ ] **G3 — Validar antes/depois.** Registrar capturas em larguras de celular e desktop, executar testes automatizados e verificar os fluxos principais manualmente; manter CSS simples e não adicionar bibliotecas de UI sem benefício demonstrado.

### Avaliação das propostas de aprendizagem recebidas

| Proposta | Viabilidade e situação atual |
| --- | --- |
| Repetir uma frase N vezes e pausar | **Implementada (H1):** repetição de 1–3 vezes e pausa configurável entre repetições, separada da pausa entre itens. |
| Repetição A–B | **Implementada (H7):** repetir intervalos de frases ou uma seleção arbitrária do texto até cancelar; pares alinhados não contaminam a seleção do original. A acessibilidade da seleção ainda precisa de validação. |
| Shadowing lento/normal e pausa | **Implementado:** shadowing, controle de velocidade e pausa entre frases; as ações ficam disponíveis assim que a fala termina (F1). |
| Velocidades diferentes por etapa | **Implementada (H2):** velocidades independentes para a primeira, segunda e terceira escuta, com valores iniciais lento/normal/rápido. |
| Ditado | **Implementado (H3):** compara localmente o texto digitado com a frase, destaca palavras corretas/ausentes/incorretas e não usa reconhecimento de voz. |
| Quiz de reconhecimento de palavras | **Implementado (H4):** permite palavra→significado ou significado→palavra, usa apenas significados do arquivo e reduz o número de alternativas conforme os dados disponíveis; sem traduções ou APIs inventadas. |
| Cloze para frases | **Implementado (H5):** o leitor oferece exercício na frase atual, escolhe uma palavra do trecho e permite responder, ouvir ou revelar. |
| Favoritos | **Viável:** estado temporário por item, separado de “revisar”, com inclusão opcional no PDF (F5). |
| Cronograma de revisão | **Já amplamente implementado:** o PDF guarda data, etapa e histórico limitado; o app oferece intervalos 1, 3, 7, 14, 30 e 60 dias, além de progresso por item. Estados mais detalhados como “estudei”, “entendi” e “lembrei sem consultar” são uma extensão opcional, não exigem uma agenda no site. |
| Leitura assistida de textos | **Já implementada:** frase atual destacada, avanço, repetição, pausas, controles e clique para ouvir uma frase novamente. |
| Comparação lado a lado | **Implementada (H6):** inserir traduções alinhadas manualmente, ouvir original ou tradução e exportar pares lado a lado no PDF. |
| Continuidade pelo PDF | **Implementada:** o pacote inclui idiomas de origem/destino, data, conteúdo, traduções, progresso, próxima revisão e preferências compactas validadas; não salva estado no site. |
| Sessão em memória | **Implementada (I3):** alterações em estudo/texto mostram aviso e ativam `beforeunload`; a confirmação nativa continua dependente do navegador. |
| Nova mensagem de apresentação | **Implementada na tela inicial (I4):** “Seu conteúdo. Seu ritmo. Seu material de estudo.” e descrição focada em escuta e arquivos de revisão. A revisão de todos os README permanece reservada para o final. |

#### Fase H — Novos exercícios opcionais

- [x] **H1 — Pausa entre repetições configurável.** Repetições e pausa (0, 450, 1.000 ou 2.000 ms) são configuráveis separadamente da pausa entre itens; padrão de 450 ms. Coberto por `tests/screens.test.js`.
- [x] **H2 — Perfis de velocidade por etapa.** A escada do leitor aceita velocidades independentes para a primeira/segunda/terceira escuta, inicialmente 0,7×/1×/1,3×, dentro dos limites suportados. Coberto por `tests/screens.test.js`.
- [x] **H3 — Ditado local.** Reproduz a frase, recebe a resposta digitada e compara localmente, com destaque de palavras corretas, ausentes e incorretas; não envia áudio ou texto a serviços externos. Coberto por `tests/screens.test.js`.
- [x] **H4 — Quiz de palavras.** Oferece palavra→significado ou significado→palavra usando somente dados do material; exige pelo menos dois significados e mostra até quatro alternativas. Coberto por `tests/screens.test.js`.
- [x] **H5 — Cloze em frases.** O leitor oferece exercício na frase atual, oculta uma palavra do próprio trecho e permite ouvir, responder, verificar e revelar; o texto original fica visualmente oculto enquanto o exercício está aberto. Coberto por `tests/screens.test.js`.
- [x] **H6 — Texto bilíngue alinhado.** A tela de texto aceita uma tradução por trecho/frase, apresenta pares alinhados, permite ouvir a tradução e exporta a comparação sem depender de tradução automática. Os idiomas e pares são preservados no pacote; coberto por `tests/screens.test.js`, `tests/format.test.js` e `tests/pdf-roundtrip.test.js`.
- [x] **H7 — Repetição A–B de trecho arbitrário.** Além dos intervalos de frases, a seleção do texto original pode ser repetida em loop; selecionar sobre conteúdo bilíngue mapeia somente ao original e o loop pode ser cancelado. Coberto por `tests/audio.test.js` e `tests/screens.test.js`; a validação formal com teclado/leitor de tela permanece pendente em G2.

#### Fase I — Continuidade portátil, aviso e apresentação

- [x] **I1 — Checklist manual de estudo no PDF.** PDFs incluem caixas imprimíveis para “Estudei”, “Compreendi sem consultar”, “Lembrei sem consultar” e “Preciso revisar novamente”. A pessoa marca no papel/leitor; essas marcas não atualizam nem são importadas como metadados. O progresso estruturado continua limitado ao que o pacote já suporta. Extração de texto e ida e volta do PDF cobertas por `tests/pdf-roundtrip.test.js`.
- [x] **I2 — Preferências no pacote, se úteis.** Preferências compactas e validadas de estudo são opcionais no pacote PDF v3, restauradas ao reabrir e incluídas na próxima exportação. Não há persistência de progresso ou material no site. Coberto por `tests/format.test.js`, `tests/screens.test.js` e `tests/pdf-roundtrip.test.js`.
- [x] **I3 — Aviso de progresso não exportado.** As telas de estudo e texto avisam que alterações estão apenas na página e recomendam exportar um PDF; `beforeunload` solicita confirmação como proteção adicional. A cobertura automatizada confirma o aviso e a prevenção do evento, não garante que todo navegador exibirá diálogo nativo.
- [x] **I4 — Atualizar apresentação do app.** Tela inicial atualizada com a mensagem “Seu conteúdo. Seu ritmo. Seu material de estudo.” e descrição da prática de escuta e dos arquivos de revisão; revisão final de todos os README continua no encerramento do plano.

**Recomendação atual:** H1–H7, I1–I4, E1–E6 estão implementados e cobertos pelos testes indicados; H7 ainda requer validação de acessibilidade específica. Não adicionar geração automática de traduções/distratores (escolher as opções erradas entre as palavras que a pessoa já escreveu não é gerar, pela Decisão 100(i)), OCR de marcações em papel, login, sincronização ou serviços remotos. A escolha do conteúdo do PDF continua explícita.

### Revisão da qualidade dos testes

- [x] Revisar os testes existentes relacionados às áreas alteradas e remover verificações frágeis ou que apenas repetem detalhes de implementação.
- [x] Cobrir resultados observáveis, entradas inválidas, cancelamento e compatibilidade de arquivos com casos focados.
- [x] Executar `npm.cmd run check` e registrar comandos/resultados; manter testes de navegador real separados dos testes automatizados.
- [x] **Prova real limitada do TTS.** No site publicado, inglês com `af_heart` gerou e reproduziu um MP3 de 3,984 s usando WebGPU. A pronúncia não recebeu avaliação humana documentada; os outros seis idiomas foram rejeitados pela API antes da geração. Isso não substitui M1 nem os benchmarks.

### Enxugamento e legibilidade do código

- [x] Auditar imports/variáveis sem uso com ESLint e módulos JavaScript desconectados do ponto de entrada; todos os 46 módulos são alcançáveis, incluindo os Workers. Não foram encontrados módulos órfãos para remover.
- [x] Manter as mudanças enxutas e relacionadas às entregas, preservando comportamento e padrões; não adicionar abstrações, dependências ou refatorações sem necessidade.
- [x] Validar a limpeza com lint, testes e busca de referências para não deixar código morto nem remover funcionalidades usadas indiretamente.
- [x] Revisar e remover, em uma alteração de limpeza separada, a exportação `raw()` de `js/core/dom.js`: removida na versão 3.12.1, com os testes e o `CONTRIBUTING.md` ajustados; `html()` e `SafeHtml` preservados.

## 4A. Caderno de Estudos e continuidade pelo JSON (visão geral)

Esta seção reúne as funcionalidades novas em um só lugar. Os detalhes de cada fase estão abaixo, em "Fase P", "Fase Q", "Fase R" e "Fase S".

### Fluxo de dados

```mermaid
flowchart LR
    M[Material colado ou PDF/EPUB aberto] --> S[Sessão de estudo]
    S -->|baixar| PR[Progresso em JSON]
    S -->|baixar| PDF1[PDF ou EPUB da sessão]
    S -->|Criar Caderno| CAD[(Caderno em JSON<br/>fonte dos dados)]
    PDF1 -->|Converter em Caderno| CAD
    CAD -->|gera, com o JSON embutido| VIS[PDF e EPUB do Caderno]
    VIS -->|reenviar para incrementar ou revisar| CAD
    CAD -->|Incrementar: nova sessão ou edição| INC[Nova versão do Caderno]
    CAD -->|Consultar e revisar| REV[Sessões atrasadas, para hoje e futuras]
    INC -->|baixar novo JSON, PDF e EPUB| CAD
    REV -->|baixar novo JSON, PDF e EPUB| CAD
    CAD -->|Gerenciar Caderno em PDF ou EPUB| GER[Apagar, reordenar, datas e níveis]
    GER -->|baixar novo JSON e o mesmo formato| CAD
```

### Mapa de situação

| Fase | Entrega | Situação |
| --- | --- | --- |
| P1 | Progresso da sessão em JSON | Concluída (3.14.0) |
| P2 | Exportação EPUB | Concluída (3.13.0) |
| P3 | Modelo do Caderno em JSON | Concluída (3.14.0) |
| P4 | PDF e EPUB do Caderno gerados a partir do JSON, com o JSON embutido | Concluída (3.14.0); falta conferir em leitores reais (Prompt 30) |
| P5 | Criar, converter e incrementar o Caderno (nova lição ou edição) e palavras repetidas entre lições | Em andamento: P5a a P5e e P5g concluídas (3.23.0 e 3.24.0); palavras repetidas no Prompt 14 (feito) |
| P6 | Consultar e revisar o Caderno pelos modos de estudo | Feito (Prompts 20 e 22 (feitos), na 3.29.0 e na 3.31.0, Decisão 23) |
| P7 | Regeneração segura | Concluída |
| P8 | Gerenciar Caderno em PDF e em EPUB, com o menu da tela inicial dividido por formato | Concluída: P8a (Prompt 24 (feito), 3.32.0), P8b e P8d (Prompt 25 (feito), 3.33.0), P8c e P8e (Prompt 26 (feito), 3.34.0) |
| P9 | "Lição" no lugar de "Sessão", painel de estudo, sumário com datas e calendário | Concluída (3.15.0 a 3.18.0); falta conferir em aparelhos reais (Prompt 30) |
| P10 | Arquivos do Caderno (JSON principal, leve ou completo, avisos, download) e recuperação do JSON | Concluída: P10a (Prompt 10 (feito), 3.19.0 e 3.20.0) e P10b (Prompt 11 (feito): cópia quebrada na 3.21.0, recuperação do JSON na 3.22.0); falta conferir em aparelhos reais (Prompt 30) |
| P10c | "Salvar meu Caderno": download simplificado, com o JSON como ação principal | Concluída no app (Prompt 21 (feito), Decisão 34, 3.30.0); falta conferir em aparelhos reais (Prompt 30) |
| A1b | Avisar quando não há voz instalada para o idioma do material, com instruções | Concluída no app (Prompt 19 (feito), 3.27.0); falta conferir em aparelhos reais (Prompt 30) |
| P11 | Fonética (IPA) no modo Palavras, com hiragana, katakana e rōmaji Hepburn no japonês | Planejada (Prompts 14 a 16, Decisões 18 e 35) |
| P13 | Escrita da interface em japonês (漢字かな, ひらがな ou カタカナ) e rōmaji como entrada (ler e digitar) | Planejada (Prompts 17 e 18, Decisões 18 e 36) |
| P12 | Escolher o trecho de arquivos externos | Feito no Prompt 5 (feito), que substitui os antigos 32 e 33: TXT, MD, SRT e VTT (3.58.0) e PDF e EPUB (3.59.0) no visualizador, e o uso do trecho (3.60.0) |
| P14 | Materiais com origem (música, poema, livro, filme, série, vídeo, discurso, meu texto; letras sincronizadas .lrc): embaralhado e depois na ordem, campos no PDF e no EPUB, complementos e índice por tema; textos sagrados com referências (Prompt 25) | Planejada (Prompts 19 a 21 e 25; coleções e índice no Prompt 58; Decisões 37 e 38) |
| P15 | Coreano com romanização revisada: leitura nos três modos, letras com a romanização linha a linha e respostas digitadas | Planejada (Prompt 22, Decisão 40) |
| P16 | Idiomas novos: grego (com transliteração), latim, turco, indonésio e malaio | Planejada (Prompt 23, Decisão 41) |
| P17 | Camadas do texto: forma latina em cima de toda escrita não latina, tradução embaixo de cada linha em sombra, botões para ligar e desligar (modo escuta) e as mesmas camadas no PDF e no EPUB | Planejada (Prompt 24, Decisões 41 e 42) |
| TTS | Prova de conceito das vozes em outros idiomas e decisão (seção 8) | Planejada (Prompts 26 e 27) |
| Q3 | Revisão de arquitetura e qualidade do código | Planejada (base no Prompt 15 (feito) e revisão final no Prompt 29, antes de Q1) |
| Q1 | Rebrand para SkillHNotes e formato final | Planejada (Prompts 32 e 33, juntos na 4.0.0 pela branch `release/4.0.0`; READMEs no Prompt 36) |
| Q2 | Identificadores em inglês, sem mudar os formatos | Concluída (3.25.5) |
| Q4 | CI: cobertura das linhas novas em cada PR, CodeQL e revisão de dependências | Feita (Prompt 17 (feito), 3.25.2; ruleset e Dependabot ligados em 10/12/2026) |
| Q5 | CI: testes em navegador real (Chromium, Firefox e WebKit), acessibilidade e EPUBCheck | Feita (Prompt 18 (feito), 3.25.4; PRs #68 e #69) |
| R1 | Guia de uso em PDF e em EPUB nos 8 idiomas | Planejada (Prompts 37 e 38) |
| R2 | Dois vídeos: desktop e celular, com EPUB e o Caderno no final | Planejada (Prompt 39) |
| R3 | Documentação técnica em inglês, português e espanhol e READMEs em três idiomas | Planejada (Prompts 34 a 36) |
| S0 | jsPDF alinhado, pdf.js protegido e regex compatível | Concluída |
| S1 | Atualizar o pdf.js sem perder navegadores | pdf.js 4.10.38 (Prompt 23 (feito), 3.31.1); falta a verificação manual (S3) |
| S2 | Definir e proteger o piso de navegadores | Concluída (Prompt 23 (feito), 3.31.1) |
| S3 | PDF e EPUB em navegadores reais | Planejada (Prompt 30) |
| T1 | App pelo navegador: instalação, arquivos e aviso de versão nova | Planejada (Prompt 40) |
| T2 | Instalador Electron para Windows e Linux | Removida (Decisão 34) |
| T3 | Atualização automática e lançamento por tag | Removida (Decisão 34); o lançamento por tag vai para o Prompt 45, com a extensão |

**Prompts e decisões (Decisão 34, 05/12/2026):** a ordem de execução e o texto de cada prompt ficam em [`prompts/`](prompts/README.md), um arquivo por prompt (os que faltam fazer em `prompts/abertos/`; os executados são apagados e lidos pelo commit, Decisão 103), e as decisões em [`DECISOES.md`](DECISOES.md). O Notion fica como arquivo histórico e lista de conferência. A Decisão 34 também: antecipou os identificadores em inglês para o Prompt 16 (feito) (Q2), sem mudar os formatos; juntou o rebrand e o formato final (Prompt 32) com a remoção da leitura dos formatos antigos (Prompt 33) num lançamento só, a 4.0.0; simplificou o download do Caderno (Prompt 21, feito); acrescentou o aviso de voz ausente (Prompt 19 (feito), A1b); e tirou o instalador Electron e a atualização automática (T2 e T3). As Decisões 35 e 36 acrescentaram o rōmaji Hepburn na leitura das palavras japonesas (P11) e o rōmaji como entrada, para ler e digitar (Prompt 18). As referências deste arquivo usam essa numeração; as anteriores estão registradas em `DECISOES.md`.

## Fase P — Caderno de Estudos e progresso em JSON

**Princípio:** o JSON é a fonte dos dados do Caderno; o PDF e o EPUB são gerados a partir dele. Como já acontece com o pacote dos materiais, o PDF e o EPUB do Caderno levam uma cópia do JSON embutida, então a pessoa pode reenviar qualquer um dos três arquivos para revisar ou incrementar. Todos os arquivos são baixados pela pessoa. Nada é salvo no site, e o arquivo enviado nunca é alterado: cada incremento gera uma nova versão para download.

**Ordem e dependências:** P1 é independente. P3 → P4 → P9 → P10 → P5 → P6 → P7 → P8, nessa ordem (Prompts 7 a 26 (feitos); o Prompt 15 (feito) é a base de qualidade, os Prompts 17 e 18 (feitos) cuidam da CI e o Prompt 23 (feito) é a Fase S, antes do Gerenciar em PDF). P11, P13 e P12 vêm depois da P8, nessa ordem (Prompts 14 a 18 e Prompt 5). O EPUB do Caderno (P4b) depende de P2 estar na `main`. Não começar uma etapa antes de a anterior estar concluída e testada.

**Decisões já tomadas (03/12/2026):**

- O incremento segue o Caderno em JSON (opção "b"), e não a edição direta de cada PDF/EPUB de material avulso. Os PDFs/EPUBs de material no formato atual podem ser convertidos em Caderno (P5b). Arquivos de formatos anteriores não são convertidos (ver "Remover a leitura de formatos antigos").
- PDF e EPUB são equivalentes: o que um faz no Caderno, o outro também faz.
- **Tamanho do JSON embutido (P4c): o maior possível.** O app não impõe limite: o PDF e o EPUB levam o JSON inteiro. Na P4, medir o teto real de cada formato com um Caderno grande (por exemplo, 50 sessões de texto longo), guardar o JSON no lugar do arquivo que comporta mais dados e registrar o teto medido em `docs/FORMATO-CADERNO.md`. Se um Caderno passar do que o formato aguenta, o JSON continua disponível para download e a pessoa é avisada (P7). *Superado em parte pela Decisão 11 (P10): o JSON é o arquivo principal, e o Caderno pode sair leve (sem a cópia) ou completo (com a cópia compactada e soma de verificação).*
- **Itens removidos (P5d): apagados de vez.** A nova versão não guarda registro dos itens removidos. O arquivo da versão anterior, que a pessoa já tem, continua com eles.
- **Nome dos arquivos: o mesmo padrão da exportação de PDF** (`nomeArquivoPdf`): `<prefixo>_<título>_<AAAA-MM-DD>_<HHhMM>.<extensão>`, com o título reduzido por `slug` (até 30 caracteres) e a data e hora de `carimboArquivo`. _Para o Caderno, a Decisão 70 (E10, 3.37.0) trocou o padrão: o nome do arquivo aberto ou `caderno_<título>`, sem data nem hora (ver `docs/FORMATO-CADERNO.md`, "O nome dos arquivos")._
  - Caderno (JSON, PDF, EPUB e ZIP): o nome do arquivo aberto (`meu-ingles.json`) ou, no Caderno novo ou renomeado, `caderno_<título>` (`caderno_ingles-basico.json`, `.pdf` e `.epub`). Os arquivos da mesma versão têm o mesmo nome-base, como no kit PDF + MP3.
  - Progresso de uma sessão avulsa (P1), prefixo `progresso_`. Exemplo: `progresso_palavras-de-03-12-2026_2026-12-03_18h56.json`.
  - O número da versão (`versaoConteudo`) fica dentro do arquivo, e não no nome: a data e a hora já distinguem as versões.
- **Um idioma por Caderno, com a variante em cada lição (Decisão 22, 05/12/2026).** O campo `idioma` do Caderno guarda só o idioma-base (`"en"`, `"pt"`), escolhido ao criar e que não muda. Cada lição guarda a variante em `conteudo.idioma` (`"en-US"`, `"en-GB"`, `"pt-BR"`, `"pt-PT"`). A variante vem do material e pode ser trocada ao acrescentar a lição e no "Editar" (P5d), nunca no Gerenciar (P8). Ela aparece no cabeçalho da lição, no PDF e no EPUB, e na lista de lições do app, mas não no sumário; idiomas com uma só variante não mostram escolha. A escolha da pessoa vale mais que a detecção automática. Material em outro idioma é recusado ao acrescentar uma lição: "Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele." As palavras repetidas (P5f) contam entre variantes do mesmo idioma; a voz e a fonética (P11) seguem a variante da lição. Entra na v1 antes do Prompt 12 (feito) ser mesclado (Decisão 13).

- [x] **P1 — Progresso da sessão em JSON.** Exportar e importar o estado da sessão: itens marcados, item atual, velocidade, shadowing, palavras capturadas e texto original. Validar antes de substituir a sessão atual e pedir confirmação se houver sessão em andamento. Campo `versao`: um arquivo de outra versão é recusado com mensagem clara, sem migração. Documentar em `docs/FORMATO-PROGRESSO.md`. Feito em `js/study/progresso.js`, com testes de ida e volta, recusas e telas. O material reaproveita o pacote do PDF e do EPUB. A abertura fica na tela inicial; como sair de uma tela de estudo já encerra a sessão, a confirmação acontece na saída ("Sair sem salvar o progresso?"). Falta conferir em navegadores reais.
- [x] **P2 — Exportação EPUB.** Modos Texto, Frases e Palavras, com o mesmo título, idioma e metadados do PDF. Biblioteca escolhida após comparação documentada. Processamento no navegador. Só começa depois de confirmar que EPUB entra no plano. Entregue na versão 3.13.0 com fflate; comparação em `docs/FORMATO-EPUB.md`; estrutura conferida em `tests/epub-exporter.test.js` e com o EPUBCheck 5.4.0. O EPUB também é reaberto pelo app (pacote no OPF, área própria na tela Revisar), com ida e volta conferida em `tests/epub-importer.test.js`.
  - [ ] Conferir a leitura em e-readers e aplicativos reais (Kindle, Kobo, Apple Books, Google Play Livros).
  - [ ] Conferir visualmente a área de EPUB da tela Revisar e os botões novos (EPUB, kit EPUB + MP3, EPUB combinado) nos temas claro e escuro e em tela de celular.
  - [ ] Revisar com falantes nativos os textos novos do EPUB nos oito idiomas da interface (junto com a revisão pendente da Etapa 5).
  - [ ] Avaliar o `toc.ncx` (sumário do EPUB 2) só se algum leitor real não mostrar o sumário do EPUB 3.
- [x] **P3 — Modelo do Caderno em JSON.** Metadados (`versao`, `id`, `titulo`, `idioma`, `criador`, `imagemCapa`, `dataCriacao`, `dataAtualizacao`) e sessões (`id`, `modo`, `titulo`, `dataCriacao`, `dataRevisao`, `etapaRevisao`, `conteudo`). Funções puras em `js/study/caderno.js`. Reutiliza `ETAPAS_REVISAO = [1, 3, 7, 14, 30, 60]` de `js/config.js`. Documentar em `docs/FORMATO-CADERNO.md`. Feito, com `criarNovoCaderno`, `incrementarSessao`, `calcularProximaRevisao` e `validarCaderno`, conferidos em `tests/caderno.test.js` (escada completa, erros, mudança de mês e de ano, recusas e imutabilidade). Também ficaram no formato `app` e `formato: 'caderno'`, para recusar arquivos de outro tipo.
  - [x] **P3a — Conteúdo da sessão no formato do pacote atual.** O `conteudo` de cada sessão usa o mesmo pacote de `js/pdf/format.js` (itens, contextos, significados, notas, favoritos, marcações, tradução e `progresso` por item). Assim não surge um segundo modelo de material, e o progresso de cada item continua existindo dentro do Caderno.
  - [x] **P3b — Versão do conteúdo.** Campo `versaoConteudo` (começa em 1 e soma 1 a cada incremento), separado de `versao`, que é a versão do formato. A `dataAtualizacao` muda junto.
  - [x] **P3c — Validação e versões do formato.** Recusar com mensagem clara um JSON inválido ou de outra versão do formato. Sem leitura do formato anterior nem migração, como no PDF (`docs/FORMATO-PDF.md`).
  - **Janela da v1 (Decisão 13):** fechou na 3.23.0, com o Prompt 12 (feito) (criar Caderno). Daqui em diante, só campos opcionais; mudança incompatível exige v2. O rebrand (Q1) leva o Caderno para a v2, e os Cadernos da versão 3 deixam de abrir no app (Decisão 24); o PDF e o EPUB continuam legíveis em qualquer leitor.
- [x] **P4 — PDF e EPUB do Caderno gerados a partir do JSON.** Nova dependência só com medição que justifique. Feito sem dependência nova (jsPDF e fflate), com a montagem compartilhada em `js/study/caderno-conteudo.js`, `js/pdf/caderno.js` e `js/epub/caderno.js`. Testes em `tests/caderno-pdf.test.js`, `tests/caderno-epub.test.js` e `tests/caderno-revisar.test.js`; exemplos conferidos visualmente no navegador.
  - [x] **P4a — PDF.** Capa, sumário com links internos, sessões com paginação automática e numeração final. Reutiliza o renderizador atual (`jspdf`).
  - [x] **P4b — EPUB.** Um capítulo por sessão e o sumário do livro (`nav`), reutilizando `js/epub/`. Mesmo conteúdo e mesmas informações de revisão do PDF.
  - [x] **P4c — JSON embutido nos dois.** O PDF e o EPUB levam o JSON completo do Caderno, como o pacote dos materiais hoje (com marcador e versão próprios do Caderno). Respeitar o limite decidido antes desta etapa. Teto medido e registrado em `docs/FORMATO-CADERNO.md`: os dois formatos guardam o JSON inteiro até o limite do formato do Caderno (20 MB); o EPUB comporta mais, por ser compactado.
  - [x] **P4d — Reabrir.** A tela Revisar reconhece o JSON, o PDF e o EPUB do Caderno (o EPUB na área própria de EPUB) e os distingue de um material avulso. Lista própria "Cadernos abertos"; outra versão é recusada com mensagem.
  - [x] Validar o EPUB do Caderno com o EPUBCheck. Seis exemplos (com e sem capa, japonês, 61 sessões, rótulos em português e japonês) passaram no EPUBCheck 5.4.0 sem erros nem avisos.
  - [ ] Conferir o PDF e o EPUB do Caderno em leitores reais e medir a geração de um Caderno grande em celulares.
- [x] **P5 — Criar e incrementar.**
  - [x] **P5a — Criar Caderno.** Usa o material atual (o que está aberto para estudo) como primeira lição. O idioma do Caderno é o idioma-base do material, e a variante do material vira a da primeira lição, que a pessoa pode trocar (Decisão 22).
  - [x] **P5b — Converter em Caderno.** Um PDF ou EPUB de material avulso no formato atual vira a primeira lição de um Caderno novo, com o progresso preservado. O Caderno herda o idioma do material; a variante pode ser trocada (Decisão 22).
  - [x] **P5c — Incrementar com uma lição nova.** Enviar o JSON, o PDF ou o EPUB do Caderno e acrescentar o material atual como lição nova. `incrementarSessao` já registra o dia de estudo; ao gerar o PDF e o EPUB, passar `evento: EVENTOS_ESTUDO.licaoNova`, para o painel mostrar o aviso de revisões pendentes, e mostrar o mesmo aviso na tela (`avisoRevisoesPendentes`). Material em outro idioma é recusado com a mensagem da Decisão 22; a variante da lição nova pode ser trocada antes de acrescentar.
  - [x] **P5d — Editar uma lição existente (Palavras e Frases).** Só no app, ao abrir o Caderno: cada lição aparece separada, com o seu botão "Editar". Acrescentar itens (entram sem progresso; item que já está na mesma lição não entra de novo, com aviso), editar significado, nota e contexto, e remover itens com confirmação. Os itens antigos mantêm o progresso. Salvar a edição conta como dia de estudo, com aviso se ainda houver lições atrasadas ou para hoje; editar não é revisar, então a etapa e a data de revisão não mudam (vale também para P5e). Ao salvar: `registrarDiaEstudo`, e o PDF e o EPUB gerados com `evento: EVENTOS_ESTUDO.licaoEditada`; o aviso também aparece na tela (`avisoRevisoesPendentes`). No "Editar" também se troca a variante do idioma da lição (por exemplo, inglês dos EUA para britânico), mantendo o progresso; o idioma-base não muda (Decisão 22).
  - [x] **P5e — Editar uma lição existente (Texto).** Acrescentar parágrafos no final. As marcações "Revisar" e a tradução alinhada dos trechos antigos continuam valendo, porque apontam para a posição dos trechos.
  - [x] **P5f — Palavras repetidas entre lições (Decisão 19).** Cada lição é independente e nenhuma palavra é retirada. Uma palavra ou frase que já está numa lição anterior do mesmo modo (Palavras com Palavras, Frases com Frases; Texto fica de fora) aparece com outra cor, o aviso em texto "Palavra já estudada na Lição X" e um link para a lição mais antiga que a tem, no app, no PDF e no EPUB. Mesma palavra: o mesmo texto, sem diferenciar maiúsculas e minúsculas e sem os espaços das pontas; acentos diferenciam. Variantes do mesmo idioma contam como o mesmo idioma: "water" numa lição em en-US e numa em en-GB é repetida (Decisão 22). A mais antiga é a de menor `dataCriacao` e `horaCriacao`; no empate, a que vem antes no Caderno. A marca é calculada na hora, sem campo novo no JSON. O "Exportar PDF/EPUB combinado" continua juntando os repetidos como hoje (`metadadosCombinados`); o Caderno não junta.
  - [x] **P5g — Nova versão para download.** Soma 1 em `versaoConteudo`, atualiza `dataAtualizacao` e oferece o novo JSON, PDF e EPUB; a pessoa escolhe quais baixar, e o JSON é sempre oferecido. O arquivo enviado nunca é alterado.
  - [x] **P5h — Testes.** Ida e volta JSON → PDF → reabrir e JSON → EPUB → reabrir com o Caderno idêntico; incremento que preserva o progresso dos itens antigos; palavras repetidas marcadas com o link para a lição mais antiga e sem repetição dentro da mesma lição; conversão de material avulso; arquivo inválido ou de formato mais novo recusado; textos novos nos oito idiomas da interface.
- [x] **P6 — Consultar e revisar (Prompts 20 e 22 (feitos), Decisão 23).** Aceita o JSON, o PDF ou o EPUB do Caderno. Em "Cadernos abertos", cada lição tem o botão "Revisar", e há "Revisar atrasadas e de hoje", uma lição por vez. A lição abre nas telas de estudo que já existem (Palavras e Frases: flashcards, escuta ativa, ditado e quiz com áudio; Texto: leitura e shadowing). Classifica as lições em atrasadas, para hoje e futuras com a mesma função do painel (P9b), sem uma segunda classificação. A unidade de revisão é a lição inteira. "Concluir revisão" pergunta pela lição inteira: "Lembrei" avança a etapa e "Preciso rever" volta para 1 dia, com a função da P3; o app sugere a resposta pela proporção de "Entendi", mas a pessoa decide. No fim, oferece novo JSON, PDF e EPUB para download, numa versão só (`newNotebookVersion`, versão do arquivo enviado + 1). Sair no meio pede confirmação. O JSON é sempre atualizado primeiro: revisando pelo PDF ou pelo EPUB, o app atualiza o JSON e avisa "JSON de jornada atualizado"; o PDF e o EPUB novos são gerados a partir desse JSON, e nunca do arquivo enviado. Durante a revisão, "Entendi" e "Revisar" marcam os itens (nível forte ou fraca); no Texto, valem as marcações "Revisar" dos trechos. Sem marcação, o nível dos itens não muda. A próxima revisão do painel passa a considerar as lições de hoje e as atrasadas. Revisão concluída de ao menos uma lição: `registrarDiaEstudo` e `ultimaRevisao` com a data do dia (o campo já existe, mas ainda nenhuma função o preenche). Regras e funções puras feitas na 3.29.0 (Prompt 20 (feito), `js/study/lesson-review.js`, com testes em `tests/lesson-review.test.js`), inclusive a próxima revisão do painel, do calendário e do card. Tela e downloads feitos na 3.31.0 (Prompt 22 (feito): `js/study/lesson-review-flow.js`, `js/ui/lessonReview.js` e o card "Cadernos abertos"), com testes em `tests/lesson-review-flow.test.js`, `tests/notebook-lesson-review.test.js` e o e2e de `e2e/notebook.spec.js`. A validação visual no navegador (tema claro, escuro e celular) é do dono do projeto.
- [x] **P7 — Regeneração segura.** Se o PDF ou o EPUB falhar, o JSON atualizado continua disponível para download e o erro é informado. Uma falha num dos dois formatos não impede o download do outro.
- [x] **P8 — Gerenciar Caderno (Decisão 8; uma tela só desde a 3.62.0, Decisão 124b).** Uma área dedicada à edição do Caderno como um todo, separada por formato como na exportação: um Gerenciar Caderno para PDF e outro para EPUB. Os dois aceitam também o JSON e geram uma versão nova para download (o arquivo enviado não muda).
  - [x] **P8a — Operações puras.** Em `js/study/caderno.js`: apagar lições (sessões) e itens, mudar a ordem das lições e dos itens (sem reordenar parágrafos de Texto), mudar a data de revisão de uma lição e marcar itens como "Entendi" ou "Revisar" pelo `nivel` do progresso por item. Os campos por item vêm de uma lista única em `js/pdf/format.js`, e a remoção de itens é a mesma da edição (P5d), extraída para um módulo compartilhado. O Caderno sempre mantém pelo menos uma lição. As operações não mudam `versaoConteudo`: ela sobe uma vez, ao baixar a versão nova, com `novaVersaoCaderno` (Decisões 21 e 29). Feito no Prompt 24 (feito) (3.32.0), comprovado por `tests/notebook-manage.test.js` e `tests/notebook-items.test.js`: as operações ficam em `js/study/notebook-manage.js` (com o modo de revisão, "Estudar esta lição" e os trechos "Revisar" do Texto), os campos por item em `js/study/notebook-items.js`, e o mapa de páginas é o `notebookPageMap`.
  - [x] **P8b — Gerenciar Caderno (PDF).** Visualizador das páginas do PDF no app, com um mapa de páginas gerado pelo PDF do Caderno para ligar cada página às lições e aos itens. Apagar páginas, confirmações, desfazer e aviso ao sair sem salvar. Baixa o novo JSON e o PDF; o EPUB fica em botão separado. Exige revisão de segurança do pdf.js antes de exibir páginas. Feito no Prompt 25 (feito) (3.33.0): rota `#/gerenciar-pdf` (`js/screens/ManagePdfScreen.js`), sessão em `js/study/manage-session.js` e visualizador em `js/ui/pdfViewer.js`, comprovados por `tests/manage-pdf-screen.test.js`, `tests/manage-session.test.js`, `tests/pdf-viewer.test.js` e `e2e/manage.spec.js`. Decisão de segurança aprovada: o visualizador só desenha o canvas (sem camada de texto, anotações, scripts ou XFA, com `isEvalSupported: false`) e só o PDF gerado pelo app a partir do Caderno validado, nunca o arquivo enviado; a CSP não mudou. Também tem o modo de revisão e "Estudar esta lição" (ajuste do planejamento 04).
    - [ ] Conferir o visualizador num celular de verdade, com um Caderno grande (Prompt 30).
  - [x] **P8c — Gerenciar Caderno (EPUB).** Visualizador dos capítulos em `iframe` isolado (técnica trocada no Prompt 26 (feito), ver abaixo), sem scripts. As páginas usam o mesmo mapa (calculado com os mesmos parâmetros do PDF: idioma da interface e opções), exibidas como seções numeradas. A técnica do `iframe` e a mudança na CSP do `index.html` são definidas no Prompt 26 (feito). Baixa o novo JSON e o EPUB. Feito no Prompt 26 (feito) (3.34.0): rota `#/gerenciar-epub` (`js/screens/ManageEpubScreen.js`, com a base comum às duas telas em `js/screens/ManageNotebookScreen.js`) e visualizador em `js/ui/epubViewer.js`, comprovados por `tests/manage-epub-screen.test.js`, `tests/epub-viewer.test.js`, `tests/notebook-epub-sections.test.js`, `tests/manage-session.test.js` e `e2e/manage.spec.js` (Chromium, Firefox e WebKit). Técnica aprovada com o dono do projeto: o `iframe` com `srcdoc` e `sandbox` sem `allow-scripts` foi testado nos três motores e, no WebKit, bloqueia também os ouvintes do app (cliques, seleção e links); por isso o capítulo é desenhado na página, a partir do XHTML gerado pelo app e reconstruído por uma lista do que é permitido. A CSP não mudou. As seções existem só no visualizador; o EPUB baixado não muda.
  - [x] **P8d — Menu da tela inicial dividido em PDF e EPUB.** Cada área reúne abrir, revisar e gerenciar do seu formato. Os modos de estudo e o progresso em JSON ficam fora das áreas. Feito no Prompt 25 (feito) (3.33.0), comprovado por `tests/menu-screen.test.js`, `tests/review-screen-areas.test.js` e `e2e/manage.spec.js`: as entradas levam à área de arquivos do formato ou ao card "Cadernos abertos" (`#/revisar?area=…`). O "Gerenciar Caderno (EPUB)" entra no Prompt 26 (feito).
  - [x] **P8e — Testes.** Operações puras, telas, ida e volta com o Caderno idêntico depois de cada edição e textos novos nos oito idiomas da interface. Feito nos Prompts 24 a 26 (feitos): as operações em `tests/notebook-manage.test.js`, as telas em `tests/manage-pdf-screen.test.js` e `tests/manage-epub-screen.test.js` (com a ida e volta JSON → PDF e JSON → EPUB e a paridade: o mesmo Caderno editado pelas duas telas dá o mesmo JSON), os textos em `tests/i18n-screens.test.js` e os fluxos em `e2e/manage.spec.js`.
- [x] **P9 — "Lição", painel de estudo e calendário (Prompts 7 a 9, feitos).**
  - [x] **P9a — "Lição" no lugar de "Sessão"** nos textos do Caderno, no PDF, no EPUB e na documentação, nos 8 idiomas. Os nomes internos só mudam no rebrand. Feito na 3.15.0: o campo `sessoes`, as funções e os arquivos `sessao-N.xhtml` do EPUB continuam; nos materiais avulsos "sessão" continua no sentido do tempo de estudo, e a legenda de revisão passou a "na próxima revisão" para todos.
  - [x] **P9b — Painel de estudo** antes do sumário, no PDF e no EPUB: dias de estudo, sequência, recorde, "Estudo interrompido em", Status do caderno e "Situação em". O Caderno nasce com o dia da criação. Campos novos na v1: `diasEstudo`, `ultimaRevisao` (data da última revisão concluída no app) e `horaCriacao` de cada lição (desempate da Decisão 19). A sequência existe só dentro do arquivo baixado, nunca no site. A classificação das revisões (atrasadas, para hoje e futuras) nasce aqui e é reutilizada pelo sumário, pela revisão (P6) e pelo Gerenciar (P8). Dados e cálculos feitos na 3.16.0 (`js/study/caderno-estudo.js`); painel no PDF, no EPUB e na lista "Cadernos abertos" na 3.17.0, com testes (`tests/caderno-painel.test.js`). O aviso de revisões pendentes no arquivo depende do evento passado pelos fluxos dos Prompts 12 e 13 (feitos).
    - [x] Conferência visual (3.17.1): a lista "Cadernos abertos" no Edge, nos temas claro e escuro, em largura de computador e de celular (390 px, emulada) e em português, japonês e russo; o painel do PDF renderizado pelo pdf.js; o EPUB no Calibre 8 (`ebook-convert`), em português e japonês. Ajustes: "Sequência atual" e "Recorde" não quebram mais no meio, no celular.
    - [ ] Conferir o painel em leitores e aparelhos reais (Kindle, Kobo, Apple Books, Google Play Livros, leitores de PDF do celular) e a lista "Cadernos abertos" num celular de verdade (Prompt 30).
    - [ ] Revisar com falantes nativos os textos do painel nos oito idiomas (junto com a revisão pendente da Etapa 5).
  - [x] **P9c — Sumário com datas e calendário de estudo:** cada lição do sumário com a data de revisão e as marcas de atrasada, de hoje e de pendente; calendário das últimas semanas no PDF, no EPUB e sempre visível no app quando há um Caderno aberto.
    - [x] Sumário com datas (3.18.0): "Lição {n} · Modo · nome" e "Revisar em <dia da semana, data completa>" no PDF e no EPUB, com as marcas "Atrasada", "Para hoje" e "Pendente" (cor e texto), classificadas por `marcasRevisao` a partir de `situacaoRevisoes`. Links do sumário do PDF e `nav` do EPUB mantidos. Testes em `tests/caderno-calendario.test.js`.
    - [x] Calendário de estudo (3.18.0): `calendarioEstudo` e `montarCalendario`, 12 semanas completas, primeiro dia da semana por idioma, hoje em destaque e o "x" nos dias de estudo; no PDF, página própria antes do sumário; no EPUB, tabela no `painel.xhtml` com o mesmo período. As revisões agendadas ficam fora da grade (decisão de 05/12/2026). Testes em `tests/caderno-calendario.test.js`.
    - [x] Calendário no app (3.18.0): no cartão de cada Caderno aberto da tela Revisar, depois de abrir o JSON, o PDF ou o EPUB, com a data de hoje, a próxima revisão e o rótulo de cada dia para leitores de tela. Testes em `tests/caderno-revisar.test.js`.
    - [x] Conferência (3.18.0): cinco EPUBs de exemplo (português, japonês, russo, francês e 61 lições em chinês) sem erros nem avisos no EPUBCheck 5.4.0; PDF renderizado pelo pdf.js; EPUB no Calibre 8 (`ebook-convert`); tela Revisar no Edge, nos temas claro e escuro, em largura de computador e de celular (390 e 320 px, emuladas).
    - [ ] Conferir o sumário e o calendário em leitores e aparelhos reais (Kindle, Kobo, Apple Books, Google Play Livros, leitores de PDF do celular) e num celular de verdade (Prompt 30), e os textos novos com falantes nativos.
- [x] **P10 — Arquivos do Caderno e recuperação (Prompts 10 e 11 (feitos), Decisão 11).**
  - [x] **P10a — Dois modos de guardar:** JSON separado com o Caderno leve (recomendado) ou só o Caderno, com a cópia do JSON compactada e com soma de verificação. Avisos só quando há Caderno em uso; lições avulsas continuam sem eles. Download em ZIP ou arquivo por arquivo.
    - [x] Modos leve e completo e reabertura (3.19.0): marcador `…:caderno:v1:leve:…` (só id, `versaoConteudo` e data) ou `…:completo:…` (soma SHA-256 e, no PDF, a cópia compactada com deflate; no EPUB, o arquivo `OEBPS/caderno.json`), em `js/study/caderno-copia.js`. Identificação visível só latina no painel, texto no PDF com a interface em japonês, chinês e russo. Soma diferente e cópia ausente recusadas com mensagem; Caderno leve sozinho "Aguardando o JSON". Teto medido de novo nos dois modos. Oito EPUBs sem erros nem avisos no EPUBCheck 5.4.0. Testes em `tests/caderno-copia.test.js` e `tests/cadernos-abertos.test.js`.
    - [x] Download e avisos (3.20.0): painel "Baixar arquivos do Caderno" com os dois jeitos, "Baixar tudo (ZIP)" e um botão por arquivo com o mesmo nome-base, com o botão do JSON nos dois jeitos (`js/services/caderno-arquivos.js`, `js/ui/cadernoDownload.js`); lembrete no topo, aviso de "só o Caderno", oferta ao abrir um completo e aviso de versões diferentes, só com Caderno em uso. README com "Dois jeitos de estudar" e "Quais arquivos guardar". Testes em `tests/caderno-arquivos.test.js` e `tests/caderno-arquivos-tela.test.js`, com e sem Caderno. Conferido no Edge (claro, escuro, 390 px, japonês) e no Calibre.
    - [ ] Conferir os downloads e os avisos num celular de verdade e em leitores reais (Prompt 30), e os textos novos com falantes nativos.
  - [x] **P10c — "Salvar meu Caderno" (Prompt 21 (feito), Decisão 34, 3.30.0):** a Decisão 34 muda só a hierarquia do painel, sem tirar nada do que a Decisão 11 garante. Ação principal "Salvar meu Caderno" (o JSON), "Versão para ler ou imprimir" (PDF e EPUB leves) e, em "Mais opções", o Caderno completo, com o aviso da Decisão 11, e "Baixar tudo (ZIP)" (o JSON e os dois leves). Saem os botões de rádio e as caixas de formato. O mesmo painel em todos os fluxos (versão nova e card dos Cadernos abertos), com os mesmos nomes e o mesmo conteúdo dos arquivos. Testes em `tests/notebook-download-panel.test.js` e `tests/notebook-files-screen.test.js` e de ponta a ponta em `e2e/notebook.spec.js` (axe com "Mais opções" aberto, no Chromium, no Firefox e no WebKit, no computador e no celular).
    - [ ] Conferir num celular de verdade (Prompt 30), e os textos novos com falantes nativos.
  - [x] **P10b — Cópia quebrada e recuperação:** o app avisa quando a cópia embutida foi alterada fora dele, reforça o aviso no download seguinte e pode refazer o JSON a partir das lições (recuperação parcial, mostrando o que se perdeu e pedindo confirmação). No PDF, só o que foi escrito como texto é recuperável: com a interface em japonês (em qualquer escrita), chinês ou russo, a recuperação pelo PDF não é oferecida, e as lições de material em japonês, coreano, chinês ou russo perdem o conteúdo, porque saem como imagem. O EPUB recupera em todos os idiomas.
    - [x] Cópia quebrada (3.21.0): soma diferente e cópia ausente (inclusive PDF impresso de novo e EPUB convertido, pela identificação visível, que passou a levar o modo do arquivo) viram a entrada "Cópia do JSON quebrada", com aviso na hora pedindo o JSON ou outro Caderno íntegro. Com os dados, o Caderno ganha `copiaQuebradaEm` e o aviso reforçado antes do download e na área de metadados do PDF e do EPUB, nos três downloads seguintes ou até abrir um Caderno completo íntegro (`avisosCopiaQuebrada`). Caderno leve sozinho sem registro. Conferido com arquivos convertidos no Calibre 8 (EPUB para EPUB e EPUB para PDF). Testes em `tests/caderno-copia-quebrada.test.js`, `tests/caderno-copia.test.js` e `tests/caderno-revisar.test.js`.
    - [x] Refazer o JSON a partir das lições (3.22.0): botão no Caderno com a cópia quebrada e no leve sozinho; confirmação com o resumo e a lista exata das perdas; JSON refeito como nova versão com `recuperadoEm` (e `copiaQuebradaEm` só na cópia quebrada). Leitores sem OCR em `js/epub/caderno-recuperar.js` e `js/pdf/caderno-recuperar.js`, montagem em `js/study/caderno-recuperar.js`. Fidelidade medida: 98% dos campos visíveis no EPUB (8 idiomas) e no PDF (interface latina), também depois de "imprimir como PDF" (simulado) e de EPUB → EPUB no Calibre 8; PDF com a interface em japonês, chinês ou russo, PDF sem texto e conversões PDF ↔ EPUB recusados; lições de material em japonês, coreano, chinês ou russo perdidas no PDF e listadas. README com o quadro das perdas. Testes em `tests/caderno-recuperar.test.js` (com arquivos do Calibre em `tests/fixtures/recuperar/`, para o Prompt 23 (feito) rodar de novo) e `tests/caderno-recuperar-tela.test.js`.
    - [ ] Conferir a cópia quebrada e a recuperação num celular de verdade e com arquivos dos aparelhos reais (Prompts 23 (feito) e 30), e os textos novos com falantes nativos.
    - [ ] Revisão do PR B da recuperação (3.49.6), fora da regra de parada: o PDF "imprimido como PDF" com o cabeçalho do navegador no topo da página continua sem ser lido, como antes, mas agora a recusa diz `interfaceSemTexto` em vez de `semLicoes`. Os dois avisos estão errados para esse caso. (O achado antigo da legenda "REVISAR: …" e da descrição da tradução foi corrigido no PR C, 3.49.7.)
    - [ ] Visto na parte 2b do Prompt 3 (3.50.0), já existente nas notas do Caderno: no PDF, um parágrafo muito longo em escrita fora do alfabeto latino vira uma imagem só e pode passar da altura da página. Dividir a imagem por linhas.
- [ ] **P11 — Fonética no modo Palavras (Prompts 14 a 16, Decisão 12).** IPA na tela, no PDF, no EPUB e no Caderno, com uma opção que liga e desliga no app todo. Dicionários abertos numa pasta do repositório, consultados no navegador; nenhuma palavra sai do aparelho. Em japonês (Decisão 18), a leitura também pode sair em hiragana ou katakana, do JMdict, ao lado da palavra (campo `leituraKana`). A opção fica na memória do app e nas preferências de estudo do arquivo gerado, sem nada gravado no navegador; o app começa com ela desligada, e abrir um arquivo aplica a escolha guardada nele (Decisão 20).
- [ ] **P13 — Escrita da interface em japonês (Prompt 17, Decisão 18).** Com 日本語 na interface, escolher 漢字かな (padrão), ひらがな ou カタカナ; os rótulos do PDF e do EPUB seguem a escolha. Continuam os 8 idiomas de interface: a escrita é uma variante do japonês.
- [x] **P12 — Escolher o trecho de arquivos externos (Prompt 5 (feito), que substitui os antigos 32 e 33; Decisão 14).** TXT, MD, SRT e VTT no Prompt 32 (encerrado); EPUB e PDF, com os visualizadores, no Prompt 33 (encerrado). Ao abrir EPUB, PDF, TXT, MD, SRT ou VTT de fora, a pessoa vê o arquivo e escolhe capítulos, páginas, seções, falas ou um trecho.

## Fase Q — Identidade e padronização

**Decisão (03/12/2026):** o dono do projeto aprovou o rebrand para LLBY — Learning Language By Yourself, com os identificadores do código em inglês. A ordem era Q3, depois Q1 e Q2 juntos, perto do fim da rodada (Decisão 25); a Decisão 34 antecipou o Q2 para o Prompt 16 (feito) e manteve o Q1 perto do fim: depois da validação manual e antes da documentação técnica, do guia de uso e da versão instalável. Até lá, o app mantém o nome "Aprendendo Palavras" e os nomes novos continuam em português. _(Nome substituído por SkillHNotes na Decisão 47, de 07/12/2026.)_

- [ ] **Q3 — Revisão de arquitetura e qualidade do código.** Base de qualidade no Prompt 15 (feito) (módulos testáveis das telas, testes e cobertura) e revisão final no Prompt 29. Antes do rebrand: mapear o projeto (`/cartographer:map`), avaliar a divisão em módulos e a qualidade do código segundo padrões atuais, e reorganizar sem mudar o comportamento. A auditoria completa (`/cartographer:audit`) só com aprovação, porque consome muitos recursos.
  - [x] Prompt 15 (feito) (1/2), 3.25.0: `js/services/i18n.js` dividido em núcleo e um catálogo por idioma em `js/i18n/`, com as tabelas por posição trocadas por chaves; diálogos unificados em `abrirDialogo` (`js/ui/dialog.js`), com teste que recusa outro `<dialog>`; aviso dos arquivos avulsos da versão 3 na tela Revisar. Coberto pelos testes de i18n, `tests/dialog.test.js` e `tests/caderno-arquivos-tela.test.js`. Falta a revisão final (Prompt 29).
  - [x] Prompt 15 (feito) (2/2), 3.25.1: o card "Cadernos abertos" saiu da `ReviewScreen.js` (de 1194 para 659 linhas) para `js/ui/cadernosAbertos.js`, com as contas em `js/study/cadernos-abertos.js` e `js/study/materiais-abertos.js`; o resultado do estudo das telas Estudo e Texto foi para `js/study/resultado-estudo.js`. Testes em `vmThreads`, com as telas desmontadas depois de cada teste: a suíte caiu de ~52 s para ~16 s, e a cobertura de ~71 s para ~28 s. Ramificações de 95,73% para 98,23% (instruções 99,28%, funções 98,42%, linhas 99,49%), com 1318 testes em 71 arquivos. A CI passou a exigir 98% em instruções e linhas e 97% em funções e ramificações, e 100% em `js/study/` e `js/pdf/format.js`. O `npm run check` roda a cobertura, e o pre-commit roda só os testes ligados aos arquivos alterados (`vitest related --run`). Fica para o Prompt 29: `StudyScreen.js` (1675 linhas) e `TextScreen.js` (1431) ainda misturam a montagem da tela com a lógica de leitura, seleção e exportação; o áudio, os exportadores e importadores de PDF e EPUB e `js/ui/` seguem abaixo de 100% em ramificações; a validação manual no navegador (exportar e reabrir PDF, EPUB, progresso e Caderno) continua pendente.
- [ ] **Q1 — Rebrand para SkillHNotes.** Trocar o nome do app na interface, no manifesto, no README e na documentação. O `APP.id` muda o marcador do pacote; arquivos com o marcador antigo não são lidos (sem compatibilidade com formatos antigos). Prompt 32, junto com o formato final do Caderno (v2); a remoção da leitura dos formatos antigos (Prompt 33) sai na mesma versão 4.0.0, pela branch `release/4.0.0` (Decisão 34). Os três READMEs (inglês, português e espanhol) e o histórico do projeto ficam no Prompt 36.
- [x] **Q4 — CI: segurança e cobertura de cada PR (Prompt 17 (feito), Decisão 30).** Codecov também nos PRs, com meta para as linhas novas; CodeQL; revisão de dependências; teste das versões de todas as bibliotecas da CDN; `concurrency` e `timeout-minutes` no workflow. Os alertas de segurança do Dependabot e as verificações exigidas no ruleset são ligados pelo dono do projeto.
  - [x] Codecov em cada PR, com `codecov.yml` (patch 100%, project sem cair mais que 0,5 ponto) e comentário no PR.
  - [x] CodeQL em workflow próprio (`codeql.yml`, configuração "Advanced"): JavaScript e workflows, em PR, no push para a `main` e toda semana.
  - [x] Revisão de dependências nos PRs, falhando em vulnerabilidade alta ou crítica.
  - [x] Teste das versões de todas as bibliotecas da CDN (par nas devDependencies ou motivo registrado; pdf.js como exceção até o Prompt 23 (feito)) e SRI no jsPDF e no pdf.js.
  - [x] `concurrency`, `timeout-minutes` e actionlint.
  - [x] Dono do projeto (10/12/2026): Dependency graph, alertas e correções de segurança do Dependabot ligados; o ruleset "Proteger a main" passa a exigir também `CodeQL (javascript-typescript)`, `CodeQL (actions)`, `Revisão de dependências` e `Lint dos workflows`. O `codecov/patch` entra depois de uns 3 PRs.
- [x] **Q5 — CI: testes em navegador real e validação dos arquivos (Prompt 18 (feito), Decisão 30).** Testes de ponta a ponta (Playwright, dependência nova com justificativa) em Chromium, Firefox e WebKit, no computador e no celular, com verificação de acessibilidade (axe) e do service worker; EPUBCheck na CI para os EPUBs gerados por script. Não substituem a validação em aparelhos reais (Prompt 30).
  - [x] Playwright 1.65.2 e `@axe-core/playwright` 4.14.1 (devDependencies, versão exata): o único com WebKit de graça no Linux. Pasta `e2e/`, fora da cobertura do Vitest, com `npm run test:e2e` e um servidor estático próprio (`e2e/servidor.js`), sem o cliente do Vite.
  - [x] Chromium, Firefox e WebKit, no computador e no celular (390 px). Fluxos: abrir sem erro no console nem violação da CSP, estudar palavras e frases de um texto, exportar e reabrir PDF e EPUB (com o pacote conferido), salvar e abrir o progresso em JSON, criar um Caderno, editar uma lição e baixar a versão nova, idioma da interface, tema escuro, botões de áudio e aviso de falta de voz.
  - [x] Service worker (só no Chromium): instala, guarda `ARQUIVOS_APP`, troca de versão. Sem rede com o app instalado (Decisão 54): abre, estuda, gera PDF, EPUB e JSON e reabre o PDF; a voz do MP3 (Kokoro) falha com mensagem. As vozes online e a tradução do navegador não têm teste automático.
  - [x] axe em cada tela visitada: violação séria ou crítica reprova; as que dependem de mudar o app ficam no G2, com anotação no relatório.
  - [x] Defeito do Firefox do Playwright 1.65.2: depois de abrir um arquivo na tela Revisar, ler `ariaLabelledByElements` derruba a página (o axe usa essa API para `aria-labelledby`; o app não). No Firefox, os testes escondem as propriedades `aria*Elements` e o axe lê os atributos. Rever ao atualizar o Playwright e conferir num Firefox comum com leitor de tela (Prompt 30).
  - [x] EPUBCheck 5.4.0 (versão e SHA-256 fixos, `scripts/epubcheck.js`) em 14 EPUBs gerados por `scripts/gerar-epubs-exemplo.js`: material avulso nos três modos com a interface em português, japonês e russo, Caderno leve e completo e Caderno com 60 lições. Sem erros nem avisos. O PDF é conferido abrindo com o pdf.js no teste de ponta a ponta; o `qpdf --check` ficou de fora (mais um download, pouco ganho).
  - [x] Jobs "Ponta a ponta" (um por navegador, cache do navegador e relatório como artefato quando falham) e "EPUBCheck" passando na CI (PR #69 e `main`). Tempo da CI: de ~1 min para ~1 min 40 s (os jobs rodam em paralelo; o mais lento é o do Chromium, ~1 min 40 s).
  - [ ] Dono do projeto: exigir no ruleset "Proteger a main" os jobs `Ponta a ponta (chromium)`, `Ponta a ponta (firefox)`, `Ponta a ponta (webkit)` e `EPUBCheck`.
- [ ] **Q6 — Clique sem efeito em "Acrescentar etiqueta" no Firefox da CI (28/12/2026).** O teste `tipos: Caderno de Música…` (`e2e/notebook.spec.js`) falhou uma vez e na nova tentativa, na mesma máquina, e passou na execução seguinte. O Playwright registrou o clique no centro do botão, que estava rente à borda de baixo da área com rolagem do diálogo; a tela ficou com "rock" no campo, o foco no campo e nenhuma etiqueta. Não foi reproduzido no Windows: 0 em 29 repetições do teste e 0 em 10 com o botão na mesma posição. Causa desconhecida. Se voltar: guardar o relatório do job, conferir no trace se o `click` chegou à página e reproduzir no Linux, antes de mudar o app ou o teste.
- [ ] **Q7 — Falhas do ponta a ponta local na rodada OT (28/12/2026).** Cada uma vira correção própria, sem aumentar prazos nem tentativas. Detalhes nos relatórios da [OT-03](prompts/planejamento/saidas/ot-03-playwright.md#diagnóstico-e-pendências) e da [OT-07](prompts/planejamento/saidas/ot-07-encerramento.md#falha-do-firefox-na-validação).
  - [x] **Aviso de voz empurra "Iniciar estudo" (3.50.2).** Na configuração do estudo, dois avisos cresciam acima do botão quando a busca por vozes terminava: o do alto da tela e o do seletor de voz. O botão descia até 156 px no computador e 245 px no celular. O do alto passou para baixo do botão, e o do seletor ficou curto. Coberto por `e2e/study.spec.js`.
  - [ ] **O mesmo aviso na sessão de estudo e na tela de texto.** Medir se ele move os botões quando as vozes chegam tarde.
  - [ ] **`startStudy` perde a corrida para a sessão (teste, causa identificada).** O auxiliar de `e2e/support.js` pausa depois de conferir o primeiro cartão, e a sessão avança a cada 2 s. No WebKit, um clique em pausar levou 3 s, e "estuda as frases de um texto" pulou uma frase (1 falha em 10 repetições). Começar a sessão com uma pausa maior entre os cartões.
  - [ ] **Seis falhas do WebKit de computador (causa não comprovada).** Com 3 workers, `content.spec.js:419` (diferença mínima de altura no aviso vazio). Com 5, `edit-notebook.spec.js:26` e `notebook.spec.js:23` e `:360` (mais de 60 s), `manage.spec.js:24` (`Invalid page request.` no PDF) e `study.spec.js:49` (número de vozes inesperado). Passaram isoladas e não se repetiram na OT-07. Se voltarem, guardar o trace e reproduzir antes de mudar o app ou o teste.
- [x] **Q2 — Identificadores em inglês (Prompt 16 (feito), Decisão 34).** Sem mudar os formatos (campos e marcadores mudam no Q1). Atualizar a convenção do `CONTRIBUTING.md` e do `CLAUDE.md` e traduzir funções, variáveis e arquivos, sem camada de compatibilidade com os nomes antigos.

## Fase R — Documentação, guia de uso e demonstração

- [ ] **R1 — Guia de uso em PDF e em EPUB nos 8 idiomas de `IDIOMAS_INTERFACE` (Prompts 37 e 38, Decisão 27).** Substitui os manuais: um guia para quem estuda, sem termos técnicos. Arquivos em `docs/guide/` e botão "Guia de uso" no topo do app, no idioma da interface, com as opções PDF e EPUB. Não prometer funcionamento offline. Depende da Fase P e da localização da Fase E3.
- [ ] **R3 — Documentação técnica e READMEs (Prompts 34 a 36, Decisão 26).** Documentação para quem quer entender o projeto ou contribuir, em `docs/en/` (fonte), `docs/pt-BR/` e `docs/es/`, com os mesmos arquivos, um índice em cada pasta e `docs/README.md` para escolher o idioma. Os formatos e a arquitetura passam para essas pastas. Um teste confere os mesmos arquivos e os links. Três READMEs na raiz, com o link para o índice de cada idioma.
- [ ] **R2 — Dois vídeos demonstrativos, com o título "Learn languages your way" na imagem.**
  - **Vídeo 1 (desktop):** parecido com a demo atual. Roteiro em `demo/storyboard-desktop.toml`, gravado com Reshoot (Linux ou WSL). Arquivo em `docs/demo/demo-desktop.mp4`.
  - **Vídeo 2 (celular):** mostra o uso no celular. Roteiro em `demo/storyboard-mobile.toml`. Se o Reshoot não suportar captura de celular, gravar no aparelho real ou emulador e registrar a ferramenta usada. Arquivo em `docs/demo/demo-mobile.mp4`.
  - **Ambos** mostram o **EPUB**: exportar um material em EPUB e reabri-lo para revisar.
  - **Ambos** terminam com o **Caderno de Estudos**, em PDF e em EPUB: criar, incrementar e consultar/revisar.
  - Legendas `.srt` para cada vídeo e um GIF leve para o README.
  - Só depois do redesign (fase G), das fases P1 a P17, do rebrand e da validação manual (Prompt 30), para não gravar uma interface que vai mudar (Prompt 39).
  - **Decisão 7:** legendas em inglês, português e espanhol, uma para cada README. **Decisão pendente:** narração (sem narração ou em qual idioma), decidida no Prompt 39. O título na imagem fica em inglês ("Learn languages your way"); "Aprenda idiomas do seu jeito" e a versão em espanhol entram nas legendas (Decisão 21).

## Fase T — Versão instalável

**Decisão 28 (05/12/2026), alterada pela Decisão 34:** o site continua sendo o app principal, e a única versão instalável é o próprio site instalado pelo navegador, sem custo e sem promessa de uso offline.

- [ ] **T1 — App pelo navegador (Prompt 40).** Manifesto completo, abrir os arquivos do app com dois cliques (`file_handlers`), botão "Instalar o app" onde o navegador oferece e aviso "Versão X lançada. Clique para atualizar." quando o service worker de uma versão nova estiver pronto, com confirmação se houver alterações não baixadas. O `skipWaiting()` sai do evento install: a versão nova espera e só assume quando a pessoa clica (mensagem `SKIP_WAITING`), com recarga no `controllerchange`.
- **T2 — Instalador Electron para Windows e Linux:** removida pela Decisão 34. O SkillHNotes fica só no navegador; no computador, vale o site instalado (T1). A porta `js/platform/` e o `scripts/package/` passam para a rodada de extensões (Prompt 43).
- **T3 — Atualização automática e lançamento por tag:** removida pela Decisão 34. O lançamento por tag nasce com a extensão (Prompt 45).

## Fase S — Bibliotecas de PDF e compatibilidade com navegadores

**Princípio:** o app deve funcionar no maior número possível de navegadores (Chrome, Edge, Firefox e Safari, no computador e no celular). Nenhuma biblioteca é atualizada se o novo piso de navegadores excluir aparelhos que o app atende hoje, a menos que exista uma alternativa para esses aparelhos.

- [x] **S0 — Ajustes feitos sem perder navegadores.** jsPDF do site alinhado à versão dos testes (3.0.1 → 4.2.1; a 4.2.1 só usa recursos que o app já exige), com teste que confere as duas versões. Leitura de PDF com `isEvalSupported: false`, a proteção indicada para a CVE-2024-4367 da 2.16; o risco já era baixo, porque o app não desenha páginas e a CSP bloqueia `eval`. Remoção de uma expressão regular com *lookbehind* do exportador EPUB (exigia Safari 16.4+), com teste que impede o uso de *lookbehind* em `js/`.
- [ ] **S1 — Atualizar o pdf.js (2.16, de 2022).** A versão atual (6.x) exige, mesmo no *build legacy*, Chrome 125+, Edge Chromium, Firefox ESR e Safari 18+ (FAQ do pdf.js, consultada em 03/12/2026), o que deixaria de fora iPhones presos no iOS 16 e navegadores desatualizados. Só avançar com uma destas saídas aprovada:
  - [x] **a.** Encontrar a versão mais nova cujo *build legacy* mantenha o piso definido em S2 (precisa ser 4.2.67 ou superior, que corrige a CVE) e conferir o piso no próprio arquivo e na documentação daquela versão. **Escolhida no Prompt 23 (feito) (versão 3.31.1): pdf.js 4.10.38.** Os alvos do *build legacy* (`ENV_TARGETS` no `gulpfile.mjs` de cada tag) são: 4.0 e 4.1, Safari 15.4, sem a correção da CVE; 4.2.67 a 4.6, Chrome 98 e Safari 16.4 (a correção entrou junto com a subida para o 16.4); 4.7 a 4.10, Chrome 103 e Safari 16.4; 5.0 a 5.4, Chrome 110, o que deixaria de fora o Chrome 109 do Windows 7 e 8.1; 5.5 a 5.7, Chrome 118; 6.x, Chrome 125 e Safari 18. Nenhuma versão com a correção atende o Safari 15.4. O arquivo confirma o alvo (tem bloco `static {}`, do Safari 16.4), e os arquivos do jsDelivr são idênticos aos do pacote npm. O iOS 15.4 a 16.3 deixa de abrir PDFs; nesses aparelhos, o Caderno em JSON e o EPUB continuam abrindo (README, "Navegadores atendidos").
  - [ ] **b.** Ou carregar a versão atual só nos navegadores que a suportam, mantendo a 2.16 (com `isEvalSupported: false`) como alternativa nos demais. São dois caminhos de leitura, e os dois precisam de testes. (Não escolhida no Prompt 23 (feito).)
  - [x] **c.** Mudanças técnicas em qualquer saída: carregar o pdf.js como módulo (`pdf.mjs` com `import()`), em vez de `<script>`; worker em módulo; revisar a CSP (`script-src` e `worker-src`); atualizar `ARQUIVOS_CDN` do `sw.js`; e usar nos testes a mesma versão do site. Feito com `<script type="module">` em vez de `import()`, porque só ele aceita `integrity` (SRI); o worker em módulo é baixado por `fetch` com `integrity` e aberto por uma URL `blob:`. A CSP não precisou mudar (`worker-src blob:` e o jsDelivr já estavam), e um teste confere que `script-src` não tem `blob:` nem `unsafe-eval`. O `sw.js` guarda os arquivos novos, e o `pdfjs-dist` das devDependencies é o mesmo 4.10.38.
  - [x] **d.** Refazer a correção de PDFs com espaçamento entre letras ("O h o m e m"): as versões 4+ ignoram `disableCombineTextItems`. O caminho testado é ler as letras pelas instruções de desenho da página (`getOperatorList`), que no pdf.js 6.5 recuperou o texto correto do PDF de teste (82 páginas em cerca de 2 s). Manter a garantia atual: só os espaços mudam, nunca as letras, e só nas linhas espaçadas. Feito em `js/pdf/importer.js`, com testes de unidade e um PDF real com `Tc` gerado pelo jsPDF (`tests/pdf-roundtrip.test.js`).
  - [ ] **e.** Aceite: `npm run check`; os arquivos reais de teste (EPUB convertido pelo Calibre e PDF com espaçamento entre letras) com o mesmo resultado de hoje; e verificação manual em Chrome, Edge, Firefox e Safari/iOS. Feito no Prompt 23 (feito): `npm run check`, os EPUBs do Calibre e os arquivos de `tests/fixtures/recovery/` com o mesmo resultado, os PDFs do app e do Caderno reabertos com o JSON idêntico e os testes de ponta a ponta nos três motores, com um teste que desenha uma página e a camada de texto. O PDF real com espaçamento entre letras (externo, não está no repositório) e a verificação manual ficam para o S3.
- [x] **S2 — Definir e proteger o piso de navegadores.** Medir o piso real de cada fluxo (o núcleo do app usa módulos ES nativos; a exportação MP3, carregada sob demanda, usa `??=` e `.at()`, que pedem Chrome 92+, Firefox 90+ e Safari 15.4+). Registrar o piso no README. Avaliar uma verificação automática (por exemplo, `browserslist` com `eslint-plugin-compat`, que é uma dependência nova e precisa de aprovação) para acusar recursos acima do piso, como o teste de *lookbehind* já faz. Feito no Prompt 23 (feito): o piso real é Chrome 98, Firefox 98 e Safari 15.4 (o núcleo usa `<dialog>`, `Object.hasOwn` e `crypto.randomUUID`, e o Caderno, `structuredClone`); abrir PDF pede Chrome 103, Firefox 115 e Safari 16.4. Registrado no README ("Navegadores atendidos"). O `browserslist` do `package.json` e o `eslint-plugin-compat` (aprovado) acusam as APIs acima do piso; um teste em `tests/project.test.js` recusa a sintaxe e os métodos estáticos que o plugin não vê.
- [ ] **S3 — Verificar a importação e a exportação de PDF e EPUB em navegadores reais.** Chrome, Edge, Firefox, Safari no macOS e no iOS, incluindo um aparelho com iOS antigo, se houver. Registrar navegador, versão e resultado; não marcar sem teste real. Os testes de ponta a ponta já rodam no Chromium, no Firefox e no WebKit com o pdf.js 4.10.38 (Prompt 23, feito); o teste em aparelhos é feito no Prompt 30. Lista de verificação manual, em cada navegador:
  - [ ] Chrome (computador e Android): exportar PDF e EPUB de palavras, frases e texto; reabrir os dois na tela Revisar; abrir um PDF de outra fonte, com texto comum e com espaçamento entre letras; criar um Caderno em PDF e em EPUB e reabrir; Caderno completo e Caderno leve sem o JSON ("Refazer o JSON a partir das lições").
  - [ ] Edge (computador): os mesmos passos do Chrome.
  - [ ] Firefox (computador, versão atual e ESR 115, se houver): os mesmos passos.
  - [ ] Safari no macOS (16.4 ou mais): os mesmos passos.
  - [ ] Safari no iOS 16.4 ou mais (iPhone ou iPad): os mesmos passos, com o download e o envio pelo app Arquivos.
  - [ ] iOS antigo (15.4 a 16.3), se houver aparelho: o app abre, exporta PDF e EPUB, reabre EPUB e Caderno em JSON; ao abrir um PDF, mostra o erro de carregamento, sem travar.
  - [ ] Em cada um, registrar o navegador, a versão, o aparelho e o resultado.

## 5. Fora de escopo

- Login, contas, banco de dados, sincronização e persistência de status ou de sequência (streak) no navegador. A sequência do Caderno (P9) existe só dentro do arquivo que a pessoa baixa, nunca no site.
- Geração de texto dentro do app, integração de IA, chaves de API ou backend.
- Reconhecimento/nota automática de pronúncia: suporte irregular e possível envio de voz a terceiros.
- Gravação de voz como requisito do shadowing; primeiro validar o fluxo simples de ouvir/repetir.
- Substituir MP3 por `MediaRecorder`/WebCodecs sem suporte comprovado e consistente nos navegadores alvo.
- OCR de PDFs digitalizados e modelos de IA adicionais pesados.
- Promessa de funcionamento offline da aplicação ou do TTS (princípio 6).
- Extensões de navegador nesta rodada. Ficam para a próxima, no `PLANO-EXTENSOES.md`, que começa no Prompt 42, depois do Prompt 41.
- Glossário, estatísticas novas, gravação da própria voz, revisão adaptativa (FSRS) e contrato dos formatos. Ficam para a rodada de aprendizagem, no `PLANO-APRENDIZAGEM.md`: o núcleo (Prompts 50 a 55, 66 e 70) antes das extensões, e o resto depois (Decisões 33 e 100c). Persistência no navegador (IndexedDB) continua fora em qualquer rodada.
- App para celular. O SkillHNotes é para estudar no navegador; no celular, vale o site instalado pelo navegador (Prompt 40).

## 6. Ordem de execução

- [x] **Concluído — entregas já existentes; não repetir:** shadowing no leitor de Textos, MP3 aleatório com numeração estável, tags ID3, progresso no PDF (C1–C5), importação e recursos complementares (D1–D5), cancelamento/presets/estimativa (B3–B5).
- [x] **Concluído — testes funcionais manuais gerais reportados:** Google Chrome e Microsoft Edge no computador; Google Chrome no Android. Manter esse resultado separado dos itens seguintes.
- [x] **1. Corrigir riscos técnicos confirmados:** `cross-spawn` foi atualizado no lockfile, o cache de PCM não retém entradas acima do teto e falha de carga WebGPU é informada com tentativa WASM explícita, iniciada pelo usuário. Testes focados cobrem cache, exportação e diálogo MP3; `npm audit` reportou zero vulnerabilidades após a atualização. A limpeza de `raw()` foi feita depois, na versão 3.12.1.
- [x] **2. Concluir E1 — modelar os idiomas:** idioma da interface, idioma de origem e idioma de destino estão separados antes da PoC e dos seletores; E2 e os controles de origem/destino já estão implementados.
- [ ] **3. Executar e aprovar a PoC TTS (Prompt 26; integração ou encerramento no Prompt 27):** completar J4/J6 e M1/M3/M4 pelos critérios objetivos abaixo, comparando Supertonic Web direto e Supertonic via sherpa-onnx WASM como rotas separadas, e Piper onde fizer sentido. Não integrar nem alterar a arquitetura do app antes dos resultados e da aprovação.
- [ ] **4. Fechar lacunas de listening:** A2 e F1 estão concluídos e cobertos por teste; concluir A1b e validar controles/acessibilidade separadamente. Essas tarefas não dependem da escolha de motor alternativo.
- [x] **5. Completar os idiomas independentes do TTS:** E1–E6 estão implementados, com E3 e E6 cobertos por testes nos oito idiomas (versão 3.12.1). A seleção de motores/vozes continua condicionada à PoC.
- [x] **6. Completar revisão e continuidade no PDF:** F2–F5 e I1–I4 estão implementados e cobertos por testes de tela/pacote/PDF; manter a escolha da pessoa sobre incluir tudo ou somente itens marcados.
- [ ] **7. Melhorar UX/UI:** revisão inicial do cabeçalho, controles e leitura bilíngue feita; validação exploratória não encontrou overflow em 320 px na tela inicial chinesa nem em 390 px no leitor. G1–G3 continuam pendentes de revisão completa, incluindo acessibilidade, capturas e validação em aparelhos reais.
- [ ] **8. Medir a exportação MP3 existente:** executar B1/B2 em dispositivos reais como benchmark separado da PoC de idiomas e dos testes funcionais gerais; pode ocorrer em paralelo com tarefas independentes quando a versão a medir estiver definida.
- [ ] **9. Avaliar extensões opcionais:** H1–H7 e I1–I4 foram implementados; concluir validação de acessibilidade do H7 sem duplicar recursos existentes.
- [ ] **10. Validar a entrega:** `npm run check` passou em 03/12/2026 (ESLint, Prettier e 418 testes em 41 arquivos) e a CI da `main` voltou a passar com a meta de 95% de cobertura. Ainda faltam validações adicionais em navegadores/aparelhos reais, benchmarks e testes específicos de geração TTS; não converter testes não executados em `[x]`.
- [ ] **Última etapa — revisão final de toda a documentação README.** Só depois de concluir implementações e validações, inventariar todos os `README` do projeto e atualizar instruções, funcionalidades, idiomas/motores suportados, requisitos online, limitações, exemplos e comandos. Conferir links e remover informações obsoletas; marcar somente ao final.

### Pendências em 03/12/2026 (versão 3.12.0)

Resumo do que falta depois dos PRs #16 e #17. Os itens com número repetem as etapas acima para facilitar a leitura; os demais surgiram nesta rodada.

**Produto e validação (etapas acima):**

- [ ] **Etapa 3 — PoC TTS (Prompts 26 e 27):** comparar Supertonic Web, Supertonic via sherpa-onnx WASM e Piper (J4/J6, M1/M3/M4) e confirmar modelos e licenças (seção 10) antes de integrar qualquer motor.
- [ ] **Etapa 4 — listening:** concluir A1b (Safari/iOS) e validar controles e acessibilidade.
- [x] **Etapa 5 — idiomas:** E3 e E6 concluídos na versão 3.12.1; falta, como melhoria, revisão das traduções por falantes nativos.
- [ ] **Etapa 7 — UX/UI:** revisão completa de G1–G3 com leitor de tela e aparelhos reais. Inclui o novo bloco "Apoie o projeto", até agora conferido só por capturas no Chrome headless.
- [ ] **Etapa 8 — desempenho do MP3:** medir B1/B2 em dispositivos reais.
- [ ] **Etapa 9 — exercícios extras:** validar a acessibilidade do H7.
- [ ] **Etapa 10 — validação final:** navegadores e aparelhos reais, benchmarks e testes de geração TTS. Lista de verificação em `docs/VALIDACAO-MANUAL.md`, criada no Prompt 30.
- [ ] **Última etapa — README:** revisão final de toda a documentação, depois das etapas anteriores e da versão instalável (Prompt 41, que também gera de uma vez os arquivos do guia de uso). Inclui decidir o destino de `docs/ROADMAP.md`, que descreve o app de antes do Caderno.

**Manutenção do projeto (novos nesta rodada):**

- [ ] **Manter a cobertura acima dos limites** (o Prompt 15 (feito) subiu o limite, pôs 100% em `js/study/` e `js/pdf/format.js` e passou a rodar a cobertura no `npm run check`; o Prompt 17 (feito) mede a cobertura das linhas novas de cada PR): a CI exige 98% em instruções e linhas e 97% em funções e ramificações. Em 10/12/2026 (versão 3.25.1, 1318 testes em 71 arquivos): instruções 99,28%, ramificações 98,23%, funções 98,42% e linhas 99,49%. Em 05/12/2026 (versão 3.24.0, com o limite de 95%), as ramificações estavam em 95,65%. Toda mudança de código deve vir com testes.
- [ ] **Regravar a demo quando a interface mudar:** `reshoot run demo/reshoot.toml` em Linux ou WSL e `reshoot accept demo/latest --export docs/demo`. Se um botão ou campo mostrado na demo mudar, ajustar `demo/storyboard.toml`. O `reshoot.exe` é bloqueado pela política de controle de aplicativos do Windows.
- [x] **Apagar branches já mescladas:** feito em 03/12/2026. Todas as branches antigas (as nove listadas antes, as desta rodada e as duas do Dependabot) foram conferidas, uma a uma, como inteiras na `main` e apagadas no computador e no GitHub. Restou só a `main`.
- [x] **Remover `raw()`:** removido na versão 3.12.1.
- [x] **Subir a versão a cada PR (Decisão 15, 04/12/2026):** o GitHub Pages publica a raiz da `main` direto, sem etapa de deploy, e o `sw.js` guarda os arquivos pelo número da versão. Por isso todo PR sobe a versão em `package.json`, `js/config.js` e `sw.js`: funcionalidade sobe o segundo número, correção ou documentação o terceiro, mudança incompatível o primeiro (rebrand = 4.0.0). O CHANGELOG ganha a entrada da versão no mesmo PR.

**Rodada do EPUB e das bibliotecas de PDF (versão 3.13.0, 03/12/2026):**

- [x] **Publicar as mudanças de `fix/bibliotecas-pdf`:** publicadas na versão 3.13.1, para que os aparelhos com o app instalado recebam o jsPDF 4.2.1 e a proteção do pdf.js.
- [x] **Tirar do README a promessa de uso offline:** feito na versão 3.13.1. O selo, o item "Funciona como PWA", a seção de privacidade e o link de `docs/ARQUITETURA.md` descrevem o cache como otimização, sem promessa. Os arquivos baixados continuam utilizáveis sem internet.
- [x] **Merge na ordem certa:** os PRs empilhados #23, #24 e #25 foram mesclados com segundos de diferença, e o #24 e o #25 entraram nas branches de base, e não na `main`. O PR #26 levou o conteúdo que faltava para a `main`; nada se perdeu.

**Fluxo do repositório (03/12/2026):**

- [x] **Apagar a branch depois do merge:** ligado no GitHub (`delete_branch_on_merge`). Além de evitar branches acumuladas, faz o GitHub trocar o destino de um PR empilhado para a `main` quando a branch de base é apagada. Mesmo assim, mesclar PRs empilhados um de cada vez, esperando a troca de destino.
- [x] **Fim de linha:** o repositório já guardava tudo em LF (`.gitattributes` e `.editorconfig`), mas o Prettier aceitava CRLF (`"endOfLine": "auto"`), e arquivos editados no Windows ficavam com CRLF no disco, o que gerava avisos a cada commit. O Prettier passa a exigir LF, e os arquivos do disco foram regravados em LF.
- [x] **Proteger a `main`:** regra "Proteger a main" no GitHub (rulesets). A `main` só recebe mudanças por PR, com a verificação aprovada no Node 22 e no Node 24, e não pode ser apagada nem reescrita (force push). O dono do projeto pode ignorar a regra ao mesclar um PR em emergência, mas não pode fazer push direto.
- [x] **Verificação em todo PR:** `.github/workflows/ci.yml` roda em qualquer pull request, inclusive nos empilhados, que antes eram mesclados sem verificação.
- [x] **Limpeza automática no computador:** `fetch.prune` ligado no git local deste repositório, para que branches apagadas no GitHub sumam também do computador. Vale só para esta cópia; em outro computador, rode `git config fetch.prune true`.
- [x] **Fluxo documentado:** o `CONTRIBUTING.md` explica a proteção da `main`, a verificação em todo PR, a exclusão automática da branch e como mesclar PRs empilhados.

**Formatos antigos (decisão de 03/12/2026):**

- [ ] **Remover a leitura de formatos antigos.** Decisão: o app não mantém compatibilidade com arquivos gerados por versões anteriores (opção B). Depois que o formato final estiver definido (Fases P e Q), o app passa a aceitar só esse formato: os PDFs, EPUBs e JSONs gerados antes deixam de abrir e recebem uma mensagem clara. Sai a leitura de PDFs v1 e v2 (`js/pdf/legacy.js`), do campo `glossario`, e do JSON de materiais legados, com os testes e a documentação marcados como temporários. Avaliar também se a limpeza das chaves antigas (`CHAVES_ANTIGAS` em `js/services/storage.js`) ainda é necessária. **Decisão 6 (04/12/2026):** a abertura de TXT, MD, SRT, VTT e PDF/EPUB de outras fontes como texto continua; arquivo antigo do app recebe aviso de versão anterior em vez de cair calado no texto livre. Executado no Prompt 33, logo depois do rebrand, na mesma versão 4.0.0 (Decisão 34).

**Dependências reais, não uma sequência obrigatória:** E1 precede os seletores e a PoC; E2/E3 são independentes dos motores TTS; E5 depende da disponibilidade do par na API de tradução do navegador; apenas catálogo/seleção de motores e vozes dependem da PoC e da revisão de licenças. A revisão final dos README depende da entrega concluída. As correções de risco, benchmarks B1/B2, listening, PDF e UX não devem ser serializados entre si sem uma dependência técnica identificada.

**Evidência dos estados concluídos B3–B5, C1–C5 e D1–D5:** a revisão do código encontrou cancelamento dos Workers e exportação apenas após conclusão em `js/audio/export/` (`tests/audio-export.test.js`, `tests/mp3-dialog-flow.test.js`); presets, estimativas e prévia em `js/ui/mp3Dialog.js` (teste `tests/mp3-dialog-flow.test.js`); progresso/significado/nota no formato e PDF em `js/pdf/format.js`, `js/pdf/exporter.js` e `js/screens/StudyScreen.js` (`tests/format.test.js`, `tests/pdf-roundtrip.test.js`); filtros, fila temporária e combinação de listas em `js/screens/ReviewScreen.js` (`tests/review-screen.test.js`); importação de legendas em `js/pdf/importer.js`/`js/text/extract.js` (`tests/subtitles.test.js`); cloze, links e destaque temporário em `js/screens/TextScreen.js` (`tests/text-router.test.js`, `tests/screens.test.js`); TSV em `js/services/tsv.js` (`tests/tsv.test.js`). Os testes foram inspecionados, não reexecutados nesta revisão.

### Validação desta execução

- Revisão dos prompts em 05/12/2026 (versão 3.24.1, só documentação): `npm run check` com 1213 testes em 67 arquivos; cobertura em instruções 98,73%, ramificações 95,65%, funções 98,13% e linhas 99,33%.
- Revisão do plano em 04/12/2026 (versão 3.14.0): `npm run check` com 785 testes em 54 arquivos; cobertura em instruções 98,74%, ramificações 95,21%, funções 97,87% e linhas 99,28%.
- `npm.cmd run check` — aprovado nesta execução: ESLint, Prettier e 361 testes passaram em 38 arquivos.
- Rodada de 03/12/2026 (PR #16): `npm run check` aprovado com 366 testes em 38 arquivos. O bloco de apoio foi conferido por capturas no Chrome headless (1280 px no tema claro e 390 px no tema escuro), não em aparelhos reais. A demo passou nas 6 checagens de resultado do reshoot; a detecção de rostos não existe fora do macOS e foi feita a olho.
- `npm run test:coverage` — em 03/12/2026 (PR #17): 418 testes em 41 arquivos; instruções 98,59%, ramificações 95,22%, funções 97,27% e linhas 99,08%, acima da meta de 95%. A CI da `main` passou após o merge, com envio ao Codecov.
- `npm.cmd audit` — após a atualização de `cross-spawn`, reportou zero vulnerabilidades.
- `npm.cmd ci` — executado antes desta rodada e sincronizou `node_modules` com o lockfile; os resultados locais ainda não substituem a CI.
- Testes manuais funcionais concluídos e reportados pelo usuário em Chrome/Edge no computador e Chrome no Android. Isso não substitui testes específicos de geração TTS.
- Verificação adicional no navegador integrado local: leitor de texto e marcação de revisão exercitados em viewport de 390 px, sem overflow horizontal. É apenas um smoke test de layout no browser de desenvolvimento, não substitui aparelhos reais nem conclui G1/G3.
- A1b permanece pendente para Safari iOS e verificações de acessibilidade ainda não confirmadas. B1/B2 continuam pendentes: benchmarks de desempenho em dispositivos reais. Testes TTS específicos por motor/idioma também permanecem separados.
- Mudanças desta etapa: H6, H7 e I2 foram implementados; E2 foi concluído e a localização E3/E6 segue parcial. Testes cobrem tradução alinhada e ida e volta no PDF, repetição de seleção e cancelamento, restauração de preferências, troca de idioma, rótulos acessíveis do leitor e estados dinâmicos. A revisão UX/UI permanece parcial, sem validação integral de acessibilidade ou aparelhos reais.

## 7. Critérios para cada entrega

- Testes focados para novo comportamento; executar `npm run check` quando viável.
- Testes devem validar comportamento e invariantes observáveis, não detalhes internos frágeis.
- Código novo deve ser enxuto; remover implementações sem uso comprovado e manter a leitura simples, sem abstrações ou dependências desnecessárias.
- Sem compatibilidade com formatos antigos: uma mudança de formato (PDF, EPUB ou JSON) vale só para os arquivos novos, sem leitura da versão anterior nem migração. Arquivo de outra versão é recusado com mensagem clara.
- PDF e EPUB têm o mesmo suporte: o que o app faz com um faz com o outro, e cada entrega testa os dois.
- Não registrar conteúdo, voz ou progresso em telemetria, storage do site ou servidor.
- Não aumentar dependências ou tamanho do app sem benefício medido; recursos opcionais continuam sob demanda.
- Se alterar assets/cache, manter versões de `package.json`, `js/config.js` e `sw.js` sincronizadas.
- Atualizar README e documentação do formato quando uma mudança alterar o comportamento ou os dados exportados.

## 8. TTS multilíngue e múltiplos motores — avaliação e plano

**Objetivo:** oferecer como meta inglês, espanhol, português, francês, japonês, chinês e russo na geração de MP3, mantendo Kokoro como motor principal e padrão. O site e a carga inicial dos modelos são online-first; a síntese pode ser local no navegador. Outros motores serão alternativas selecionáveis pelo usuário antes da geração, sem substituição silenciosa, backend obrigatório ou complexidade desnecessária.

### Evidências e distinção dos caminhos verificados em 01/12/2026

- O app carrega `kokoro-js@1.2.1` e o modelo `onnx-community/Kokoro-82M-v1.0-ONNX` dentro de um Web Worker. Hoje escolhe fp32/WebGPU quando existe adapter ou q8/WebAssembly quando não existe; se a inicialização/carga WebGPU falhar, informa o erro e permite ao usuário solicitar explicitamente uma nova tentativa em WASM. Só configura as vozes inglesas documentadas por esse modelo.
- O README upstream do Kokoro demonstra outros idiomas, mas essa documentação não prova suporte no wrapper JS usado pelo app. A inspeção e os testes abaixo são da versão exata `kokoro-js@1.2.1` e do modelo ONNX carregado pela aplicação.
- O modelo ONNX consultado está identificado como inglês e lista vozes americanas/britânicas. A referência informa aproximadamente 92,4 MB para q8 e 326 MB para fp32.
- A exportação atual já separa o motor (Worker que devolve PCM e taxa de amostragem) da preparação/codificação MP3 em Worker com lamejs. Reutilizar esse fluxo e o contrato existente antes de criar um `TTSManager` novo.
- O repositório original `rhasspy/piper` foi arquivado em 06/10/2025 e está sob MIT. A continuação `OHF-Voice/piper1-gpl` usa GPL-3.0-or-later e pede novos mantenedores. O motor Piper não é, por si só, uma integração pronta para navegador: depende de ONNX e eSpeak NG para fonemização.
- A lista oficial atual de vozes Piper inclui inglês, espanhol, português brasileiro, francês, russo e chinês, mas não japonês. Cada voz exige modelo `.onnx` e configuração `.onnx.json`; a licença e a proveniência precisam ser avaliadas por voz, incluindo a cadeia de treinamento. O motor é GPL-3.0-or-later.
- O ONNX Runtime Web permite inferência local com WASM e, em condições compatíveis, WebGPU. Isso torna uma integração possível em princípio, mas não prova que o motor Piper, seu pré-processamento, modelos e consumo sejam adequados em celulares.
- Coqui XTTS-v2 declara 17 idiomas, mas usa CPML e a implementação de referência é Python; tamanho, desempenho, licenciamento e viabilidade no navegador tornam essa opção menos alinhada ao PWA leve.
- Há **duas implementações de navegador distintas** do Supertonic 3. O exemplo `web/` do repositório Supertonic usa ONNX Runtime Web; o exemplo `wasm/tts/` de `k2-fsa/sherpa-onnx` usa o runtime sherpa-onnx compilado para WebAssembly. Não são intercambiáveis, e a existência de qualquer demo não comprova integração, desempenho ou qualidade no Aprendendo Palavras.
- **Supertonic Web direto:** a implementação arquivada inicializa quatro modelos ONNX, configuração, indexador Unicode e estilos de voz; tenta WebGPU e pode recorrer a WASM. Esse é um fallback de backend de execução no mesmo motor, não uma troca de motor; o app deve mostrar claramente o backend e qualquer tentativa alternativa. O código de demonstração executa a inferência no contexto principal da página, não em Worker, e exporta WAV, não MP3. No snapshot fixado `aafc6e32416a594460b32413efc49d7fe4ce6d46`, os modelos/configuração/indexador somam 398.361.202 bytes (aprox. 379,9 MiB) e os dez arquivos de estilo de voz somam 2.915.542 bytes (aprox. 2,78 MiB); isso não inclui ONNX Runtime, código da aplicação ou overhead de rede/memória. O exemplo usa `onnxruntime-web ^1.17.0` e `fft.js ^4.0.3` (faixas semver, não versões exatas), e o repositório está arquivado, sem manutenção/suporte. Seu servidor Vite de desenvolvimento fornece assets de uma pasta externa; para Pages será necessário garantir que o build publique os assets nos caminhos corretos e verificar CORS/CSP.
- **Supertonic via sherpa-onnx WASM:** a demo separada seleciona Supertonic com `modelType 7`, apresenta os 31 idiomas e dez IDs de speaker, e executa inferência CPU de thread único por Worker. A documentação do modelo indica saída a 24 kHz; a demo também exporta WAV, não MP3. O pacote int8 documentado tem 128.774.318 bytes (aprox. 122,8 MiB compactado), sem incluir o runtime WebAssembly/JS/data da demo. A configuração de build consultada define memória inicial de 512 MiB com crescimento habilitado; isso é um sinal de risco para mobile, não uma medição de uso real. O modelo já tem front-end de texto próprio, portanto não precisa do pacote de fonemização Piper. A versão da integração sherpa e do toolchain Emscripten ainda deve ser fixada e validada.
- **Os tamanhos acima não são comparáveis diretamente:** o número do Supertonic Web direto é a soma dos arquivos de modelo/configuração sem compressão; o do sherpa é o tamanho do arquivo compactado. O tamanho real transferido, expandido, em memória e do runtime completo precisa ser medido em uma PoC antes de selecionar qualquer rota.
- Os exemplos de Supertonic documentam 31 idiomas, incluindo os sete pretendidos, e dez estilos/IDs de voz. Isso confirma cobertura declarada no modelo, mas não comprova que cada voz soe adequada em cada idioma. Não foi feita geração de áudio Supertonic/Piper nem avaliação auditiva nesta revisão.
- O código do Supertonic é MIT; os pesos usam OpenRAIL-M, uma licença com condições de uso e redistribuição, restrições de uso e exigências de preservação/entrega de avisos e licença. A licença MIT do código não se estende automaticamente aos pesos nem às dependências npm. Se pesos forem espelhados, hospedados ou distribuídos pelo app, revisar essas condições e preparar avisos/termos aplicáveis antes de publicar; inventariar também as licenças das dependências e bundles. Sherpa-ONNX é Apache-2.0; runtime compilado e dependências incluídas ainda exigem inventário de licenças. Piper exige distinguir o repositório original MIT da continuação GPL-3.0-or-later e revisar separadamente cada voz/modelo. Este registro é técnico, não aconselhamento jurídico.
- O modelo Kokoro multi-language documentado pelo sherpa-onnx cobre chinês e inglês, mas é outro modelo/runtime; isso não amplia o suporte do `kokoro-js@1.2.1` já instalado no app.
- O teste manual informado pelo usuário (Chrome/Edge desktop e Chrome Android) valida o funcionamento geral atual do aplicativo, não a geração TTS em cada combinação, a qualidade da pronúncia, os motores alternativos nem benchmarks.

Fontes: [Kokoro upstream](https://github.com/hexgrad/kokoro), [modelo Kokoro ONNX](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX), [Piper original arquivado](https://github.com/rhasspy/piper), [Piper OHF](https://github.com/OHF-Voice/piper1-gpl), [lista de vozes Piper](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/VOICES.md), [licenciamento das vozes Piper](https://github.com/OHF-Voice/piper1-gpl/blob/main/docs/LICENSING.md), [ONNX Runtime Web](https://onnxruntime.ai/docs/tutorials/web/), [Coqui XTTS-v2](https://huggingface.co/coqui/XTTS-v2), [Supertonic Web README](https://github.com/supertone-oss-archive/supertonic/tree/main/web), [Supertonic Web main.js](https://github.com/supertone-oss-archive/supertonic/blob/main/web/main.js), [Supertonic Web helper.js](https://github.com/supertone-oss-archive/supertonic/blob/main/web/helper.js), [Supertonic Web package.json](https://github.com/supertone-oss-archive/supertonic/blob/main/web/package.json), [Supertonic Web Vite config](https://github.com/supertone-oss-archive/supertonic/blob/main/web/vite.config.js), [Supertonic code license](https://github.com/supertone-oss-archive/supertonic/blob/main/LICENSE), [Supertonic ONNX assets no snapshot fixado](https://huggingface.co/supertone-oss-archive/supertonic-3/tree/aafc6e32416a594460b32413efc49d7fe4ce6d46/onnx), [Supertonic model license no snapshot fixado](https://huggingface.co/supertone-oss-archive/supertonic-3/blob/aafc6e32416a594460b32413efc49d7fe4ce6d46/LICENSE), [Supertonic via sherpa-onnx](https://k2-fsa.github.io/sherpa/onnx/tts/supertonic.html), [sherpa-onnx browser TTS source](https://github.com/k2-fsa/sherpa-onnx/tree/master/wasm/tts), [sherpa-onnx model assets instructions](https://github.com/k2-fsa/sherpa-onnx/blob/master/wasm/tts/assets/README.md), [sherpa-onnx build configuration](https://github.com/k2-fsa/sherpa-onnx/blob/master/wasm/tts/CMakeLists.txt), [sherpa-onnx license](https://github.com/k2-fsa/sherpa-onnx/blob/master/LICENSE).

### Etapas com caixas de acompanhamento

#### J — Auditoria e decisão técnica

- [x] **J1 — Auditar a integração atual.** Confirmar modelo/versão, carregamento sob demanda no Worker, seleção WebGPU/WASM, retorno PCM, encoder MP3 e cache atual do service worker.
- [x] **J2 — Pesquisa técnica documental concluída.** Comparar o wrapper/ONNX atual com fontes oficiais e separar Supertonic Web direto de Supertonic via sherpa-onnx WASM; confirmar cobertura declarada, runtimes, saída, arquivos, tamanhos publicados e licenças gerais. Isso não conclui a avaliação de qualidade, compatibilidade ou licenciamento de cada artefato.
- [x] **J3 — Testar os sete idiomas no Kokoro atual.** Inspecionar `kokoro-js@1.2.1`, IDs de voz, arquivos e G2P; executar as tentativas pela API e registrar a geração real possível. Resultado na matriz abaixo. Avaliação humana da pronúncia continua pendente.
- [ ] **J4 — Comparação completa das alternativas.** Criar resultados por combinação motor/idioma/voz; medir transferência, memória, geração, qualidade, compatibilidade mobile, reprodução, MP3 e falhas online. A pesquisa documental está registrada; áudio alternativo, medição real e revisão completa de licença/proveniência continuam pendentes.
- [x] **J5 — Manter Kokoro principal e padrão.** Diretriz confirmada pelo usuário. Kokoro permanece padrão; não se deve rotular idioma/voz como compatível ou de alta qualidade sem teste. Alternativas devem ser escolhidas explicitamente pelo usuário, sem troca silenciosa.
- [ ] **J6 — Aprovar escopo antes da implementação.** Publicar no plano os modelos/vozes aprovados, idiomas cobertos, limitações, licenças e resultados dos testes em dispositivos-alvo; não distribuir modelos sem revisão de licença/proveniência.

#### Matriz atual — `kokoro-js@1.2.1` no app

Cada linha descreve uma combinação testada ou uma tentativa de API; ausência de geração não deve ser interpretada como áudio de qualidade baixa ou alta.

| Idioma / voz | Catálogo/API | Inicialização da combinação | Síntese, reprodução e MP3 | Pronúncia | Desempenho e compatibilidade |
| --- | --- | --- | --- | --- | --- |
| Inglês / `af_heart` | Voz aceita. | Inicialização real realizada. | **Gerado e reproduzido:** MP3 de 3,984 s usando WebGPU. | Não avaliada por ouvinte competente; preferência positiva do usuário é uma opinião, não avaliação formal. | Uma observação fria: 33,0 s de carga, 13,2 s de síntese e 0,5 s de codificação. Não é benchmark; navegador/dispositivo desta execução não foi registrado. |
| Espanhol / voz espanhola do pacote | Arquivos existem, mas o identificador é rejeitado pela API pública. | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3. | Não avaliada. | Não medido. |
| Português / voz portuguesa do pacote | Arquivos existem, mas não são expostos/aceitos pela API pública. | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3. | Não avaliada. | Não medido. |
| Francês / voz francesa do pacote | Arquivo(s) existem, mas não são expostos/aceitos pela API pública. | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3. | Não avaliada. | Não medido. |
| Japonês / voz japonesa do pacote | Arquivos existem, mas não são expostos/aceitos pela API pública. | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3. | Não avaliada. | Não medido. |
| Chinês / voz chinesa do pacote | Arquivos existem, mas não são expostos/aceitos pela API pública. | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3. | Não avaliada. | Não medido. |
| Russo / voz | Não há voz russa no pacote/registro examinado. | Não disponível. | Sem síntese, reprodução ou MP3. | Não avaliada. | Não medido. |

**Conclusão do teste:** os binários de vozes não inglesas incluídos no pacote não equivalem a suporte utilizável: o catálogo/validador do wrapper aceita vozes inglesas, e o G2P observado só prepara inglês. Texto não inglês enviado com uma voz inglesa pode ser tratado com pronúncia inglesa; o aviso atual do app não deve ser confundido com síntese nativa. Não foi possível avaliar pronúncia não inglesa porque a API não chegou a gerar esses áudios. Uma adaptação do Kokoro exigiria G2P e caminho de geração apropriados para cada idioma, seguida de teste de áudio; não basta liberar os IDs de voz.

#### Estado documental dos motores candidatos (não é teste de áudio)

| Motor e caminho | Catálogo e vozes documentados | Inicialização/síntese/reprodução/MP3 | Tamanho, licença e compatibilidade | Resultado atual |
| --- | --- | --- | --- | --- |
| Kokoro JS atual | Inglês aceito pela API; `af_heart` é a única combinação com geração real registrada aqui. | MP3 real confirmado; demais idiomas rejeitados ou ausentes. | q8 aprox. 92,4 MB; fp32 aprox. 326 MB. | Manter como principal/padrão para combinações comprovadas. |
| Piper no navegador | Catálogo oficial inclui inglês, espanhol, português brasileiro, francês, russo e chinês; não japonês. Catálogo não prova que uma voz específica foi testada. | Nenhum motor/voz Piper foi integrado ou gerado neste app; requer PoC de ONNX, fonemização, Worker, reprodução e MP3. | GPL-3.0-or-later para a continuação do motor; tamanho/licença/proveniência por voz ainda pendentes. | Candidato para parte dos idiomas, não resolve sozinho os sete. |
| Supertonic 3 Web direto | Modelo declara os sete idiomas e dez estilos de voz; disponibilidade/qualidade de cada par idioma-voz não foi testada. | Exemplo oficial tenta WebGPU/WASM, roda no contexto principal e exporta WAV; nenhuma geração ou reprodução foi testada nesta investigação. | ~379,9 MiB de modelos/configuração/indexador + ~2,78 MiB de estilos, sem runtime; pesos OpenRAIL-M; código arquivado. | Candidato técnico; carga, Worker, MP3, Pages/CSP/CORS, memória e mobile precisam de PoC. |
| Supertonic 3 via sherpa-onnx WASM | Modelo/demo declara os sete idiomas e dez IDs de speaker; pares idioma-voz não testados. | Exemplo oficial usa Worker e CPU WASM de thread único, exporta WAV; nenhuma geração ou reprodução foi testada nesta investigação. | Modelo int8: 128.774.318 bytes (~122,8 MiB compactado); runtime e memória inicial declarada de 512 MiB ainda precisam de medição; pesos OpenRAIL-M. | Candidato técnico distinto do Web direto; validar runtime, worker, MP3 e impacto mobile. |
| Kokoro multilíngue via sherpa-onnx | Modelo separado documenta inglês e chinês. | Runtime/modelo distinto; não foi integrado nem testado no app. | Modelo, dependências e licenças requerem revisão própria. | Não amplia os idiomas suportados pelo `kokoro-js@1.2.1`. |
| Coqui XTTS-v2 | Declara 17 idiomas, incluindo os sete. | Implementação de referência Python; não é integração pronta para browser. | CPML, tamanho, desempenho e distribuição dos modelos ainda requerem validação. | Menos alinhado ao app leve; não priorizar sem justificativa técnica. |

**Qualidade de todas as alternativas: não avaliada.** Alegações dos mantenedores e disponibilidade de amostras não substituem comparação auditiva controlada com frases equivalentes e falantes competentes. A Web Speech API permanece útil para reprodução no dispositivo, mas não entrega PCM confiável para exportar MP3 e as vozes variam por sistema.

#### Matriz obrigatória para validar uma alternativa

Antes de marcar suporte, registrar uma linha por **motor + caminho/runtime + idioma + voz**; não agrupar idiomas só porque constam na documentação do modelo. Cada linha deve conter: fonte e versão fixada; voz/ID disponível; download e inicialização; geração com frase representativa; reprodução; exportação MP3; avaliação auditiva por idioma/voz; tempo frio/quente; tamanho transferido/extraído; memória; navegador/dispositivo; comportamento da UI; falhas/retry/cancelamento; licença e proveniência. Estado de qualidade permanece **“Não avaliada”** até haver avaliação documentada. Nos caminhos Supertonic, criar linhas distintas para Web direto e sherpa-onnx WASM.

#### K — Arquitetura e experiência de uso

- [ ] **K1 — Reutilizar a fronteira de motor existente.** Manter motores em Workers e normalizar a saída para PCM + taxa de amostragem; adicionar abstração/registro apenas se reduzir dependências entre UI e motores sem duplicar o fluxo atual. Kokoro fica como padrão inicial. A rota Supertonic Web direto precisa mover inferência para Worker; sherpa-onnx já apresenta Worker, mas sua memória e responsividade devem ser medidas.
- [ ] **K2 — Selecionar idioma, motor, voz e backend com clareza.** A escolha do motor/idioma/voz é explícita; mostrar somente combinações aprovadas individualmente. Informar se o backend escolhido é WebGPU ou WASM. Se WebGPU falhar, mostrar o erro e oferecer uma ação para tentar WASM com o mesmo motor, idioma e voz; só mudar de backend após confirmação. Nunca trocar motor, idioma, voz ou backend silenciosamente.
- [ ] **K3 — Explicar capacidades por idioma e voz.** Informar qualidade como “não avaliada” até haver teste documentado; exibir tamanho aproximado, necessidade de conexão/download, compatibilidade por dispositivo e limitações conhecidas.
- [ ] **K3a — Ouvir amostra da voz.** Permitir prévia da combinação de idioma/motor/voz antes de selecioná-la, sem gerar ou baixar modelos sem informar o usuário.
- [ ] **K4 — Carregar modelos sob demanda.** Baixar apenas o modelo da combinação selecionada; nunca baixar todos automaticamente. Apresentar progresso, tamanho e falhas recuperáveis; usar cache normal do navegador quando disponível, sem interface de gerenciamento offline.
- [ ] **K5 — Preservar a saída MP3.** Os exemplos alternativos exportam WAV; adaptar PCM e taxa de amostragem (incluindo os 24 kHz documentados pelo sherpa) para o encoder atual. Só adicionar dependência ou outro codec se medições comprovarem benefício. Manter áudio de textos, frases e palavras, exportações existentes, cancelamento e metadados.

#### L — Conectividade e compatibilidade online

- [x] **L1 — Não implementar armazenamento offline próprio para modelos.** O usuário confirmou que o site e os motores não precisam funcionar sem conexão; cache do navegador/service worker pode continuar como otimização oportunista, sem promessa de persistência.
- [x] **L2 — Excluir o ciclo offline dos critérios de aceite.** Não testar download offline, recarga sem rede, remoção de modelos ou recuperação de armazenamento como requisito do produto.
- [x] **L3 — Manter apenas o cache PWA existente como otimização.** Não criar infraestrutura de armazenamento de modelos; manter as regras atuais de segurança/atualização para shell e bibliotecas e não sinalizar TTS como “pronto offline”.
- [ ] **L4 — Tratar falhas online com clareza.** Diferenciar falta de rede, falha/timeout no download, modelo incompatível, pouca memória e erro de geração; permitir tentar novamente e não substituir silenciosamente uma voz ou idioma.

**Limite conhecido:** não há requisito de geração offline. A prioridade é comunicar progresso/falhas de rede e permitir nova tentativa. Após falha de inicialização/carga WebGPU, a UI informa o erro e só tenta WASM após ação explícita; esse fluxo não comprova desempenho ou compatibilidade de motores alternativos.

#### M — Testes, desempenho e documentação

- [ ] **M1 — Validar geração TTS separadamente dos testes funcionais gerais.** Usar a matriz acima para cada idioma/voz; conferir geração, pronúncia, reprodução, MP3, acentos/pontuação, textos longos, cancelamento e retomada. A PoC deve comparar os dois caminhos Supertonic separadamente; não marcar um idioma suportado apenas por constar na documentação.
- [x] **M2 — Escopo online-first confirmado.** Não exigir geração após recarga sem rede nem gerenciar cache persistente de modelos; não anunciar o app ou TTS como offline.
- [ ] **M3 — Medir dispositivos reais.** Comparar download frio/quente, início, síntese, memória, responsividade e codificação nos navegadores/dispositivos-alvo. Para esta etapa, separar desktop Chrome/Edge e Chrome Android; iOS/Safari continua validação à parte. Os testes funcionais gerais já reportados não contam como benchmark nem como geração TTS.
- [ ] **M4 — Cobrir limites e erros online.** Testar voz/idioma indisponível, falha/timeout de download, WebGPU indisponível e falha de inicialização/carga WebGPU. Exibir erro e oferecer tentativa WASM explícita para o mesmo motor/idioma/voz; verificar que não ocorre troca automática de backend, motor, idioma ou voz. Testar perda de conexão, nova tentativa, cancelamento e ausência de arquivo parcial.
- [ ] **M5 — Incluir informações de TTS na revisão final dos README.** Depois das implementações, documentar motores/idiomas realmente suportados, requisitos de conexão, tamanho e licença por modelo/voz, limitações e instruções de uso; não prometer funcionamento offline. Esta documentação integra a última etapa da ordem de execução da seção 6.
- [ ] **M6 — Preservar os princípios do app.** Nenhuma conta, backend ou banco remoto; não exigir serviço pago de geração. Manter modelos opcionais, escolha explícita e inferência local quando tecnicamente viável.

**Provas feitas que não concluem M1/M3/M4:** Kokoro inglês gerou MP3 real; os outros idiomas foram rejeitados pelo wrapper atual. A fonte oficial demonstra código de exemplo para duas rotas Supertonic, mas nenhum áudio foi gerado nesta revisão. O tempo existente é uma única observação fria. Não foram testados motores alternativos, pronúncia com falante competente, geração longa, memória, desempenho de TTS nos dispositivos-alvo nem recuperação de falhas de rede.

### Critérios objetivos de aprovação da PoC

Uma linha da matriz só pode ser aprovada para **um motor + runtime + idioma + voz** quando todos os critérios aplicáveis abaixo forem registrados como aprovados:

1. **Geração real:** carregar os assets online no navegador-alvo e sintetizar uma frase representativa naquele idioma/voz. Uma lista de idiomas, estilos ou amostras na documentação não conta como teste.
2. **Saída utilizável:** reproduzir o áudio gerado no navegador e exportar MP3 pelo encoder já existente. WAV de uma demo ou resultado simulado em teste unitário não satisfaz este critério.
3. **Dispositivos e responsividade:** executar em desktop real (Chrome e Edge) e, antes de anunciar compatibilidade mobile, em Android real com Chrome. Registrar dispositivo, browser, download frio/quente, síntese, memória e resposta da interface durante geração; não declarar mobile suportado a partir de desktop ou de uma demo de terceiro.
4. **Cancelamento e recuperação:** interromper carregamento/síntese sem deixar Worker ativo nem oferecer arquivo parcial; simular falha/timeout de rede e permitir nova tentativa explícita, verificando que uma falha não altera seleção nem produz saída incompleta.
5. **WebGPU/WASM explícitos:** registrar o backend usado. Se WebGPU não estiver disponível ou falhar ao inicializar/carregar, informar o erro e oferecer ao usuário tentar WASM para o mesmo motor/idioma/voz. Usar WASM somente após ação explícita; não trocar backend, motor, idioma ou voz silenciosamente.
6. **Avaliação auditiva:** um avaliador competente no idioma deve ouvir frases representativas por voz e registrar inteligibilidade, pronúncia, omissões/repetições e problemas relevantes para estudo. Não atribuir rótulos como “excelente” nem nota global sem evidência; se a adequação não for aprovada ou não tiver sido avaliada, manter a qualidade como “Não avaliada” e não anunciar a combinação como aprovada.
7. **Licenças e proveniência:** identificar versão, origem e termos de código, runtime, dependências, pesos e cada voz/modelo; conferir avisos e condições de redistribuição. Qualquer artefato sem licença/proveniência confirmada bloqueia sua publicação.
8. **Catálogo e decisão:** somente combinações aprovadas individualmente podem entrar no catálogo de novas opções. Reprovar ou deixar pendente uma voz não invalida automaticamente outra voz do mesmo motor; também não autoriza extrapolar a avaliação para os demais idiomas.

Até a PoC ser aprovada, não integrar outro motor nem anunciar os idiomas candidatos como suportados. Kokoro permanece a opção padrão existente para inglês, sem estender a classificação de qualidade além da evidência registrada. A pesquisa Supertonic/Piper compara candidatos, mas não conclui suporte.

## 9. Auditoria geral de qualidade do código

Realizar uma auditoria baseada em evidências, sem refatoração indiscriminada. Preservar padrões e módulos que já funcionam; registrar problemas concretos, impacto, prioridade e uma proposta mínima antes de alterar código.

- [x] **N1 — Organização e modularização.** Rever módulos, fronteiras e dependências; todos os 46 módulos JS são alcançáveis. `TextScreen.js`, `StudyScreen.js` e `ReviewScreen.js` concentram bastante orquestração; não dividir sem uma mudança que justifique a extração. Revisto pela Decisão 68 (11/12/2026): a divisão das telas maiores entra na etapa Prompt 2, antes do Bloco C e do redesign (Prompt 28). Prompt 2 (1/2, 3.42.2): `StudyScreen.js` (1.727 → 404 linhas) e `TextScreen.js` (1.472 → 337) divididas em `js/screens/study/` e `js/screens/text/`, com a lógica do quiz, do ditado e do pacote exportado em `js/study/`. Prompt 2 (2/2, 3.42.3): `ManageNotebookScreen.js` (1.006 → 314 linhas, em `js/screens/manage/`), `ReviewScreen.js` (729 → 238, em `js/screens/review/`, com os arquivos abertos em `state.js`), `js/ui/openNotebooks.js` (776 → 242, em `js/ui/openNotebooks/`) e `js/ui/notebookActions.js` (671 → 164, em `js/ui/notebookActions/`); as descrições do "Editar Caderno" e dos níveis vão para `js/study/manage-session.js`. `js/ui/mp3Dialog.js` e `js/ui/notebookNotes.js` ficam como estão (uma responsabilidade cada).
- [x] **N2 — Reutilização e legibilidade.** Padrões e nomes são consistentes no geral; nenhum módulo órfão. A exportação `raw()` não tem chamadas no projeto e é um candidato concreto a remoção, separado de refatoração ampla (removida na versão 3.12.1).
- [x] **N3 — Erros e confiabilidade.** Worker, cancelamento e erros de exportação são tratados. A falha de carga WebGPU agora informa o erro e oferece tentativa explícita em WASM; testes cobrem esse fluxo. O cache PCM não guarda uma entrada individual maior que o teto nominal.
- [x] **N4 — Segurança e privacidade.** `html` escapa interpolações; a busca não encontrou uso de `raw()` nem outros pontos de `innerHTML` com dados externos. CSP é restritiva e o produto não persiste conteúdo/progresso. Revisar pinagem/versionamento de dependências carregadas por CDN antes de ampliar motores.
- [x] **N5 — Desempenho e memória.** Workers mantêm o processamento fora da UI; a observação fria mostra espera relevante, mas não é benchmark. `LIMITE_CACHE_AMOSTRAS` continua nominalmente em 10 milhões (~40 MB), e entradas maiores que o teto não são mantidas no cache.
- [x] **N6 — Navegador, PWA e compatibilidade.** O app usa APIs atuais e fallbacks; o shell pode abrir pelo cache existente, mas não há promessa de TTS offline. A escolha WASM após falha WebGPU exige ação explícita. Os testes manuais gerais reportados cobrem Chrome/Edge desktop e Chrome Android, não uma matriz de geração TTS.
- [x] **N7 — Acessibilidade e responsividade.** CSS oferece `:focus-visible`, `prefers-reduced-motion`, breakpoints móveis e controles/alvos de pelo menos 44 px em vários componentes. A revisão estática não substitui verificação com leitor de tela, Safari/iOS ou dispositivo real.
- [x] **N8 — Testes automatizados.** `npm.cmd run check` passou com 361 testes em 38 arquivos. Workers e exportação MP3 têm testes, mas o runtime Kokoro é simulado nos testes automatizados; não há geração automatizada real por idioma/modelo nem avaliação de pronúncia. A cobertura foi recalculada em 03/12/2026 e está acima de 95% nas quatro medidas (ver "Validação desta execução").
- [x] **N9 — Dependências.** `cross-spawn` foi atualizado no lockfile e `npm audit` reportou zero vulnerabilidades após a correção. A árvore de dependências foi restaurada/validada com o lockfile; CI usa `npm ci` em Node 22 e 24.
- [x] **N10 — Relatório e priorização.** Registrar achados confirmados abaixo; separar falhas demonstradas, riscos a validar e oportunidades de manutenção.

### Achados e prioridades da auditoria

| Prioridade | Achado/evidência | Recomendação |
| --- | --- | --- |
| Alta | A geração TTS em inglês levou 46,6 s na única medição fria observada; carregamento do modelo exige rede quando não houver cache disponível. | Melhorar a percepção de espera com progresso, mensagens de rede e nova tentativa; fazer benchmark online frio/quente antes de prometer rapidez. Não criar cache offline dedicado. |
| Resolvida | `cross-spawn` tinha advisory em versão transitiva de desenvolvimento. | Lockfile atualizado; `npm audit` reportou zero vulnerabilidades após a correção. |
| Resolvida | Selecionar WebGPU por adapter não garante que o modelo carregue; antes não havia tentativa explícita em WASM após falha. | Erro agora é visível e a pessoa pode solicitar a tentativa WASM para o mesmo motor/idioma/voz; sem troca silenciosa. |
| Resolvida | Cache de PCM podia manter uma entrada maior que o limite de 40 MB. | Entradas individuais acima do teto não são armazenadas; há teste de limite. |
| Resolvida | A cópia local de dependências estava divergente do lockfile na auditoria anterior. | Dependências restauradas/validadas com o lockfile; CI continua usando `npm ci`. |
| Resolvida em parte | `raw()` está exportada sem consumidores internos; duas telas têm muitos fluxos no mesmo módulo. | `raw()` foi removida na versão 3.12.1; manter telas como estão até uma mudança exigir extração de responsabilidades. |
| Em aberto | A auditoria estática não mede leitores de tela, iOS/Safari, modelos reais nem desempenho de aparelho. | Conservar A1b, M1–M4 e B1/B2 pendentes. |

Não foi encontrado nesta leitura um defeito confirmado de injeção de HTML ou persistência indevida de conteúdo. Isso não equivale a uma auditoria dinâmica completa nem dispensa as verificações de dependências/CDN.

### Organização documental recomendada (não executada)

O plano já reúne decisões de produto, tarefas e bastante evidência técnica. Para facilitar manutenção após a aprovação da PoC, recomendo futuramente separar os detalhes em dois documentos: uma avaliação TTS com matriz por motor/runtime/idioma/voz, versões, medições, fontes e licenças; e um relatório de qualidade do código com metodologia, achados, prioridades e evidências. O plano principal manteria o resumo executivo, decisões, riscos prioritários, checkboxes e links para esses relatórios. Não criar nem mover documentos nesta revisão; preservar aqui o material técnico até que os relatórios existam e possam ser ligados sem duplicação.

## 10. Proposta de arquitetura mínima — apresentada, aguardando aprovação

- [x] Documentar o fluxo atual: `mp3Dialog` prepara a exportação; `gerarMp3()` recebe um motor com `carregar()`/`sintetizar()`; o Worker de TTS devolve PCM e taxa; o encoder MP3 roda em Worker.
- [x] Apresentar a arquitetura mínima abaixo; o plano foi aprovado, mas integração estrutural continua condicionada à PoC, à seleção dos modelos e à revisão de licenças.
- [x] Preservar como fronteira de integração o PCM + taxa de amostragem e o encoder MP3 existente; não criar um gerenciador genérico antes de haver pelo menos um segundo motor comprovado.
- [x] Identificar dependências principais: catálogo de capacidades, seleção na UI, adaptador/Worker por motor e passagem explícita de idioma/voz. Modelos continuam opcionais e baixados só após escolha.
- [ ] Confirmar modelos/licenças por combinação antes de iniciar mudanças estruturais.

### Fluxo proposto

1. **Catálogo estático de capacidades:** cada combinação declara motor, idioma, voz/speaker, status de compatibilidade, qualidade (“não avaliada” até haver teste), tamanho aproximado, licença e requisitos de conexão/download. A UI só oferece combinações verificadas.
2. **Seleção explícita antes da exportação:** idioma do material → motor (Kokoro pré-selecionado onde suportado) → voz. Para idioma não suportado, mostrar claramente que Kokoro não gera nativamente e permitir escolher uma alternativa compatível; sem troca automática.
3. **Adaptador por motor em Worker:** manter o contrato atual de carregar com progresso/cancelamento e sintetizar para `{ pcm, taxa }`. Acrescentar idioma/speaker apenas onde necessário. O código de concatenação, pós-processamento e MP3 permanece compartilhado.
4. **Modelos sob demanda:** após a escolha, explicar tamanho/licença e solicitar confirmação antes do download. Usar a rede para carregar os arquivos; o cache normal do navegador pode evitar downloads repetidos, mas não há armazenamento offline dedicado nem garantia de disponibilidade após recarga. Exibir progresso e falhas recuperáveis. Não salvar material de estudo, preferências de progresso, login ou histórico.
5. **Falha recuperável e visível:** distinguir rede/quota/modelo incompatível/erro do motor; informar falhas e oferecer uma ação explícita para tentar WASM com o mesmo motor/idioma/voz quando WebGPU falhar. A troca de backend só ocorre após confirmação do usuário; nunca alterar backend, motor, idioma ou voz silenciosamente.
6. **PoC isolada antes de integrar:** comparar Supertonic Web direto e Supertonic via sherpa-onnx WASM como caminhos distintos; avaliar Piper para os idiomas que cobre. Testar frases nos sete idiomas, inicialização, áudio reproduzível, MP3, avaliação auditiva, tamanho transferido/extraído, memória e responsividade em desktop e Android, além de licenças. Não alterar o app de produção até apresentar resultados e obter aprovação; Kokoro segue padrão para inglês.

### Escopo provável, se aprovado

- `js/config.js` ou módulo novo de catálogo: metadados verificados de idiomas/vozes/motores.
- `js/ui/mp3Dialog.js`: seleção e descrição, somente antes da geração.
- `js/audio/export/index.js`: passar idioma explícito ao adaptador sem alterar o encoder.
- `js/audio/export/engines.js` e Workers novos: adaptação do runtime comprovado, preservando `KokoroMotor`.
- `sw.js`/armazenamento: não adicionar cache persistente de modelos; manter somente as regras atuais do shell/bibliotecas, salvo necessidade comprovada de carregamento online.
- Testes: catálogo/capacidades, erros e cancelamento com mocks; prova de áudio, download e recuperação de rede em navegador real ficam em validação separada. Sem teste de aceite offline.

Esta proposta não determina uma decisão final por Supertonic/Piper. As mudanças independentes já implementadas não integram motores novos; qualquer integração estrutural continua bloqueada pela PoC e pela revisão de modelos/licenças.
