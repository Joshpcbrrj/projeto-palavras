# Instruções do projeto — Aprendendo Palavras

Claude e Codex seguem este núcleo comum. Prevalecem as [fontes normativas de cada regra](prompts/planejamento/saidas/estabilizacao-12c-fontes-e-leituras.md).

**Sincronização** — Edite só `CLAUDE.md`, rode `npm run instructions:sync` e inclua os dois arquivos no mesmo commit. Antes, incorpore à fonte edições de `AGENTS.md`, pois a sincronização manual sobrescreve a cópia. O pre-commit sincroniza se a fonte estiver toda preparada e a cópia intacta. `npm run check` confere a igualdade sem editar.

## Identidade e princípios

- "Aprendendo Palavras" vira SkillHNotes no rebrand (Prompt 32), no lançamento 4.0.0, apresentado como "SkillHNotes 1.0" (Decisão 52). PWA estático para estudar palavras, frases e textos com áudio e para guardar e organizar o que se aprende (Decisão 50). Sem backend, sem conta e sem build; os arquivos são tratados localmente, e as vozes online podem enviar o texto falado ao fornecedor (Decisão 89).
- Só navegador: site, site instalado (Prompt 40) e extensões; sem app de computador nem de celular (Decisão 34).
- O GitHub Pages publica a raiz da `main` direto: tudo o que entra na `main` vai para o site.
- Filosofia (Decisões 37 e 41; [FILOSOFIA-DO-APP](docs/FILOSOFIA-DO-APP.md)): **Educação** (cada funcionalidade ajuda a aprender; gratuito e aberto), **Estilo** (o material tem a cara de quem estuda; PDF, EPUB e Caderno feitos com cuidado), **Liberdade** (sem conta, anúncios ou rastreio; os arquivos são da pessoa; o app não busca conteúdo de terceiros por ela) e **Para todas as culturas** (forma latina em cima de toda escrita não latina; idiomas da direita para a esquerda ficam fora). Na dúvida, a solução que deixa o material mais pessoal e a pessoa mais livre. Muitos Cadernos são de recordação, sem revisão (Decisões 50 e 53).

## Proibições e aprovações

