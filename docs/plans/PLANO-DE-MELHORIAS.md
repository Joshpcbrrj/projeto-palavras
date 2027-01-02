# Plano de melhorias — o que continua aberto

Só os itens abertos e os critérios em vigor. O que foi entregue, com as evidências, está na [versão completa de 02/01/2027](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/PLANO-DE-MELHORIAS.md) e no [CHANGELOG](../../CHANGELOG.md) (Decisão 126). A ordem do trabalho é a da [fila](../../prompts/README.md#ordem). As letras das fases e os números das seções continuam os mesmos, porque outros documentos os citam.

`[ ]` é pendente. Nenhum item que depende de aparelho real é marcado sem o teste real.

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

## Defeitos e riscos conhecidos

- [ ] **Marcador acima de 5 MiB.** A serialização aceita um texto de 5.242.880 caracteres ASCII, e a leitura recusa o JSON resultante. Testar a fronteira em bytes UTF-8 na exportação e não anunciar sucesso para um arquivo que não reabre. Tratar separadamente do Caderno.
- [ ] **PDF com parágrafo muito longo em escrita não latina.** Ele vira uma imagem só e pode passar da altura da página. Dividir a imagem por linhas.
- [ ] **PDF "imprimido como PDF" com o cabeçalho do navegador no topo.** Não é lido, e a recusa diz `interfaceSemTexto`, um aviso errado para o caso.
- [ ] **Livro de cerca de 1 milhão de letras.** Ainda é lento de editar.
- [ ] **Q6 — Clique sem efeito em "Acrescentar etiqueta" no Firefox da CI (28/12/2026).** O teste `tipos: Caderno de Música…` (`e2e/notebook.spec.js`) falhou uma vez e na nova tentativa, na mesma máquina, e passou na execução seguinte. O Playwright registrou o clique no centro do botão, que estava rente à borda de baixo da área com rolagem do diálogo; a tela ficou com "rock" no campo, o foco no campo e nenhuma etiqueta. Não foi reproduzido no Windows: 0 em 29 repetições do teste e 0 em 10 com o botão na mesma posição. Causa desconhecida. Se voltar: guardar o relatório do job, conferir no trace se o `click` chegou à página e reproduzir no Linux, antes de mudar o app ou o teste.
- [ ] **Q7 — Falhas do ponta a ponta local na rodada OT (28/12/2026).** Cada uma vira correção própria, sem aumentar prazos nem tentativas. Detalhes nos relatórios da [OT-03](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ot-03-playwright.md#diagnóstico-e-pendências) e da [OT-07](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/ot-07-encerramento.md#falha-do-firefox-na-validação).
  - [ ] **O mesmo aviso na sessão de estudo e na tela de texto.** Medir se ele move os botões quando as vozes chegam tarde.
  - [ ] **`startStudy` perde a corrida para a sessão (teste, causa identificada).** O auxiliar de `e2e/support.js` pausa depois de conferir o primeiro cartão, e a sessão avança a cada 2 s. No WebKit, um clique em pausar levou 3 s, e "estuda as frases de um texto" pulou uma frase (1 falha em 10 repetições). Começar a sessão com uma pausa maior entre os cartões.
  - [ ] **Seis falhas do WebKit de computador (causa não comprovada).** Com 3 workers, `content.spec.js:419` (diferença mínima de altura no aviso vazio). Com 5, `edit-notebook.spec.js:26` e `notebook.spec.js:23` e `:360` (mais de 60 s), `manage.spec.js:24` (`Invalid page request.` no PDF) e `study.spec.js:49` (número de vozes inesperado). Passaram isoladas e não se repetiram na OT-07. Se voltarem, guardar o trace e reproduzir antes de mudar o app ou o teste.

## Validação em aparelhos e leitores reais (Prompt 30)

- [ ] **A1b — Mobile e acessibilidade.** Safari no iOS ainda não testado: gesto inicial, foco, teclado móvel, alvos de 44 px ou mais e `prefers-reduced-motion`.
- [ ] **B1 — Desempenho do MP3.** Comparar amostras curtas e longas em computador e celular, sem telemetria nem conteúdo salvo.
- [ ] **B2 — Processamento em Worker.** Comparar tempo e resposta em aparelhos reais e verificar os limites de memória.
- [ ] **H7 — Exercícios extras.** Validar a acessibilidade.
- [ ] **P — Caderno e EPUB.** Conferir em Kindle, Kobo, Apple Books, Google Play Livros e leitores de PDF do celular: painel, sumário, calendário, downloads, cópia quebrada e recuperação. Num celular de verdade, conferir também os Cadernos abertos e o visualizador com um Caderno grande, e medir a geração dele.
- [ ] **P — Sumário do EPUB 2 (`toc.ncx`).** Avaliar só se algum leitor real não mostrar o do EPUB 3.
- [ ] **E — Textos nos oito idiomas.** Revisão por falantes nativos.
- [ ] **Estilos sem rede no app instalado.** Conferir num aparelho real.
- [ ] **S3 — Verificar a importação e a exportação de PDF e EPUB em navegadores reais.** Chrome, Edge, Firefox, Safari no macOS e no iOS, incluindo um aparelho com iOS antigo, se houver. Registrar navegador, versão e resultado; não marcar sem teste real. Os testes de ponta a ponta já rodam no Chromium, no Firefox e no WebKit com o pdf.js 4.10.38 (Prompt 23, feito); o teste em aparelhos é feito no Prompt 30. Lista de verificação manual, em cada navegador:
  - [ ] Chrome (computador e Android): exportar PDF e EPUB de palavras, frases e texto; reabrir os dois na tela Revisar; abrir um PDF de outra fonte, com texto comum e com espaçamento entre letras; criar um Caderno em PDF e em EPUB e reabrir; Caderno completo e Caderno leve sem o JSON ("Refazer o JSON a partir das lições").
  - [ ] Edge (computador): os mesmos passos do Chrome.
  - [ ] Firefox (computador, versão atual e ESR 115, se houver): os mesmos passos.
  - [ ] Safari no macOS (16.4 ou mais): os mesmos passos.
  - [ ] Safari no iOS 16.4 ou mais (iPhone ou iPad): os mesmos passos, com o download e o envio pelo app Arquivos.
  - [ ] iOS antigo (15.4 a 16.3), se houver aparelho: o app abre, exporta PDF e EPUB, reabre EPUB e Caderno em JSON; ao abrir um PDF, mostra o erro de carregamento, sem travar.
  - [ ] Em cada um, registrar o navegador, a versão, o aparelho e o resultado.

## Fase G — Revisão visual (Prompt 28)

- [ ] **G1 — Auditoria UX/UI responsiva.** Rever hierarquia visual, densidade, alinhamento, tipografia, contraste, estados de reprodução, erros e vazios em telas pequenas e grandes; priorizar ações de ouvir, revelar, repetir e revisar.
- [ ] **G2 — Controles consistentes e acessíveis.** Agrupar idioma e tema no cabeçalho; revisar rótulos/ícones, foco, navegação por teclado, alvos de toque, leitores de tela e `prefers-reduced-motion`.
  - [ ] Pendências do axe nos testes de ponta a ponta (Prompt 18, feito), listadas em `PENDENCIAS_ACESSIBILIDADE` (`e2e/apoio.js`), para um PR `fix/...` próprio:
    - [ ] `color-contrast` (séria): o texto secundário fica abaixo de 4,5:1, nos dois temas. O `--texto-3` (#64748b) sobre o fundo do app, e textos com opacidade: saudação do início, rodapé e versão do app, subtítulos das telas, ajudas dos campos e dos alternadores, metadados dos materiais abertos, cabeçalhos e dias futuros do calendário do Caderno, etapas do estudo, ajuda das áreas de arquivo, aba "Ouvir", botões fantasma e "Estudar de novo".
    - [ ] `label-content-name-mismatch` (séria): o `aria-label` do link da marca ("Aprendendo Palavras — início") não contém o slogan visível ("Cole, ouça e revise").
- [ ] **G3 — Validar antes/depois.** Registrar capturas em larguras de celular e desktop, executar testes automatizados e verificar os fluxos principais manualmente; manter CSS simples e não adicionar bibliotecas de UI sem benefício demonstrado.

## Fases Q, R, P e T — já na fila

| Item                                                                                                                                                                         | Prompt  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Q3 — Revisão de arquitetura e qualidade; inclui as regras de CSS sem uso listadas no [PR #106](https://github.com/Joshpcbrrj/projeto-palavras/pull/106)                      | 29      |
| Q1 — Rebrand e formato final, na 4.0.0                                                                                                                                       | 32      |
| Remover a leitura dos formatos antigos, inclusive `js/files/legacy.js` e o campo `glossario`. TXT, MD, SRT, VTT e PDF ou EPUB de outras fontes continuam abrindo (Decisão 6) | 33      |
| P11 — Fonética (Decisões 12, 18 e 20)                                                                                                                                        | 14 a 16 |
| P13 — Escrita da interface em japonês (Decisão 18)                                                                                                                           | 17      |
| R3 — Documentação técnica e READMEs (Decisão 26)                                                                                                                             | 34 a 36 |
| R1 — Guia de uso em 8 idiomas (Decisão 27)                                                                                                                                   | 37 e 38 |
| R2 — Dois vídeos, com legendas em três idiomas (Decisões 7 e 21)                                                                                                             | 39      |
| T1 — App pelo navegador (Decisões 28 e 34)                                                                                                                                   | 40      |
| Salvar no mesmo arquivo, com detecção de conflitos e download preservado (Decisões 100b e 102e)                                                                              | 40a     |

## Manutenção

- [ ] **Ruleset "Proteger a main" (dono do projeto).** Exigir os jobs `Ponta a ponta (chromium)`, `Ponta a ponta (firefox)`, `Ponta a ponta (webkit)` e `EPUBCheck`, e decidir sobre `codecov/patch` e "Impacto nos documentos". Até lá, a conferência após o merge lê todos os checks do PR.
- [ ] **Regravar a demo quando a interface mudar:** `reshoot run demo/reshoot.toml` em Linux ou WSL e `reshoot accept demo/latest --export docs/demo`. Se um botão ou campo mostrado mudar, ajustar `demo/storyboard.toml`.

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

Vale a [fila](../../prompts/README.md#ordem). O que tem dependência própria:

- A prova de conceito das vozes (Prompt 26) vem antes de integrar qualquer motor (Prompt 27), pelos critérios da seção 8.
- **Última etapa — revisão final de todos os README (Prompt 41).** Só depois das implementações e validações: atualizar instruções, funcionalidades, idiomas e motores, requisitos de conexão, limitações, exemplos e comandos, e conferir os links.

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

- [ ] **J4 — Comparação completa das alternativas.** Criar resultados por combinação motor/idioma/voz; medir transferência, memória, geração, qualidade, compatibilidade mobile, reprodução, MP3 e falhas online. A pesquisa documental está registrada; áudio alternativo, medição real e revisão completa de licença/proveniência continuam pendentes.
- [ ] **J6 — Aprovar escopo antes da implementação.** Publicar no plano os modelos/vozes aprovados, idiomas cobertos, limitações, licenças e resultados dos testes em dispositivos-alvo; não distribuir modelos sem revisão de licença/proveniência.

#### Matriz atual — `kokoro-js@1.2.1` no app

Cada linha descreve uma combinação testada ou uma tentativa de API; ausência de geração não deve ser interpretada como áudio de qualidade baixa ou alta.

| Idioma / voz                         | Catálogo/API                                                        | Inicialização da combinação           | Síntese, reprodução e MP3                               | Pronúncia                                                                                                 | Desempenho e compatibilidade                                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inglês / `af_heart`                  | Voz aceita.                                                         | Inicialização real realizada.         | **Gerado e reproduzido:** MP3 de 3,984 s usando WebGPU. | Não avaliada por ouvinte competente; preferência positiva do usuário é uma opinião, não avaliação formal. | Uma observação fria: 33,0 s de carga, 13,2 s de síntese e 0,5 s de codificação. Não é benchmark; navegador/dispositivo desta execução não foi registrado. |
| Espanhol / voz espanhola do pacote   | Arquivos existem, mas o identificador é rejeitado pela API pública. | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3.                         | Não avaliada.                                                                                             | Não medido.                                                                                                                                               |
| Português / voz portuguesa do pacote | Arquivos existem, mas não são expostos/aceitos pela API pública.    | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3.                         | Não avaliada.                                                                                             | Não medido.                                                                                                                                               |
| Francês / voz francesa do pacote     | Arquivo(s) existem, mas não são expostos/aceitos pela API pública.  | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3.                         | Não avaliada.                                                                                             | Não medido.                                                                                                                                               |
| Japonês / voz japonesa do pacote     | Arquivos existem, mas não são expostos/aceitos pela API pública.    | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3.                         | Não avaliada.                                                                                             | Não medido.                                                                                                                                               |
| Chinês / voz chinesa do pacote       | Arquivos existem, mas não são expostos/aceitos pela API pública.    | Não aplicável: combinação não aceita. | Sem síntese, reprodução ou MP3.                         | Não avaliada.                                                                                             | Não medido.                                                                                                                                               |
| Russo / voz                          | Não há voz russa no pacote/registro examinado.                      | Não disponível.                       | Sem síntese, reprodução ou MP3.                         | Não avaliada.                                                                                             | Não medido.                                                                                                                                               |

**Conclusão do teste:** os binários de vozes não inglesas incluídos no pacote não equivalem a suporte utilizável: o catálogo/validador do wrapper aceita vozes inglesas, e o G2P observado só prepara inglês. Texto não inglês enviado com uma voz inglesa pode ser tratado com pronúncia inglesa; o aviso atual do app não deve ser confundido com síntese nativa. Não foi possível avaliar pronúncia não inglesa porque a API não chegou a gerar esses áudios. Uma adaptação do Kokoro exigiria G2P e caminho de geração apropriados para cada idioma, seguida de teste de áudio; não basta liberar os IDs de voz.

#### Estado documental dos motores candidatos (não é teste de áudio)

| Motor e caminho                    | Catálogo e vozes documentados                                                                                                                                | Inicialização/síntese/reprodução/MP3                                                                                                       | Tamanho, licença e compatibilidade                                                                                                                  | Resultado atual                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Kokoro JS atual                    | Inglês aceito pela API; `af_heart` é a única combinação com geração real registrada aqui.                                                                    | MP3 real confirmado; demais idiomas rejeitados ou ausentes.                                                                                | q8 aprox. 92,4 MB; fp32 aprox. 326 MB.                                                                                                              | Manter como principal/padrão para combinações comprovadas.                               |
| Piper no navegador                 | Catálogo oficial inclui inglês, espanhol, português brasileiro, francês, russo e chinês; não japonês. Catálogo não prova que uma voz específica foi testada. | Nenhum motor/voz Piper foi integrado ou gerado neste app; requer PoC de ONNX, fonemização, Worker, reprodução e MP3.                       | GPL-3.0-or-later para a continuação do motor; tamanho/licença/proveniência por voz ainda pendentes.                                                 | Candidato para parte dos idiomas, não resolve sozinho os sete.                           |
| Supertonic 3 Web direto            | Modelo declara os sete idiomas e dez estilos de voz; disponibilidade/qualidade de cada par idioma-voz não foi testada.                                       | Exemplo oficial tenta WebGPU/WASM, roda no contexto principal e exporta WAV; nenhuma geração ou reprodução foi testada nesta investigação. | ~379,9 MiB de modelos/configuração/indexador + ~2,78 MiB de estilos, sem runtime; pesos OpenRAIL-M; código arquivado.                               | Candidato técnico; carga, Worker, MP3, Pages/CSP/CORS, memória e mobile precisam de PoC. |
| Supertonic 3 via sherpa-onnx WASM  | Modelo/demo declara os sete idiomas e dez IDs de speaker; pares idioma-voz não testados.                                                                     | Exemplo oficial usa Worker e CPU WASM de thread único, exporta WAV; nenhuma geração ou reprodução foi testada nesta investigação.          | Modelo int8: 128.774.318 bytes (~122,8 MiB compactado); runtime e memória inicial declarada de 512 MiB ainda precisam de medição; pesos OpenRAIL-M. | Candidato técnico distinto do Web direto; validar runtime, worker, MP3 e impacto mobile. |
| Kokoro multilíngue via sherpa-onnx | Modelo separado documenta inglês e chinês.                                                                                                                   | Runtime/modelo distinto; não foi integrado nem testado no app.                                                                             | Modelo, dependências e licenças requerem revisão própria.                                                                                           | Não amplia os idiomas suportados pelo `kokoro-js@1.2.1`.                                 |
| Coqui XTTS-v2                      | Declara 17 idiomas, incluindo os sete.                                                                                                                       | Implementação de referência Python; não é integração pronta para browser.                                                                  | CPML, tamanho, desempenho e distribuição dos modelos ainda requerem validação.                                                                      | Menos alinhado ao app leve; não priorizar sem justificativa técnica.                     |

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

- [ ] **L4 — Tratar falhas online com clareza.** Diferenciar falta de rede, falha/timeout no download, modelo incompatível, pouca memória e erro de geração; permitir tentar novamente e não substituir silenciosamente uma voz ou idioma.

**Limite conhecido:** não há requisito de geração offline. A prioridade é comunicar progresso/falhas de rede e permitir nova tentativa. Após falha de inicialização/carga WebGPU, a UI informa o erro e só tenta WASM após ação explícita; esse fluxo não comprova desempenho ou compatibilidade de motores alternativos.

#### M — Testes, desempenho e documentação

- [ ] **M1 — Validar geração TTS separadamente dos testes funcionais gerais.** Usar a matriz acima para cada idioma/voz; conferir geração, pronúncia, reprodução, MP3, acentos/pontuação, textos longos, cancelamento e retomada. A PoC deve comparar os dois caminhos Supertonic separadamente; não marcar um idioma suportado apenas por constar na documentação.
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

## 10. Proposta de arquitetura mínima — apresentada, aguardando aprovação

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
