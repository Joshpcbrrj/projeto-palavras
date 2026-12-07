# CLAUDE.md — Aprendendo Palavras

"Aprendendo Palavras" é o nome atual; o app passa a se chamar SkillHNotes no rebrand (Prompt 46). Os prompts já usam SkillHNotes. PWA estático de estudo de palavras, frases e textos com áudio. Sem backend, sem conta e sem etapa de build. O conteúdo do usuário nunca sai do navegador. Documentação completa: `README.md`, `CONTRIBUTING.md`, `PLANO-DE-MELHORIAS.md`, `DECISOES.md`, `PLANO-EXTENSOES.md`, `PLANO-APRENDIZAGEM.md`, `prompts/README.md`, `prompts/planejamento/README.md`, `docs/ARQUITETURA.md` e os formatos em `docs/` (`FORMATO-PDF.md`, `FORMATO-EPUB.md`, `FORMATO-CADERNO.md` e `FORMATO-PROGRESSO.md`).

O GitHub Pages publica a raiz da `main` direto, sem etapa de deploy: tudo o que entra na `main` vai para o site.

## Filosofia (Decisão 37)

O app é feito com carinho para a comunidade, e o material de cada pessoa é único e pessoal. Toda proposta, prompt ou PR segue estes princípios:

- **Educação:** cada funcionalidade precisa ajudar a aprender. Gratuito e aberto.
- **Estilo:** o material tem a cara de quem estuda, e os arquivos gerados (PDF, EPUB e Caderno) são feitos com cuidado.
- **Liberdade:** sem conta, sem anúncios, sem rastreio. O conteúdo não sai do navegador, os arquivos pertencem à pessoa e o app não busca conteúdo de terceiros por ela.
- **Para todas as culturas (Decisão 41):** idiomas e tradições de todos os povos, com o mesmo tratamento. Todo texto falado em escrita não latina mostra a forma latina em cima (Prompt 39). Idiomas escritos da direita para a esquerda ficam fora do projeto.

Na dúvida entre duas soluções, escolher a que deixa o material mais pessoal e a pessoa mais livre.

## Comandos

- `npm run dev`: servidor local (Vite) em http://localhost:5173.
- `npm test`: testes com Vitest (`tests/`).
- `npm run check`: lint, formatação e testes. É a validação padrão antes de qualquer commit ou PR.
- `npm run test:coverage`: testes com cobertura. A CI exige 95%.
- `npm run format` e `npm run lint:fix`: correções automáticas.
- Node.js 22 ou superior. O hook de pre-commit (Husky) roda `lint-staged` e `npm test`.

## Convenções de código

- ES modules nativos, com caminhos relativos e extensão `.js` nos imports.
- Nomes de funções, variáveis e arquivos em português, seguindo o código atual (`extrairPalavras`, `StudySession`). A troca para inglês foi aprovada (Fase Q do plano) e acontece no Prompt 16 (Decisão 34), sem mudar os formatos. Até lá, nomes novos continuam em português; depois dele, em inglês (tabela em `prompts/nomes.md`).
- Montar HTML com a template tag `html` de `js/core/dom.js`. Nunca montar HTML concatenando conteúdo do usuário.
- Lógica fora de `js/screens/`, para ser testável sem DOM.
- Estilos usando os tokens de `css/base.css` (`--superficie`, `--texto`, `--primaria`), para o tema escuro funcionar.
- Bibliotecas externas: versão fixa na URL em `js/config.js` (objeto `CDN`).

## Regras que todo PR precisa respeitar

