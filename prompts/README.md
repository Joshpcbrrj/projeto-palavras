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
3. **Nomes que mudaram:** desde o Prompt 16, os identificadores estão em inglês ([nomes.md](nomes.md)); depois do Prompt 42, os campos dos formatos também. Se o prompt citar um nome que não existe mais, usar o equivalente atual e registrar no relatório; sem equivalente claro, perguntar.
4. **Plano antes de editar:** plano curto (arquivos, riscos, testes, versão) e aguardar aprovação. "Aguardar aprovação" e "decidir com o dono do projeto" são paradas obrigatórias.
5. **Escopo:** fazer só o que o prompt pede. Nada de uma rodada antes de a anterior fechar (extensões a partir do 52, aprendizagem a partir do 60). Melhorias fora do escopo vão para o relatório.
6. **Regras de todo PR** (`CLAUDE.md`): branch nova a partir da `main` (exceção: 42 e 43, contra `release/4.0.0`); versão nova em `package.json`, `package-lock.json`, `js/config.js` e `sw.js`, com entrada no CHANGELOG; arquivos novos de `js/` e `css/` em `ARQUIVOS_APP`; textos novos nos 8 idiomas, com teste; PDF e EPUB juntos; CSP atualizada quando mudar CDN, API ou script; documentação técnica e formato atualizados; nada de telemetria, de dados guardados no site ou de promessa de uso offline.
7. **Testes:** os dois lados de cada condição; a cobertura não cai; fluxo novo de tela ganha teste de ponta a ponta a partir do Prompt 18. Defeito antigo encontrado vira PR `fix/...` próprio, salvo se bloquear o prompt.
8. **Pronto quando:** `npm run check` passa; a validação manual foi feita ou ficou registrada como pendente; o plano marca `[x]` só o que foi comprovado; a caixa "Feito" do arquivo do prompt está marcada; o PR foi aberto com o template. Não fazer push nem criar tag sem autorização.
9. **Relatório final:** o que foi feito, arquivos, testes (com números), pendências, decisões, riscos e o que o próximo prompt precisa saber.

## Ordem

