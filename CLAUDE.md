# Instruções do projeto — Aprendendo Palavras

## Instruções compartilhadas entre Claude e Codex

Edite as regras do projeto em `CLAUDE.md`, execute `npm run instructions:sync` e inclua `CLAUDE.md` e `AGENTS.md` no mesmo commit. Os dois arquivos devem ser idênticos. O pre-commit sincroniza a cópia quando a fonte está totalmente preparada e a cópia está intacta. Se houver edições próprias em `AGENTS.md`, incorpore-as primeiro à fonte. A sincronização manual substitui a cópia. O `npm run check` verifica a igualdade sem alterar os arquivos.

"Aprendendo Palavras" é o nome atual; o app passa a se chamar SkillHNotes no rebrand (Prompt 46), no lançamento 4.0.0, que se apresenta como "SkillHNotes 1.0" (Decisão 52). Os prompts já usam SkillHNotes. PWA estático de estudo de palavras, frases e textos com áudio, que passa a servir também para guardar e organizar o que a pessoa aprende (Decisão 50). Sem backend, sem conta e sem etapa de build. O conteúdo do usuário nunca sai do navegador. Documentação completa: `README.md`, `CONTRIBUTING.md`, `PLANO-DE-MELHORIAS.md`, `DECISOES.md`, `PLANO-EVOLUCAO.md` (princípios, arquitetura, modelo de dados e direção visual da nova visão), `PLANO-EXTENSOES.md`, `PLANO-APRENDIZAGEM.md`, `prompts/README.md`, `prompts/planejamento/README.md`, `docs/ARQUITETURA.md`, `docs/FILOSOFIA-DO-APP.md` (as ideias e as referências do app) e os formatos em `docs/` (`FORMATO-PDF.md`, `FORMATO-EPUB.md`, `FORMATO-CADERNO.md` e `FORMATO-PROGRESSO.md`).

O GitHub Pages publica a raiz da `main` direto, sem etapa de deploy: tudo o que entra na `main` vai para o site.

## Filosofia (Decisão 37)

O app é feito com carinho para a comunidade, e o material de cada pessoa é único e pessoal. Toda proposta, prompt ou PR segue estes princípios:

- **Educação:** cada funcionalidade precisa ajudar a aprender. Gratuito e aberto.
- **Estilo:** o material tem a cara de quem estuda, e os arquivos gerados (PDF, EPUB e Caderno) são feitos com cuidado.
- **Liberdade:** sem conta, sem anúncios, sem rastreio. O conteúdo não sai do navegador, os arquivos pertencem à pessoa e o app não busca conteúdo de terceiros por ela.
- **Para todas as culturas (Decisão 41):** idiomas e tradições de todos os povos, com o mesmo tratamento. Todo texto falado em escrita não latina mostra a forma latina em cima (Prompt 39). Idiomas escritos da direita para a esquerda ficam fora do projeto.

Na dúvida entre duas soluções, escolher a que deixa o material mais pessoal e a pessoa mais livre. O app serve para estudar e para guardar e organizar o que se aprende: muitos Cadernos são de recordação, sem revisão (Decisões 50 e 53). A história das ideias e as referências ficam em `docs/FILOSOFIA-DO-APP.md` (Decisão 63).

## Comandos