- **Arquivos novos em `js/` ou `css/`:** adicionar à lista `ARQUIVOS_APP` do `sw.js`. Um teste verifica isso.
- **Versão em todo PR:** mudar o número em `package.json` (e no `package-lock.json`, nas duas linhas da versão do projeto), `js/config.js` (`APP.versao`) e `sw.js` (`VERSAO`), com a entrada no `CHANGELOG.md`. Funcionalidade sobe o segundo número, correção ou documentação o terceiro, mudança incompatível o primeiro. Sem isso, quem tem o app instalado não recebe a mudança. Um teste confere se os três são iguais.
- **Nova CDN, API ou mudança no script de tema do `index.html`:** atualizar a Content-Security-Policy do `index.html`. Um teste confere o hash e as origens.
- **Termo "Lição":** no Caderno, a interface, o PDF e o EPUB dizem "Lição" (Decisão 10). Os nomes internos continuam com "sessão" até o Prompt 16 (funções, como `incrementarSessao`) e até o rebrand no Prompt 46 (o campo `sessoes` do JSON e os arquivos `sessao-N.xhtml` do EPUB). Nos materiais avulsos, "sessão" continua no sentido do tempo de estudo ("Sessão encerrada").
- **Camadas do texto (Decisões 41 e 42):** em escrita não latina, a forma latina vai em cima; a tradução vai sempre embaixo de cada linha, em sombra, nunca no fim nem em outra coluna. A tela tem botões para ligar e desligar cada camada, e o PDF e o EPUB seguem o mesmo layout, com as camadas escolhidas no download.
- **Intervalos de revisão:** usar `ETAPAS_REVISAO` de `js/config.js` (`[1, 3, 7, 14, 30, 60]`). Não criar outra escada.
- **Formatos (PDF, EPUB, Caderno e progresso em JSON):** mudança incompatível exige nova versão do marcador, sem leitura da versão anterior nem migração (até o formato final; depois, vale o Prompt 65, no Plano de trabalho). Não criar camada de compatibilidade nem estender `js/pdf/legacy.js`. O Caderno está na v1, e a janela de mudanças fechou na 3.23.0 (Prompt 12): daqui em diante, só campos opcionais. O rebrand (Prompt 46) leva o Caderno para a v2, e os Cadernos v1, gerados pelo app 3.x, deixam de abrir (o app e o CHANGELOG avisam antes). Ver os `docs/FORMATO-*.md`.
- **Versão nova do Caderno:** a revisão e o Gerenciar geram a versão nova uma vez por download, a partir da versão do arquivo enviado, com uma função única (`novaVersaoCaderno`, quando existir). As operações em memória não mexem em `versaoConteudo`.
- **Termos da revisão:** "Entendi" e "Revisar" para os itens; "Lembrei" e "Preciso rever" para a lição inteira. Não usar "fácil" e "difícil".
- **PDF e EPUB andam juntos:** o que um faz (exportar, reabrir, Caderno, gerenciar), o outro também faz, no mesmo PR.
- **Textos novos da interface:** nos 8 idiomas de `IDIOMAS_INTERFACE`, com teste.
- **Dados do usuário:** nada de telemetria, nem salvar conteúdo ou progresso no site. Progresso só existe em arquivos que a pessoa baixa.
- **Offline:** não prometer funcionamento offline da aplicação nem do TTS. O site é online-first.
- **Documentação:** atualizar `docs/ARQUITETURA.md` e o formato correspondente quando mudar dados, arquivos exportados ou arquitetura. Na etapa de documentação técnica, esses arquivos passam para `docs/en/` (fonte), `docs/pt-BR/` e `docs/es/`, e cada mudança atualiza os três idiomas no mesmo PR.

## Fluxo de trabalho

- Criar branch a partir de `main` (ex.: `feat/export-epub`, `fix/...`, `docs/...`). Nunca commitar direto em `main`.
- Commits com mensagem curta no padrão `tipo: descrição` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`).
- Abrir PR preenchendo `.github/PULL_REQUEST_TEMPLATE.md`.
- Não fazer `push` sem autorização explícita.
- Antes de considerar uma tarefa concluída: `npm run check` passando, testes novos para o comportamento novo e verificação de que as funcionalidades anteriores continuam funcionando.

## Plano de trabalho

- **Prompts e decisões (Decisão 34):** o repositório é a única fonte. Cada prompt é um arquivo em `prompts/` (o número é a ordem de execução; contrato de execução e lista em `prompts/README.md`), e as decisões ficam em `DECISOES.md`. Para executar: `Execute o prompt prompts/NN-nome.md`. O PR de cada prompt marca a caixa "Feito" do próprio arquivo. O Notion guarda só a lista de conferência do dono do projeto.
- **Nova visão (Decisão 48):** antes do Prompt 14, a rodada de planejamento em `prompts/planejamento/` (01 a 04; o ciclo 05 depois de cada etapa), em desenvolvimento iterativo: detalhar só as próximas etapas e atualizar o `PLANO-EVOLUCAO.md` (criado no planejamento 03) a cada ciclo. Os documentos em `prompts/planejamento/contexto/` são propostas, não requisitos; até virarem decisão, valem as regras deste arquivo.
- **Lançamento 4.0.0:** os Prompts 46 (rebrand e formato final) e 47 (remover a leitura dos formatos antigos) abrem PR contra a branch `release/4.0.0`, que vai para a `main` num PR só.
- O SkillHNotes é só para o navegador: site, site instalado (Prompt 54) e extensões. Não há app de computador (Decisão 34) nem app para celular neste projeto.
- `PLANO-EXTENSOES.md` é o plano da próxima rodada: extensões para Chrome, Edge e Firefox (Prompts 56 a 63). Não implementar nada dele antes de o Prompt 55 estar mesclado.
- `PLANO-APRENDIZAGEM.md` é o plano da rodada seguinte: melhorias de aprendizagem a partir de uma análise externa (Prompts 64 a 89, Decisão 33; os Prompts 73 a 85 vêm das Decisões 38, 39, 43 e 45). Não implementar nada dele antes de o Prompt 63 estar mesclado. Até o Prompt 64, vale a regra atual de formatos (sem migração); a leitura da versão anterior do Caderno e do progresso só entra a partir do formato final, pelo Prompt 65.
- Seguir `PLANO-DE-MELHORIAS.md`. Marcar `[x]` só o que foi comprovado por teste ou verificação; itens que dependem de aparelhos reais ou de decisão continuam `[ ]`.
- Não avançar para uma fase sem confirmar as pré-condições descritas no próprio plano.
- Antes de editar arquivos, apresentar um plano curto e aguardar aprovação, salvo instrução contrária explícita.