Rodada atual: 14 a 51. Extensões: 52 a 59 ([PLANO-EXTENSOES.md](../PLANO-EXTENSOES.md)). Aprendizagem: 60 a 73 ([PLANO-APRENDIZAGEM.md](../PLANO-APRENDIZAGEM.md)).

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
- [ ] [37 — Prova de conceito das vozes em outros idiomas (TTS)](37-prova-de-conceito-das-vozes-em-outros.md)
- [ ] [38 — Vozes em outros idiomas: integrar o que foi aprovado ou encerrar](38-vozes-em-outros-idiomas-integrar-o-que.md)
- [ ] [39 — Redesign de layout (UI/UX)](39-redesign-de-layout-ui-ux.md)
- [ ] [40 — Revisão final de arquitetura e qualidade do código](40-revisao-final-de-arquitetura-e-qualidade-do.md)
- [ ] [41 — Validação manual em aparelhos e leitores reais](41-validacao-manual-em-aparelhos-e-leitores-reais.md)
- [ ] [42 — Rebrand para LLBY e formato final (1/2 do lançamento 4.0.0)](42-rebrand-para-llby-e-formato-final.md)
- [ ] [43 — Remover a leitura de formatos antigos (2/2 do lançamento 4.0.0)](43-remover-a-leitura-de-formatos-antigos.md)
- [ ] [44 — Documentação técnica (1/2): estrutura, inglês e migração de docs/](44-documentacao-tecnica-1-2-estrutura-ingles-e.md)
- [ ] [45 — Documentação técnica (2/2): português, espanhol e teste das três pastas](45-documentacao-tecnica-2-2-portugues-espanhol-e.md)
- [ ] [46 — READMEs em três idiomas e histórico do projeto](46-readmes-em-tres-idiomas-e-historico-do.md)
- [ ] [47 — Guia de uso (1/2): conteúdo-fonte e geração do PDF e do EPUB](47-guia-de-uso-1-2-conteudo-fonte.md)
- [ ] [48 — Guia de uso (2/2): 8 idiomas e botão no topo](48-guia-de-uso-2-2-8-idiomas.md)
- [ ] [49 — Dois vídeos demonstrativos (desktop e celular)](49-dois-videos-demonstrativos-desktop-e-celular.md)
- [ ] [50 — App instalado pelo navegador: instalação, arquivos e aviso de versão nova](50-app-instalado-pelo-navegador-instalacao-arquivos-e.md)
- [ ] [51 — Revisão final da documentação, arquivos do guia e fechamento do plano](51-revisao-final-da-documentacao-arquivos-do-guia.md)
- [ ] [52 — Abertura da rodada de extensões: conferir o plano e as regras das lojas](52-abertura-da-rodada-de-extensoes-conferir-o.md)
- [ ] [53 — Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML](53-base-comum-porta-de-plataforma-e-empacotamento.md)
- [ ] [54 — Base comum (2/2): lembretes por calendário (.ics) e página de privacidade](54-base-comum-calendario-ics-e-privacidade.md)
- [ ] [55 — Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag](55-extensao-pacote-mv3-e-lancamento-por-tag.md)
- [ ] [56 — Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"](56-extensao-janela-rapida-painel-lateral-e-selecao.md)
- [ ] [57 — Extensão (3/4): agenda opcional, alarmes e notificações](57-extensao-agenda-alarmes-e-notificacoes.md)
- [ ] [58 — Extensão (4/4): avisos, lojas e lançamento](58-extensao-avisos-lojas-e-lancamento.md)
- [ ] [59 — Validação cruzada (site e extensões) e fechamento da rodada](59-validacao-cruzada-e-fechamento-da-rodada-de-extensoes.md)
- [ ] [60 — Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões](60-abertura-da-rodada-de-aprendizagem-conferir-o.md)
- [ ] [61 — Contrato dos formatos: JSON Schema e arquivos de referência congelados](61-contrato-dos-formatos-json-schema-e-arquivos.md)
- [ ] [62 — Tipos em JSDoc conferidos pelo TypeScript, sem build](62-tipos-em-jsdoc-conferidos-pelo-typescript-sem.md)
- [ ] [63 — Histórico de revisões por lição: campo opcional e funções puras](63-historico-de-revisoes-por-licao-campo-opcional.md)
- [ ] [64 — Estatísticas de estudo no app, no PDF e no EPUB](64-estatisticas-de-estudo-no-app-no-pdf.md)
- [ ] [65 — Prova de conceito do FSRS (isolada)](65-prova-de-conceito-do-fsrs-isolada.md)
- [ ] [66 — Revisão adaptativa: integrar o FSRS como opção ou encerrar](66-revisao-adaptativa-integrar-o-fsrs-como-opcao.md)
- [ ] [67 — Glossário do Caderno (1/2): função pura e tela](67-glossario-do-caderno-1-2-funcao-pura.md)
- [ ] [68 — Glossário do Caderno (2/2): PDF, EPUB e TSV](68-glossario-do-caderno-2-2-pdf-epub.md)
- [ ] [69 — Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material](69-materiais-com-origem-colecoes-indice-por-tema-e-referencia.md)
- [ ] [70 — Gravar a própria voz e comparar no shadowing](70-gravar-a-propria-voz-e-comparar-no.md)
- [ ] [71 — "Ouvir e lembrar": revisão por áudio em Palavras e Frases](71-ouvir-e-lembrar-revisao-por-audio-em.md)
- [ ] [72 — Capturar expressões no leitor sem interromper a leitura](72-capturar-expressoes-no-leitor-sem-interromper-a.md)
- [ ] [73 — Validação em aparelhos reais e fechamento da rodada](73-validacao-em-aparelhos-reais-e-fechamento-da.md)