- `npm run dev`: servidor local (Vite) em http://localhost:5173.
- `npm test`: testes com Vitest (`tests/`).
- `npm run check`: lint, formatação e testes com cobertura. É a validação padrão antes de qualquer commit ou PR.
- `npm run test:coverage`: testes com cobertura. A CI exige 98% em instruções e linhas, 97% em funções e ramificações, e 100% em `js/study/` e `js/pdf/format.js`.
- Teste que importa o pacote `jsdom` direto roda fora da VM (pool `threads`): no Node 22, dentro da VM, ele falha com "SyntaxError: Unexpected token 'export'" (`@exodus/bytes`), só na CI. O `vitest.config.js` detecta esses arquivos pelo `import … from 'jsdom'`, e `tests/vitest-config.test.js` confere. Para conferir no Node 22: `npx -y -p node@22 node node_modules/vitest/vitest.mjs run tests/<arquivo>.test.js` (ver CONTRIBUTING.md, "Testes que usam o jsdom direto").
- CI de cada PR (Prompt 17): lint, formatação e testes no Node 22 e no 24; Codecov com meta de 100% das linhas novas e o total sem cair mais que 0,5 ponto (`codecov.yml`); CodeQL (workflow próprio, `codeql.yml`); revisão de dependências (falha em vulnerabilidade alta ou crítica); actionlint nos workflows.
- `npm run test:e2e`: testes de ponta a ponta com o Playwright (`e2e/`) no Chromium, no Firefox e no WebKit, no computador e no celular, com o axe em cada tela (Prompt 18). Na primeira vez: `npx playwright install chromium firefox webkit`.
- "Ponta a ponta" que falha só na CI (em geral, no WebKit, mais lento) e repete na nova tentativa é corrida real no app, não instabilidade: baixar o relatório do job (`gh run download <run> -n relatorio-ponta-a-ponta-<navegador>`), ver a captura, reproduzir com teste unitário de geração lenta e corrigir no app. Não aumentar tempo limite nem tentativas. Antes do PR que mexe numa tela, rodar o arquivo dela com `--project=webkit --repeat-each=5` (CONTRIBUTING.md, "Quando o Ponta a ponta falha só na CI").
- `npm run epubcheck`: gera os EPUBs de exemplo (`scripts/generate-sample-epubs.js`) e os valida com o EPUBCheck em versão e hash fixos (precisa de Java). Substitui a validação à mão pedida nos prompts do Caderno.
- CI de cada PR (Prompt 18): também os jobs "Ponta a ponta" (um por navegador) e "EPUBCheck".
- `npm run format` e `npm run lint:fix`: correções automáticas.
- Node.js 22 ou superior. O hook de pre-commit (Husky) roda o `lint-staged`: ESLint, Prettier e `vitest related --run` (só os testes ligados aos arquivos alterados).

## Convenções de código

- ES modules nativos, com caminhos relativos e extensão `.js` nos imports.
- Nomes de funções, variáveis, arquivos, classes de CSS, ids e atributos `data-*` em inglês (`extractWords`, `StudySession`, `notebook-files.js`), desde o Prompt 16 (Decisão 34). Os prompts foram escritos com os nomes antigos, em português: a tabela "antigo → novo" está em `prompts/nomes.md`. Continuam em português o que faz parte dos formatos (campos do JSON, marcadores e classes do PDF e do EPUB), as chaves de tradução (o texto em português), os textos da interface e as variáveis de CSS (`--superficie`, `--texto`, `--primaria`).
- Montar HTML com a template tag `html` de `js/core/dom.js`. Nunca montar HTML concatenando conteúdo do usuário.
- Lógica fora de `js/screens/`, para ser testável sem DOM.
- Estilos usando os tokens de `css/base.css` (`--superficie`, `--texto`, `--primaria`), para o tema escuro funcionar.
- Bibliotecas externas: versão fixa na URL em `js/config.js` (objeto `CDN`), com a mesma versão exata nas devDependencies ou na lista sem par do teste, e o hash em `CDN_INTEGRITY` para as carregadas por `<script>`.

## Regras que todo PR precisa respeitar