- Antes de editar arquivos, apresentar um plano curto e aguardar aprovação, salvo instrução contrária explícita. Decisões do dono uma por vez.
- Nunca commitar na `main`; branch nova a partir dela. Nada de `push`, tag ou publicação sem autorização explícita. O dono aprova e mescla.
- Sem telemetria; nada de conteúdo ou progresso salvo no site ou no navegador além do cache dos arquivos do app; progresso só em arquivos que a pessoa baixa (Decisão 33).
- Até o Prompt 40, não prometer uso sem rede do app nem da voz (Decisão 54).
- Voz: melhor qualidade por padrão; pedir autorização antes de falar com voz online ou de origem incerta; oferecer voz local, estudo sem áudio e cancelamento; a escolha vale só durante a visita ([consentimento de voz](docs/funcionalidades/voice-consent.md), Decisão 89).
- Nunca montar HTML concatenando conteúdo do usuário: usar a tag `html` de `js/core/dom.js`.
- Formatos: mudança incompatível só com nova versão do marcador, sem migração; não estender `js/files/legacy.js`; o Caderno v1 só ganha campos opcionais; nada da versão 3 abre na 4.0.0 (Decisão 97). Detalhes e exceções da Decisão 81 nos [`FORMATO-*`](docs/FORMATO-CADERNO.md).
- Falha de ponta a ponta só na CI: corrigir a corrida no app, sem aumentar prazo nem tentativas ([CONTRIBUTING](CONTRIBUTING.md#quando-o-ponta-a-ponta-falha-só-na-ci-em-geral-no-webkit)).
- Cartographer antes e depois de mudança estrutural, com mapas fora do projeto; sem publicar mapas nem delegar revisões sem autorização ([CONTRIBUTING](CONTRIBUTING.md#cartographer-e-revisões-estruturais)).
- Ao reduzir ou medir regras, nunca enfraquecer um controle para atingir uma meta (Decisão 96).

## Comandos essenciais

No Windows, Claude e Codex usam o [WSL2 com Ubuntu](CONTRIBUTING.md#testes-locais-no-wsl2) como padrão para testes locais. Trabalhe no sistema de arquivos Linux (neste ambiente, `~/projetos/projeto-SkillHNotes`). Execute npm, npx e gh como usuário comum, com Node.js e npm do Linux. Use sudo apenas para instalar dependências do sistema.

No WSL, mantenha as ferramentas de teste fora de diretórios de cache. Para instalar e executar os navegadores, defina `export PLAYWRIGHT_BROWSERS_PATH="$HOME/.local/share/ms-playwright"` no mesmo ambiente. Após atualizar o Playwright, rode `npx playwright install chromium firefox webkit` e confira as bibliotecas com `npx playwright install-deps --dry-run chromium firefox webkit`. Para o EPUBCheck, preserve a versão e a verificação SHA-256 de `scripts/epubcheck.js`. No WSL, `npm run epubcheck` instala e reutiliza a ferramenta em `~/.local/share/epubcheck/<versão>`.

Node.js 24+ (`.nvmrc`, Decisão 120). [`npm run doctor`](CONTRIBUTING.md#diagnóstico-do-ambiente) para diagnóstico local e [`npm run status:dev`](CONTRIBUTING.md#retomada-entre-sessões) para retomar o trabalho numa sessão nova. `npm run dev` (`http://localhost:5173`), `npm test`, `npm run check` (instruções, documentos, versão, lint, formatação, testes com cobertura e `test:patch`; obrigatório antes de commit ou PR), `npm run test:patch` e `npm run docs:impact` (depois de `git fetch origin main`; o primeiro sem nenhuma linha antes do push, o segundo com a seção "Documentation impact" do PR), `npm run test:e2e` (antes do push, só as telas mexidas, no Chromium: [rotina](CONTRIBUTING.md#antes-do-push)), `npm run test:e2e:changed`, `npm run epubcheck`, `npm run format` e `npm run lint:fix`. Cobertura, jsdom direto e pre-commit: [CONTRIBUTING, "Testes"](CONTRIBUTING.md#testes); checks da CI: ["Fluxo de trabalho"](CONTRIBUTING.md#fluxo-de-trabalho).

## Roteiro de leitura

Combinar todas as linhas que se aplicam.

| Condição                   | Ler                                                                                                                                                                                                                                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Execução de prompt         | Quadro único de decisões antes de cada prompt e parte (dispensado na mudança pequena sem decisão, Decisão 121), pelo [Contrato](prompts/CONTRATO.md) → [Ordem da fila](prompts/README.md#ordem) → [rodada de Estabilização](prompts/estabilizacao/README.md), se for dela → o arquivo do prompt                                     |
| Planejamento e conflitos   | [Decisões em vigor](DECISOES.md#decisões-em-vigor-por-tema) e só as citadas → [PLANO-EVOLUCAO](PLANO-EVOLUCAO.md) e planos pertinentes → [planejamento](prompts/planejamento/README.md) e [ciclo 05](prompts/planejamento/05-ciclo-validar-e-replanejar.md). Vale a regra mais restritiva; divergência com código ou decisão: parar |
| Comportamento ou estrutura | [FUNCIONALIDADES](docs/FUNCIONALIDADES.md) → página da funcionalidade → [ARQUITETURA](docs/ARQUITETURA.md) → [Cartographer](CONTRIBUTING.md#cartographer-e-revisões-estruturais)                                                                                                                                                    |
| Arquivos, revisão ou áudio | Página da funcionalidade → [Caderno](docs/FORMATO-CADERNO.md), [PDF](docs/FORMATO-PDF.md), [EPUB](docs/FORMATO-EPUB.md), [`.shn`](docs/FORMATO-SHN.md) ou [progresso](docs/FORMATO-PROGRESSO.md) e a matriz de preservação → decisões citadas (51, 81, 89, 97, 109)                                                                 |
| Interface                  | Página da tela → demo aprovada → [convenções](CONTRIBUTING.md#convenções-do-código) → [ponta a ponta](CONTRIBUTING.md#testes-de-ponta-a-ponta)                                                                                                                                                                                      |
| Contribuição e publicação  | [CONTRIBUTING](CONTRIBUTING.md) → [modelo do PR](.github/PULL_REQUEST_TEMPLATE.md) → [encerramento e pós-merge](prompts/CONTRATO.md#encerramento-e-conferência-após-o-merge)                                                                                                                                                        |

## Regras que todo PR precisa respeitar

Gatilho → fonte normativa. Convenções de código (ES modules, nomes em inglês com [nomes.md](prompts/nomes.md), tokens, CSS por camada, CDN com versão fixa e hash): [CONTRIBUTING](CONTRIBUTING.md#convenções-do-código).

- **Fluxo novo de tela** → ponta a ponta com axe no mesmo PR; exceção só em `ACCESSIBILITY_EXCEPTIONS` e no G2 ([CONTRIBUTING](CONTRIBUTING.md#testes-de-ponta-a-ponta)). A CI repete no WebKit os `e2e/` alterados; se a tela mudou e o teste não, `npm run test:e2e:changed -- <nome>`.
- **Arquivo novo em `js/` ou `css/`** → `APP_FILES` do `sw.js`.
- **Arquivo publicado do app muda** (`index.html`, `manifest.json`, `sw.js`, `APP_FILES`) → versão em `package.json`, nas duas linhas do `package-lock.json`, em `APP.versao` e em `VERSION`, com o CHANGELOG (`npm run version:plan` e `version:apply`); só documentação ou prompts → "Não lançado", sem versão ([CONTRIBUTING](CONTRIBUTING.md#changelog), Decisão 62).
- **Nova CDN, API ou script de tema** → Content-Security-Policy do `index.html`.
- **Textos da interface** → nos 8 idiomas de `UI_LANGUAGES`, chave em português; "Conteúdo" e "Texto", nunca "lição" em texto novo.
- **Diálogo** → só por `openDialog` (`js/ui/dialog.js`).
- **PDF ou EPUB** → os dois juntos, no mesmo PR, com `npm run epubcheck`.
- **Formato, Caderno, revisão ou camadas do texto** → `FORMATO-*` e a página da funcionalidade: `REVIEW_STEPS` sem outra escada, `newNotebookVersion` uma vez por download, "Entendi"/"Revisar" e "Lembrei"/"Preciso rever" (nunca "fácil"), forma latina em cima e tradução embaixo, nunca em outra coluna; um botão por camada, e o PDF e o EPUB com as camadas escolhidas no download (Decisões 41, 42 e 81h).
- **Tela inicial ou editor** → demo em imagem aprovada antes; nenhum caminho se perde; editor em rota e módulo próprios ([tela inicial](docs/funcionalidades/home-screen.md), Decisões 74, 80 e 81).
- **Comportamento, dados ou arquitetura mudam** → página em `docs/funcionalidades/`, ARQUITETURA e `FORMATO-*` no mesmo PR; justificar no PR quando a sinalização automática não indicar impacto.
- **Lógica nova** → fora de `js/screens/`, testável sem DOM; domínio sem DOM; atualização assíncrona confere se o estado ainda vale ([ARQUITETURA](docs/ARQUITETURA.md)).

## Fluxo de trabalho

- Branch por tipo (`feat/`, `fix/`, `docs/`…); commits curtos em inglês, `type: description`; PR em inglês com o [modelo](.github/PULL_REQUEST_TEMPLATE.md), título `type: description (Prompt NN · version)` e as verificações em "Local evidence" ([CONTRIBUTING](CONTRIBUTING.md#mensagens-de-commit)).
- **Skills do projeto** (Decisão 123): `preparar-pr`, para levar uma mudança pronta até o PR, e `conferir-merge`, para conferir um merge e dizer o próximo passo. O contrato prevalece sobre elas.
- Antes de abrir PR com tela ou fluxo novo: revisão em contexto limpo, com a contagem dos achados no PR ([Decisão 122](prompts/CONTRATO.md)).
- Pronto quando: `npm run check` passa, há testes para o comportamento novo e o que existia continua funcionando. Marcar `[x]` nos planos só o comprovado; não avançar fase sem as pré-condições do plano.
- **Encerramento:** ao terminar um prompt, indicar o próximo e dar o comando para copiar; com PR aberto, o comando só vem depois do merge conferido. **Após todo merge:** conferir a `main` e os checks pelo GitHub CLI, sem repetir a suíte local. Os dois em [CONTRATO, "Encerramento e conferência após o merge"](prompts/CONTRATO.md#encerramento-e-conferência-após-o-merge).

## Plano de trabalho

- Prompts e decisões só no repositório: `Execute o prompt prompts/abertos/NN-nome.md`; todo prompt executado é apagado no PR que o conclui, com os links trocados pelos do commit (Decisão 103), e citado com "(feito)". Questões do dono em `prompts/decisoes/`; renumerar só em momento combinado. Decisões em [DECISOES](DECISOES.md); números antigos e novos na [tabela](prompts/README.md#número-antigo--número-novo-decisão-81m-17122026). O Notion guarda só a conferência do dono e é atualizado com autorização.
- Ordem: a posição na [fila](prompts/README.md#ordem), por blocos (A a G). Prompts 3, 3a, 3b, 4, 4a, 4b, 4c, 4d, 4e e 5, [Estabilização](prompts/estabilizacao/README.md) e [rodada OT](prompts/planejamento/saidas/ot-07-encerramento.md) (Decisão 104) feitos, com o ciclo 05 do 4c e a correção das letras no PDF e no EPUB (Decisão 113); com o ciclo 05 do 5 e as skills da Decisão 123; Prompt 6 feito, com o ciclo 05 dele; a correção do foco ao voltar ao início feita (3.65.1); o Texto com tradução feito (3.66.0); agora o PR 1a do Prompt 7, dentro da rodada de Idiomas (Decisão 125h); a [comparação por linhas](prompts/estabilizacao/abertos/comparacao-por-linhas.md) vem depois do Prompt 10 e do ciclo dele, antes da música (11 a 11d e 11g, Decisões 114 e 115); nunca avançar sozinho. Ciclo 05 depois de cada etapa completa do Bloco B e antes de cada bloco seguinte; os documentos de `prompts/planejamento/contexto/` são propostas.
- Prompts 32 e 33 abrem PR contra `release/4.0.0`. Nada do [PLANO-APRENDIZAGEM](PLANO-APRENDIZAGEM.md) antes do 41 mesclado, salvo o 31 e o 54, nem do [PLANO-EXTENSOES](PLANO-EXTENSOES.md) antes do 70.
- Visão geral: [README](README.md). Melhorias: [PLANO-DE-MELHORIAS](PLANO-DE-MELHORIAS.md).
