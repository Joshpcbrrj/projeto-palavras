# Prompts do LLBY

Fonte única dos prompts desde a Decisão 34 ([DECISOES.md](../DECISOES.md)). Um arquivo por prompt; o número é a ordem de execução. Os prompts já executados (0 a 13) ficam em [feitos/](feitos/), como foram executados.

## Como executar, passo a passo

1. Atualizar a `main` local (`git checkout main` e `git pull`) e conferir que `npm run check` passa.
2. Abrir o Claude Code na raiz do repositório e pedir: `Execute o prompt prompts/NN-nome.md`.
3. A IA lê este README (contrato abaixo), o `CLAUDE.md` e o prompt, faz o levantamento e apresenta um plano. Aprovar ou ajustar.
4. A IA implementa, roda `npm run check`, marca `- [x] Feito` no próprio arquivo do prompt e abre o PR (com sua autorização para o push).
5. Revisar o PR, esperar a CI e mesclar. Depois, marcar a caixa do prompt na lista de conferência do Notion.
6. Passar para o próximo número. Não pular prompts.

## Contrato de execução (vale para todos os prompts)

Se o prompt e este contrato divergirem, vale o mais restritivo; se o prompt divergir do código ou de uma decisão de DECISOES.md, parar e perguntar.

1. **Ler antes:** `CLAUDE.md`, DECISOES.md, a fase do plano citada e os arquivos do "Levantamento".
2. **Pré-condições:** o prompt anterior está com "Feito" marcado e mesclado na `main`, e `npm run check` passa. Se algo falhar, parar e relatar.
3. **Nomes que mudaram:** desde o Prompt 16, os identificadores estão em inglês ([nomes.md](nomes.md)); depois do Prompt 43, os campos dos formatos também. Se o prompt citar um nome que não existe mais, usar o equivalente atual e registrar no relatório; sem equivalente claro, perguntar.
4. **Plano antes de editar:** plano curto (arquivos, riscos, testes, versão) e aguardar aprovação. "Aguardar aprovação" e "decidir com o dono do projeto" são paradas obrigatórias.
5. **Escopo:** fazer só o que o prompt pede. Nada de uma rodada antes de a anterior fechar (extensões a partir do 53, aprendizagem a partir do 61). Melhorias fora do escopo vão para o relatório.
6. **Regras de todo PR** (`CLAUDE.md`): branch nova a partir da `main` (exceção: 43 e 44, contra `release/4.0.0`); versão nova em `package.json`, `package-lock.json`, `js/config.js` e `sw.js`, com entrada no CHANGELOG; arquivos novos de `js/` e `css/` em `ARQUIVOS_APP`; textos novos nos 8 idiomas, com teste; PDF e EPUB juntos; CSP atualizada quando mudar CDN, API ou script; documentação técnica e formato atualizados; nada de telemetria, de dados guardados no site ou de promessa de uso offline.
7. **Testes:** os dois lados de cada condição; a cobertura não cai; fluxo novo de tela ganha teste de ponta a ponta a partir do Prompt 18. Defeito antigo encontrado vira PR `fix/...` próprio, salvo se bloquear o prompt.
8. **Pronto quando:** `npm run check` passa; a validação manual foi feita ou ficou registrada como pendente; o plano marca `[x]` só o que foi comprovado; a caixa "Feito" do arquivo do prompt está marcada; o PR foi aberto com o template. Não fazer push nem criar tag sem autorização.
9. **Relatório final:** o que foi feito, arquivos, testes (com números), pendências, decisões, riscos e o que o próximo prompt precisa saber.

## Ordem

Rodada atual: 14 a 52. Extensões: 53 a 60 ([PLANO-EXTENSOES.md](../PLANO-EXTENSOES.md)). Aprendizagem: 61 a 78 ([PLANO-APRENDIZAGEM.md](../PLANO-APRENDIZAGEM.md)).