- **Fluxo novo de tela:** ganha um teste de ponta a ponta em `e2e/` no mesmo PR. Violação de acessibilidade que não der para corrigir no PR vai para `ACCESSIBILITY_EXCEPTIONS` (`e2e/support.js`) e para o G2 do plano, nunca desligada em silêncio.
- **Arquivos novos em `js/` ou `css/`:** adicionar à lista `APP_FILES` do `sw.js`. Um teste verifica isso.
- **Versão quando o app muda (Decisão 62):** o PR que muda um arquivo publicado do app (`index.html`, `manifest.json`, `sw.js` ou qualquer arquivo de `APP_FILES`) muda o número em `package.json` (e no `package-lock.json`, nas duas linhas da versão do projeto), `js/config.js` (`APP.versao`) e `sw.js` (`VERSION`), com a entrada no `CHANGELOG.md`. Funcionalidade sobe o segundo número, correção ou documentação o terceiro, mudança incompatível o primeiro. Sem isso, quem tem o app instalado não recebe a mudança. Um teste confere se os três são iguais. O PR só de documentação ou de prompts não sobe a versão: escreve a entrada na seção "Não lançado" do CHANGELOG, e o próximo PR que mudar o app leva essas entradas para a versão dele.
- **Nova CDN, API ou mudança no script de tema do `index.html`:** atualizar a Content-Security-Policy do `index.html`. Um teste confere o hash e as origens.
- **Termo "Lição" → "Conteúdo" (Decisão 80):** a Decisão 80 troca "Lição" por "Conteúdo" (no livro: "Título: …" e "Tipo: …", com a Nota de cada conteúdo embaixo). Até a etapa que a implementar, vale o texto abaixo. No Caderno, a interface, o PDF e o EPUB dizem "Lição" (Decisão 10). Desde o Prompt 16, as funções usam "lesson" (`appendLesson`, `editLesson`). O campo `sessoes` do JSON e os arquivos `sessao-N.xhtml` do EPUB continuam até o rebrand no Prompt 46. Nos materiais avulsos, "sessão" continua no sentido do tempo de estudo ("Sessão encerrada").
- **Camadas do texto (Decisões 41 e 42):** em escrita não latina, a forma latina vai em cima; a tradução vai sempre embaixo de cada linha, em sombra, nunca no fim nem em outra coluna. A tela tem botões para ligar e desligar cada camada, e o PDF e o EPUB seguem o mesmo layout, com as camadas escolhidas no download.
- **Intervalos de revisão:** usar `REVIEW_STEPS` de `js/config.js` (`[1, 3, 7, 14, 30, 60]`). Não criar outra escada. O modo de revisão de cada Caderno (escada, intervalo fixo de 1 a 360 dias ou nenhum) e a opção "Estudar esta lição" seguem a Decisão 53 até a E17. Na E17 vale a independência da Decisão 79. Em qualquer caso, só as lições marcadas entram na revisão, na fila e no jardim.
- **Formatos (PDF, EPUB, Caderno e progresso em JSON):** mudança incompatível exige nova versão do marcador, sem leitura da versão anterior nem migração (até o formato final; depois, vale o Prompt 65, no Plano de trabalho). Não criar camada de compatibilidade nem estender `js/pdf/legacy.js`. O Caderno está na v1, e a janela de mudanças fechou na 3.23.0 (Prompt 12): daqui em diante, só campos opcionais. O rebrand (Prompt 46) leva o Caderno para a v2, e os Cadernos v1, gerados pelo app 3.x, são convertidos por uma função pura, com arquivos de referência (Decisão 51; o Prompt 65 vem antes do 46). Os PDFs, EPUBs e JSONs de progresso avulsos da versão 3 deixam de abrir (o app e o CHANGELOG avisam antes). Ver os `docs/FORMATO-*.md`.
- **Versão nova do Caderno:** a revisão e o Gerenciar geram a versão nova uma vez por download, a partir da versão do arquivo enviado, com uma função única (`newNotebookVersion`, em `js/study/lesson-review.js`). As operações em memória não mexem em `versaoConteudo`.
- **Termos da revisão:** "Entendi" e "Revisar" para os itens; "Lembrei" e "Preciso rever" para a lição inteira. Não usar "fácil" e "difícil".
- **PDF e EPUB andam juntos:** o que um faz (exportar, reabrir, Caderno, gerenciar), o outro também faz, no mesmo PR.
- **Textos novos da interface:** nos 8 idiomas de `UI_LANGUAGES`, com teste. O código escreve o texto em português; a tradução entra no catálogo de cada idioma em `js/i18n/` (`en-US.js` e os outros), com o texto em português como chave.
- **Diálogos:** abrir sempre com `openDialog` (ou `escolher` e `confirmar`), de `js/ui/dialog.js`. Um teste recusa outro arquivo que crie um `<dialog>`.
- **Tela inicial (Decisão 74):** organizada pelo Caderno, de cima para baixo: a faixa "Manual do app" no topo, com "Ver na tela", "PDF" e "EPUB" sempre visíveis (o guia de uso, Prompts 51 e 52); Criar, Abrir e Editar Caderno; o calendário de revisões; os painéis "Lições" e "Abrir arquivo" (PDF, EPUB, SRT e TXT, que abrem o visualizador de arquivos); os atalhos por tipo, gerados do catálogo; o "Apoie" numa linha do rodapé. Textos, Frases e Palavras ficam na subpágina "Idiomas". Etapas E13 a E16; demos em `prompts/planejamento/saidas/`. Mudança de tela começa por uma demo em imagem aprovada pelo dono do projeto, e nenhum caminho existente se perde. **Layout aprovado a seguir (Decisão 80):** a parte de cima fica como está; embaixo, "Criar conteúdo" com um cartão por tipo (Idiomas, Documentação, Ler, Diário, Música e "Mais tipos") e "Continuar" (conteúdo salvo, Marcador, calendário); todo conteúdo nasce avulso, e o editor tem "Salvar avulso" e "Adicionar ao caderno". Demo em `prompts/planejamento/saidas/fluxo-por-conteudo-demo.png`. Cada editor (Documentação no estilo do Joplin com atalhos e "/", Música com blocos, Diário, Ler começando pelo arquivo) é desenhado na própria etapa, com uma demo por tela em `prompts/planejamento/saidas/telas/`, e vive numa rota e num módulo próprios do `index.html`, não em outro HTML.
- **Dados do usuário:** nada de telemetria, nem salvar conteúdo ou progresso no site. Progresso só existe em arquivos que a pessoa baixa.
- **Sem rede (Decisão 54):** até o Prompt 54, não prometer funcionamento offline da aplicação nem do TTS. A partir dele, o app instalado promete funcionar sem rede, com os limites escritos (vozes online, Kokoro, tradução do navegador) e o teste do Prompt 18. Nada passa a ser guardado no navegador além do cache dos arquivos do app.
- **Documentação:** atualizar `docs/ARQUITETURA.md` e o formato correspondente quando mudar dados, arquivos exportados ou arquitetura. Na etapa de documentação técnica, esses arquivos passam para `docs/en/` (fonte), `docs/pt-BR/` e `docs/es/`, e cada mudança atualiza os três idiomas no mesmo PR.

## Fluxo de trabalho

- Antes de cada prompt e de cada parte, apresentar um único quadro de decisões. Para cada questão, indicar estado (confirmada, aberta ou adiada), evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite. Preservar as respostas e observações do dono. Só reabrir uma confirmação diante de conflito real ou evidência nova, identificando a divergência. Indicar o marco de retomada das adiadas e pedir decisão apenas sobre as abertas que bloqueiam o trabalho (Decisão 79).

- **Ao encerrar qualquer prompt**, informe o próximo passo, o nome do próximo prompt e termine com um bloco de texto contendo o comando exato para copiar na próxima sessão. Confira o caminho e a ordem vigente, inclusive partes e ciclos após o merge. Se faltar aprovação, validação ou merge, indique a condição antes do comando. Se a execução estiver incompleta, dê o comando de retomada do ponto pendente. Se a fila terminou, diga isso e ofereça um comando de revisão. Não execute o próximo prompt automaticamente.

- Criar branch a partir de `main` (ex.: `feat/export-epub`, `fix/...`, `docs/...`). Nunca commitar direto em `main`.
- Commits com mensagem curta no padrão `tipo: descrição` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`).
- Abrir PR preenchendo `.github/PULL_REQUEST_TEMPLATE.md`.
- Não fazer `push` sem autorização explícita.
- Antes de considerar uma tarefa concluída: `npm run check` passando, testes novos para o comportamento novo e verificação de que as funcionalidades anteriores continuam funcionando.

## Plano de trabalho

- **Prompts e decisões (Decisão 34):** o repositório é a única fonte. Cada prompt é um arquivo em `prompts/` (a posição na lista determina a ordem de execução; contrato de execução e lista em `prompts/README.md`), e as decisões ficam em `DECISOES.md`. Para executar: `Execute o prompt prompts/NN-nome.md`. O PR de cada prompt marca a caixa "Feito" do próprio arquivo e o move para `prompts/feitos/`, atualizando os links que apontavam para ele (lista "Ordem" do `prompts/README.md`, `DECISOES.md`, planejamento e outros prompts). O Notion guarda só a lista de conferência do dono do projeto.
- **Reorganização da fila (Decisão 80):** as questões que só o dono do projeto decide ficam em `prompts/decisoes/`, um arquivo por questão, e vêm antes de tudo na ordem. Depois das respostas, os prompts pendentes são reescritos sob o layout da Decisão 80 e renumerados em sequência direta (1, 2, 3…), com a tabela "número antigo → número novo" no `prompts/README.md`. Os feitos ficam em `prompts/feitos/` com os nomes de quando foram executados, e cada prompt concluído continua indo para lá. Renumerar só em momentos combinados, nunca no meio de uma etapa.
- **Nova visão (Decisão 48):** antes de retomar a fila, a rodada de planejamento em `prompts/planejamento/` (01 a 04 feitos em 10/12/2026; o ciclo 05 depois de cada etapa E), em desenvolvimento iterativo: detalhar só as próximas etapas e atualizar o `PLANO-EVOLUCAO.md` (criado no planejamento 03) a cada ciclo. Os documentos em `prompts/planejamento/contexto/` são propostas, não requisitos; até virarem decisão, valem as regras deste arquivo.
- **Ordem da fila (Decisões 49 e 79):** depois da E13 completa, E06, E07, E14 a E20, E04, E05, E08 e E09, com ciclo 05 após o merge de cada E completa. Na fila, a ordem é a posição na lista do `prompts/README.md`, em blocos (A base técnica, B Caderno e etapas E, C idiomas, D lançamento com o 65 antes do 46, E documentação, F extensões, G aprendizagem), e não o número. O Notion é atualizado a cada ciclo, só com autorização do dono do projeto.
- **Lançamento 4.0.0:** os Prompts 46 (rebrand e formato final) e 47 (remover a leitura dos formatos antigos) abrem PR contra a branch `release/4.0.0`, que vai para a `main` num PR só.
- O SkillHNotes é só para o navegador: site, site instalado (Prompt 54) e extensões. Não há app de computador (Decisão 34) nem app para celular neste projeto.
- `PLANO-EXTENSOES.md` é o plano da próxima rodada: extensões para Chrome, Edge e Firefox (Prompts 56 a 63). Não implementar nada dele antes de o Prompt 55 estar mesclado.
- `PLANO-APRENDIZAGEM.md` é o plano da rodada seguinte: melhorias de aprendizagem a partir de uma análise externa (Prompts 64 a 89, Decisão 33; os Prompts 73 a 85 vêm das Decisões 38, 39, 43 e 45). Não implementar nada dele antes de o Prompt 63 estar mesclado, salvo o Prompt 65, que vem antes do 46 (Decisão 49). A conversão do Caderno v1 entra na 4.0.0 (Decisão 51); depois do formato final, o Caderno e o progresso abrem também a versão imediatamente anterior.
- Seguir `PLANO-DE-MELHORIAS.md`. Marcar `[x]` só o que foi comprovado por teste ou verificação; itens que dependem de aparelhos reais ou de decisão continuam `[ ]`.
- Não avançar para uma fase sem confirmar as pré-condições descritas no próprio plano.
- Antes de editar arquivos, apresentar um plano curto e aguardar aprovação, salvo instrução contrária explícita.