- [ ] [14 — Palavras repetidas entre lições do Caderno](14-palavras-repetidas-entre-licoes-do-caderno.md)
- [ ] [15 — Base de qualidade antes das próximas funcionalidades](15-base-de-qualidade-antes-das-proximas-funcionalidades.md)
- [ ] [16 — Identificadores do código em inglês (sem mudar os formatos)](16-identificadores-do-codigo-em-ingles.md)
- [ ] [17 — CI: segurança e cobertura de cada PR](17-ci-seguranca-e-cobertura-de-cada-pr.md)
- [ ] [18 — CI: testes em navegador real e validação dos arquivos](18-ci-testes-em-navegador-real-e-validacao.md)
- [ ] [19 — Verificar se há voz instalada para o idioma do material](19-verificar-se-ha-voz-instalada.md)
- [ ] [20 — Revisão do Caderno: regras e funções puras](20-revisao-do-caderno-regras-e-funcoes-puras.md)
- [ ] [21 — "Salvar meu Caderno": download simplificado](21-salvar-meu-caderno-download-simplificado.md)
- [ ] [22 — Revisão do Caderno: estudar a lição e baixar a versão nova](22-revisao-do-caderno-estudar-a-licao-e.md)
- [ ] [23 — Bibliotecas de PDF e piso de navegadores (Fase S)](23-bibliotecas-de-pdf-e-piso-de-navegadores.md)
- [ ] [24 — Operações do Gerenciar Caderno e mapa de páginas](24-operacoes-do-gerenciar-caderno-e-mapa-de.md)
- [ ] [25 — Gerenciar Caderno em PDF e menu dividido por formato](25-gerenciar-caderno-em-pdf-e-menu-dividido.md)
- [ ] [26 — Gerenciar Caderno em EPUB](26-gerenciar-caderno-em-epub.md)
- [ ] [27 — Dicionários de fonética (IPA) e consulta no navegador](27-dicionarios-de-fonetica-ipa-e-consulta-no.md)
- [ ] [28 — Fonética no modo Palavras: opção, tela e formato](28-fonetica-no-modo-palavras-opcao-tela-e.md)
- [ ] [29 — Fonética no PDF, no EPUB e no Caderno](29-fonetica-no-pdf-no-epub-e-no.md)
- [ ] [30 — Escrita da interface em japonês: 漢字かな, ひらがな ou カタカナ](30-escrita-da-interface-em-japones-ou.md)
- [ ] [31 — Rōmaji como entrada: ler com a voz japonesa e responder digitando](31-romaji-como-entrada-ler-e-digitar.md)
- [ ] [32 — Escolher o trecho de arquivos externos: TXT, MD, SRT e VTT](32-escolher-o-trecho-de-arquivos-externos-txt.md)
- [ ] [33 — Escolher o trecho de arquivos externos: EPUB e PDF](33-escolher-o-trecho-de-arquivos-externos-epub.md)
- [ ] [34 — Materiais com origem (1/3): base comum, letras de música, poema e meu texto](34-materiais-com-origem-1-3-base-e-letras-de-musica.md)
- [ ] [35 — Materiais com origem (2/3): livro, filme, série, vídeo e discurso](35-materiais-com-origem-2-3-livro-filme-serie-e-video.md)
- [ ] [36 — Materiais com origem (3/3): tradução lado a lado, completar o texto, estrofes e anotações](36-materiais-com-origem-3-3-traducao-completar-e-estrofes.md)
- [ ] [37 — Coreano: romanização na leitura, nas letras e na entrada](37-coreano-romanizacao-na-leitura-nas-letras-e-na-entrada.md)
- [ ] [38 — Prova de conceito das vozes em outros idiomas (TTS)](38-prova-de-conceito-das-vozes-em-outros.md)
- [ ] [39 — Vozes em outros idiomas: integrar o que foi aprovado ou encerrar](39-vozes-em-outros-idiomas-integrar-o-que.md)
- [ ] [40 — Redesign de layout (UI/UX)](40-redesign-de-layout-ui-ux.md)
- [ ] [41 — Revisão final de arquitetura e qualidade do código](41-revisao-final-de-arquitetura-e-qualidade-do.md)
- [ ] [42 — Validação manual em aparelhos e leitores reais](42-validacao-manual-em-aparelhos-e-leitores-reais.md)
- [ ] [43 — Rebrand para LLBY e formato final (1/2 do lançamento 4.0.0)](43-rebrand-para-llby-e-formato-final.md)
- [ ] [44 — Remover a leitura de formatos antigos (2/2 do lançamento 4.0.0)](44-remover-a-leitura-de-formatos-antigos.md)
- [ ] [45 — Documentação técnica (1/2): estrutura, inglês e migração de docs/](45-documentacao-tecnica-1-2-estrutura-ingles-e.md)
- [ ] [46 — Documentação técnica (2/2): português, espanhol e teste das três pastas](46-documentacao-tecnica-2-2-portugues-espanhol-e.md)
- [ ] [47 — READMEs em três idiomas e histórico do projeto](47-readmes-em-tres-idiomas-e-historico-do.md)
- [ ] [48 — Guia de uso (1/2): conteúdo-fonte e geração do PDF e do EPUB](48-guia-de-uso-1-2-conteudo-fonte.md)
- [ ] [49 — Guia de uso (2/2): 8 idiomas e botão no topo](49-guia-de-uso-2-2-8-idiomas.md)
- [ ] [50 — Dois vídeos demonstrativos (desktop e celular)](50-dois-videos-demonstrativos-desktop-e-celular.md)
- [ ] [51 — App instalado pelo navegador: instalação, arquivos e aviso de versão nova](51-app-instalado-pelo-navegador-instalacao-arquivos-e.md)
- [ ] [52 — Revisão final da documentação, arquivos do guia e fechamento do plano](52-revisao-final-da-documentacao-arquivos-do-guia.md)
- [ ] [53 — Abertura da rodada de extensões: conferir o plano e as regras das lojas](53-abertura-da-rodada-de-extensoes-conferir-o.md)
- [ ] [54 — Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML](54-base-comum-porta-de-plataforma-e-empacotamento.md)
- [ ] [55 — Base comum (2/2): lembretes por calendário (.ics) e página de privacidade](55-base-comum-calendario-ics-e-privacidade.md)
- [ ] [56 — Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag](56-extensao-pacote-mv3-e-lancamento-por-tag.md)
- [ ] [57 — Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"](57-extensao-janela-rapida-painel-lateral-e-selecao.md)
- [ ] [58 — Extensão (3/4): agenda opcional, alarmes e notificações](58-extensao-agenda-alarmes-e-notificacoes.md)
- [ ] [59 — Extensão (4/4): avisos, lojas e lançamento](59-extensao-avisos-lojas-e-lancamento.md)
- [ ] [60 — Validação cruzada (site e extensões) e fechamento da rodada](60-validacao-cruzada-e-fechamento-da-rodada-de-extensoes.md)
- [ ] [61 — Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões](61-abertura-da-rodada-de-aprendizagem-conferir-o.md)
- [ ] [62 — Contrato dos formatos: JSON Schema e arquivos de referência congelados](62-contrato-dos-formatos-json-schema-e-arquivos.md)
- [ ] [63 — Tipos em JSDoc conferidos pelo TypeScript, sem build](63-tipos-em-jsdoc-conferidos-pelo-typescript-sem.md)
- [ ] [64 — Histórico de revisões por lição: campo opcional e funções puras](64-historico-de-revisoes-por-licao-campo-opcional.md)
- [ ] [65 — Estatísticas de estudo no app, no PDF e no EPUB](65-estatisticas-de-estudo-no-app-no-pdf.md)
- [ ] [66 — Prova de conceito do FSRS (isolada)](66-prova-de-conceito-do-fsrs-isolada.md)
- [ ] [67 — Revisão adaptativa: integrar o FSRS como opção ou encerrar](67-revisao-adaptativa-integrar-o-fsrs-como-opcao.md)
- [ ] [68 — Glossário do Caderno (1/2): função pura e tela](68-glossario-do-caderno-1-2-funcao-pura.md)
- [ ] [69 — Glossário do Caderno (2/2): PDF, EPUB e TSV](69-glossario-do-caderno-2-2-pdf-epub.md)
- [ ] [70 — Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material](70-materiais-com-origem-colecoes-indice-por-tema-e-referencia.md)
- [ ] [71 — Jardim de lições no painel do Caderno](71-jardim-de-licoes-no-painel-do-caderno.md)
- [ ] [72 — Estilo do Caderno e "Por que estou estudando"](72-estilo-do-caderno-e-por-que-estou-estudando.md)
- [ ] [73 — Lição para mandar a alguém](73-licao-para-mandar-a-alguem.md)
- [ ] [74 — Escrever com as palavras novas](74-escrever-com-as-palavras-novas.md)
- [ ] [75 — Gravar a própria voz e comparar no shadowing](75-gravar-a-propria-voz-e-comparar-no.md)
- [ ] [76 — "Ouvir e lembrar": revisão por áudio em Palavras e Frases](76-ouvir-e-lembrar-revisao-por-audio-em.md)
- [ ] [77 — Capturar expressões no leitor sem interromper a leitura](77-capturar-expressoes-no-leitor-sem-interromper-a.md)
- [ ] [78 — Validação em aparelhos reais e fechamento da rodada](78-validacao-em-aparelhos-reais-e-fechamento-da.md)
