# Como contribuir

## Cartographer e revisões estruturais

A Decisão 94 usa a skill pessoal Cartographer quando disponível. Confirmar a versão e ler o fluxo da skill antes de mapear. Para uma mudança estrutural, delimitar a operação e comparar antes e depois os pontos de entrada, dependências, ciclos, contratos e testes afetados. Guardar mapas temporários fora do repositório, sem dados pessoais, envio externo ou alteração da skill global. Registrar no PR só o recorte, os achados confirmados, as limitações e a evidência.

Partir de index.html e js/main.js. Conferir à parte sw.js, os workers de áudio, importações dinâmicas e recursos do cache. Separar Vitest em tests/ de Playwright em e2e/. Na auditoria de 18/12 o classificador omitiu entradas, confundiu testes e sugeriu pares de nomes. Confirmar pelo código e testes antes de concluir duplicação, alcance ou ausência de ciclos.

Revisar nos [marcos do ciclo 05](prompts/planejamento/05-ciclo-validar-e-replanejar.md), na auditoria 29, nos contratos 31 e antes de lançar. Para auditoria ampla, apresentar escopo e custo e obter confirmação antes de iniciar. Confirmar segmentos e especialistas antes de delegar. A autorização anterior terminou com a auditoria. Se faltar a ferramenta, documentar o limite da inspeção manual.

As [etapas 12 e 13](prompts/estabilizacao/README.md) introduzem o [índice de funcionalidades](docs/FUNCIONALIDADES.md) e a conferência automática. Ao mudar comportamento, atualizar a página individual correspondente em `docs/funcionalidades/` (uma funcionalidade nova ganha página e linha no índice) e revisar o impacto indicado pelo conjunto de arquivos do PR. Justificar ausência de impacto quando couber.

Obrigado pelo interesse em melhorar o **Aprendendo Palavras**! Este guia explica como preparar o ambiente e enviar mudanças.

## Filosofia do projeto

O app é feito com carinho para a comunidade, e o material de cada pessoa é único e pessoal. Toda contribuição segue estes princípios (Decisão 37 em [`DECISOES.md`](DECISOES.md)):

- **Educação:** a mudança ajuda alguém a aprender?
- **Estilo:** o material continua com a cara de quem estuda, e os arquivos gerados continuam cuidadosos?
- **Liberdade:** nada de conta, anúncios ou rastreio; o conteúdo fica no navegador e os arquivos pertencem à pessoa.
- **Para todas as culturas:** idiomas e tradições de todos os povos, com o mesmo tratamento, e a forma latina em cima de toda escrita não latina.

## Antes de começar

- Procure nas [issues](https://github.com/Joshpcbrrj/projeto-palavras/issues) se o assunto já está sendo discutido.
- Para mudanças grandes, abra uma issue antes para alinharmos a ideia.
- Ao participar, você concorda com o [código de conduta](CODE_OF_CONDUCT.md).

## Ambiente

```bash
git clone https://github.com/<seu-usuario>/projeto-palavras.git
cd projeto-palavras
npm install          # também instala o hook de pre-commit
npm run dev          # http://localhost:5173
```

Requisitos: Node.js 24 ou superior (Decisão 120).

### Diagnóstico do ambiente

Na raiz, `nvm use` lê o padrão 24 de `.nvmrc` quando essa versão já está instalada. O Node 24 é a única versão validada, aqui e na CI. A troca de versão vale para o terminal atual. Confira também `npm -v` e use `npm ci` para instalar as versões travadas no lockfile quando necessário.

| Comando                             | O que verifica                                                                                                                         |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run doctor`                    | Inspeciona o ambiente local sem instalar, alterar configurações, autenticar ou consultar a rede.                                       |
| `npm run --silent doctor -- --json` | Produz apenas JSON com `code` e `checks`. Omite nomes de branches, caminhos pessoais, arquivos alterados, credenciais e saídas brutas. |
| `npm run doctor -- --full`          | Acrescenta uma consulta de leitura com `gh` à main do projeto no GitHub. Aceita também `--json`.                                       |

O diagnóstico compara as dependências diretas instaladas com o lockfile, confere o hook de pre-commit do Husky e verifica a igualdade das instruções. Compara as referências locais de `main` e `origin/main` sem fazer fetch. O resultado local pode estar desatualizado. No WSL, confira o caminho do clone e a origem dos executáveis. O teste do NVM procura o script de instalação, pois a função do shell pode estar ausente em processos filhos.

O código de saída é `0` quando há apenas itens aprovados, avisos ou itens não aplicáveis (`n/a`), `1` para falhas de requisitos e `2` para argumentos inválidos ou erro interno. Avisos sobre Java, EPUBCheck ou navegadores precisam ser resolvidos antes das validações correspondentes. O diagnóstico verifica a presença do JAR e dos executáveis, sem iniciar os navegadores ou validar livros. Mantenha o `npm run check` e as suítes exigidas para cada mudança.

### Retomada entre sessões

`npm run status:dev` resume onde o trabalho parou, para uma pessoa ou outro agente continuar sem a conversa anterior. Acrescente `--json` com `npm run --silent status:dev -- --json`. O comando só lê: consulta o Git local e o GitHub pelo `gh`, sem fetch, sem gravar arquivos e sem executar a próxima etapa.

| Estado         | Significado                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `confirmado`   | Lido agora na fonte, na revisão mostrada depois de `@`. Checks reprovados também são dados confirmados. |
| `antigo`       | De outra revisão, como os checks de um PR que não correspondem ao HEAD local ou uma main desatualizada. |
| `desconhecido` | Sem fonte ou sem confirmação no GitHub. Não conta como aprovação.                                       |

A validação vem só da CI, ligada ao commit que ela testou. O resultado do `npm run check` local aparece sempre como desconhecido, porque o projeto não o registra. Diretório limpo não indica testes aprovados.

A próxima etapa é a primeira aberta na [fila](prompts/README.md#ordem) da `origin/main` e fica bloqueada quando há alterações sem commit, PR aberto, main desatualizada, falha ou dado necessário desconhecido. Mesmo sem bloqueios, confira no [contrato](prompts/CONTRATO.md) as partes, o ciclo 05 e as pré-condições, que o comando não interpreta. O código de saída é `0` quando o resumo foi gerado, inclusive com bloqueios, e `2` para argumento inválido ou Git indisponível.

O resumo mostra nome da branch e assunto do último commit, mas omite nomes de arquivos alterados, caminhos pessoais, e-mails, credenciais e erros brutos.

### Testes locais no WSL2

No Windows, o ambiente padrão para testes locais é o WSL2 com Ubuntu. Abra o projeto no terminal do Ubuntu ou no VS Code conectado ao WSL. Os comandos e critérios de validação da CI continuam os mesmos.

Mantenha o clone no sistema de arquivos Linux, como `~/projetos/projeto-SkillHNotes`; o acesso a `/mnt/c` ou `/mnt/d` atravessa a montagem do Windows e pode deixar operações com muitos arquivos mais lentas ([detalhes da Microsoft](https://learn.microsoft.com/en-us/windows/dev-environment/wsl-interop)). Use o Node.js 24 do Linux, sem misturar o `node` ou o `npm` da instalação do Windows. Confirme com `command -v node npm` que ambos apontam para caminhos Linux e com `node -p "process.platform"` que o resultado é `linux`.

No WSL, salve a linha `export` abaixo no `~/.bashrc` para os próximos terminais. Execute a sequência no terminal atual para instalar os navegadores fora do cache.

```bash
export PLAYWRIGHT_BROWSERS_PATH="$HOME/.local/share/ms-playwright"
npm ci
npx playwright install --with-deps chromium firefox webkit
```

Rode `npm run check` sob o Node 24 do Linux. Para uma etapa que exige ponta a ponta, siga a [rotina antes do push](#antes-do-push). A CI repete no WebKit cada arquivo `e2e/` alterado; para fazer o mesmo no computador, use `npm run test:e2e:changed` ([Repetição no WebKit](#repetição-no-webkit)).

Rode `npm run epubcheck` quando a mudança envolver o Caderno, PDF ou EPUB. O WebKit do Playwright no WSL2 é a versão Linux do mecanismo, não o Safari de macOS ou iOS; a validação em aparelhos e leitores reais continua seguindo o Prompt 30.

### Credencial do GitHub no WSL2

Opcional. Sem um serviço de segredos, o `gh` guarda o token em texto simples em `~/.config/gh/hosts.yml`, e o Git usa o mesmo token quando o `gh` é o gerenciador de credenciais dele. O `gnome-keyring` guarda o token cifrado:

```bash
sudo apt install gnome-keyring
gh auth login        # com o cofre disponível, o token vai para ele
gh auth status       # a conta deve aparecer com "(keyring)"
```

- **Depois de reiniciar o WSL**, o cofre volta fechado. O primeiro uso do `gh` abre uma janela que pede a senha do cofre. O `gh` pode desistir antes de a senha ser digitada e dizer que o token é inválido: abra o cofre e repita o comando, sem refazer o login.
- **Sem interface gráfica**, o cofre precisa ser aberto pelo terminal, com `gnome-keyring-daemon --unlock`, antes de outro serviço de segredos estar em execução. O comando retorna `0` até com a senha errada: confira com `gh auth status`.
- **Para voltar ao arquivo**, use `gh auth login --insecure-storage`.
- **Limite:** o cofre protege o arquivo em disco e os backups. Um programa em execução com o seu usuário ainda pode pedir o token enquanto o cofre estiver aberto.

Nunca cole um token em issue, PR, log ou conversa com um agente.

## Fluxo de trabalho

1. Crie uma branch a partir da `main`, com o prefixo do tipo da mudança (`feat/`, `fix/`, `docs/`...): `git switch -c fix/minha-melhoria`. Nunca faça commit direto na `main`.
2. Faça a mudança com testes.
3. Rode `npm run check` (instruções, documentos, lint, formatação e testes) e o `npm run docs:impact`. Se a mudança mexe em telas ou arquivos, siga também a [rotina antes do push](#antes-do-push).
4. Abra um pull request preenchendo o [modelo](.github/PULL_REQUEST_TEMPLATE.md), em inglês, com a seção "Documentation impact".

A `main` é protegida: só recebe mudanças por pull request, e só depois de a verificação automática passar. A verificação roda em todo pull request, inclusive nos que apontam para outra branch. Depois do merge, o GitHub apaga a branch sozinho. PRs empilhados (um em cima do outro) devem ser mesclados um de cada vez: espere o GitHub trocar o destino do próximo para a `main` antes de mesclá-lo.

Em cada pull request, a CI confere:

- **Lint, formatação e testes** com cobertura, no Node 24 (`npm run check`), com as instruções e os documentos conferidos antes (ver "Conferência dos documentos").
- **Impacto nos documentos:** a seção "Documentation impact" do texto do PR está preenchida (`.github/workflows/docs-impact.yml`). Roda também quando o texto do PR é editado.
- **Cobertura das linhas novas** (Codecov): um comentário no PR mostra a cobertura do código novo. A meta é 100% das linhas novas ou alteradas, e o total não pode cair mais que 0,5 ponto (`codecov.yml`).
- **CodeQL:** análise de segurança do JavaScript e dos workflows (também no push para a `main` e toda semana).
- **Revisão de dependências:** falha se o PR trouxer uma dependência com vulnerabilidade alta ou crítica.
- **Lint dos workflows** (actionlint), para os arquivos de `.github/workflows/`. A versão e o SHA-256 ficam no `ci.yml` e mudam juntos.
- **Ponta a ponta** no Chromium, no Firefox e no WebKit, em largura de computador e de celular (`npm run test:e2e`), um job por navegador. O WebKit, mais lento, usa dois jobs paralelos ("WebKit em partes"), e o check obrigatório "Ponta a ponta (webkit)" só passa se os dois passarem. Os jobs rodam na imagem oficial do Playwright, na versão do `package-lock.json`.
- **Repetição no WebKit:** cada `e2e/*.spec.js` novo ou alterado no PR roda 5 vezes, numa máquina própria e sem nova tentativa ([detalhes](#repetição-no-webkit)). Sem arquivo alterado, passa direto.
- **EPUBCheck** nos EPUBs de exemplo (`npm run epubcheck`): erro ou aviso reprova.

## Conferência dos documentos

Estabilização 13d (Decisões 93, 94 e 96). Os dois comandos só leem arquivos e não usam a rede.

O `npm run docs:check` (`scripts/docs-check.js`) roda dentro do `npm run check` e na CI, e reprova quando uma regra objetiva falha. Cada erro diz o arquivo, a linha, a regra e o que fazer:

| Regra             | O que confere                                                                                                                                                                                                                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `link`            | O arquivo de um link relativo existe. Um prompt executado e apagado é citado pelo link do commit                                                                                                                                                                                              |
| `anchor`          | A âncora existe no destino, calculada como no GitHub (acentos, crases e títulos repetidos)                                                                                                                                                                                                    |
| `code-path`       | Os caminhos entre crases (`js/`, `tests/`, `e2e/`, `css/`, `scripts/`, `docs/`) existem, só nos documentos do estado atual (`docs/`, README, CONTRIBUTING, instruções, SECURITY, CONTRATO e MODELO). Os prompts citam arquivos que vão criar                                                  |
| `orphan`          | Cada página de `docs/funcionalidades/` está no índice; cada prompt aberto, na fila e na rastreabilidade; cada etapa aberta, na tabela da rodada                                                                                                                                               |
| `id`              | Na rastreabilidade, cada ID aparece uma vez e começa o nome do arquivo; os abertos da fila são os da tabela; nenhum prompt executado fica no repositório (com "Feito" marcado ou em `feitos/`, Decisão 103). O mesmo número em filas diferentes (Estabilização 13 e Prompt 13) não é conflito |
| `dependency`      | Cada Prompt citado na frase "Depende do(s) Prompt(s) …" de um prompt aberto existe na fila e vem antes dele                                                                                                                                                                                   |
| `instructions`    | `CLAUDE.md` e `AGENTS.md` são iguais                                                                                                                                                                                                                                                          |
| `release`         | Só os Prompts 32 e 33 abrem PR contra `release/4.0.0`, e os dois dizem isso                                                                                                                                                                                                                   |
| `prompt-contract` | Cada prompt aberto tem a caixa "- [ ] Feito" e, na fila principal, o critério da Decisão 94                                                                                                                                                                                                   |
| `cartographer`    | A seção "Cartographer e revisões estruturais" existe, e nenhuma pasta de mapas fica no repositório                                                                                                                                                                                            |

O registro histórico (CHANGELOG, DECISOES, PLANO-DE-MELHORIAS, `prompts/nomes.md`, `prompts/decisoes/`, as saídas e o contexto do planejamento) fica fora da regra `code-path`, mas os links dele continuam conferidos. Uma exceção legítima, como os exemplos futuros do Prompt 36, entra em `scripts/docs-check/exceptions.json`, com a regra, o arquivo, o trecho e o motivo; uma exceção sem motivo ou que deixou de ser usada também reprova.

O `npm run docs:impact` (`scripts/docs-impact.js`), rodado depois de `git fetch origin main`, compara a branch com a `origin/main` e lista o que o PR precisa revisar. São as páginas de `docs/funcionalidades/` que citam o módulo alterado, os `FORMATO-*`, o `APP_FILES`, a versão e o CHANGELOG, o CONTRIBUTING e a fila. Ele marca `ok` o que já mudou no PR. Nas linhas novas dos documentos ativos, avisa "lição" (use "Conteúdo"), promessa de uso sem rede (Decisão 54) e os limites das vozes (Decisão 89). Ele não reprova: atualize os documentos ou justifique na seção "Documentation impact" do PR, que a CI exige preenchida.

## Convenções do código

- **ES modules nativos**, sem etapa de build. Use caminhos relativos com a extensão `.js` nos imports.
- **Nomes em inglês** (`extractWords`, `StudySession`, `notebook-files.js`...): funções, variáveis, arquivos, classes de CSS, ids e atributos `data-*`, desde o Prompt 16 (feito). A tabela dos nomes antigos, em português, está em [`prompts/nomes.md`](prompts/nomes.md). Continuam em português os campos dos formatos (JSON, marcadores e classes do PDF e do EPUB), as chaves de tradução, os textos da interface e as variáveis de CSS.
- **HTML seguro:** monte interfaces com a template tag `html` de `js/core/dom.js`, que escapa os valores automaticamente. Para compor trechos, aninhe outros templates `html`.
- **Textos da interface:** escreva o texto em português no código e acrescente a tradução no catálogo de cada idioma em `js/i18n/` (um arquivo por idioma de `UI_LANGUAGES`, menos o pt-BR), com o texto em português como chave. Frases com valores usam marcadores (`Frase {atual} de {total}`). Os testes de i18n acusam a chave que falta em algum catálogo.
- **"Conteúdo", não "lição" (Decisões 80 e 81):** textos novos da interface, do PDF e do EPUB dizem "Conteúdo" e "Texto"; nenhum texto novo usa "lição". Os nomes técnicos (`lesson*`, o campo `sessoes`, os arquivos `sessao-N.xhtml`) e os rótulos antigos que a recuperação lê ficam até os Prompts 32 e 33 (ver os `docs/FORMATO-*.md`).
- **Documentação junto com o código:** ao mudar dados, arquivos exportados ou arquitetura, atualize `docs/ARQUITETURA.md` e o `docs/FORMATO-*.md` correspondente no mesmo PR. Na etapa de documentação técnica, esses arquivos passam para `docs/en/` (fonte), `docs/pt-BR/` e `docs/es/`, e cada mudança atualiza os três idiomas.
- **Diálogos:** use `openDialog` de `js/ui/dialog.js` (ou `escolher` e `confirmar`, que o usam). Ele cuida do foco, do Esc e dos rótulos para leitores de tela. Se a tela por trás for redesenhada com o diálogo aberto, passe `returnFocus`, que acha o botão novo; um teste recusa outro arquivo que crie um `<dialog>`.
- **Lógica separada da interface:** regras (sessão, extração, formato do PDF e áudio) ficam fora de `screens/` para serem testáveis sem DOM.
- **Telas por responsabilidade:** as telas grandes ficam divididas em módulos por área (`js/screens/study/`, `js/screens/text/`, `js/screens/manage/`, `js/screens/review/`, `js/ui/openNotebooks/`...), com a tela como primeiro parâmetro de cada função e a classe como ponto de entrada; lógica nova de uma tela vai para o módulo da área dela (ver `docs/ARQUITETURA.md`, "Telas").
- **Estilo visual:** use os tokens de `css/settings/tokens.css` (`--superficie`, `--texto`, `--primaria`...) para que o tema escuro funcione sem regras extras. O CSS fica em pastas por camada (`settings`, `base`, `layout`, `utilities`, `components` e `screens`): estilo novo vai para o arquivo da área dele, com o `<link>` no `index.html` na ordem da cascata (ver `docs/ARQUITETURA.md`, "Estilos").
- **Arquivos novos em `js/` ou `css/`** precisam entrar na lista `APP_FILES` do `sw.js` (um teste verifica isso).
- **Bibliotecas externas** têm a versão fixa na URL em `js/config.js` (`CDN`). Um teste confere que cada uma tem a mesma versão exata nas devDependencies (onde o Dependabot a acompanha uma vez por mês; o que ele não propõe, e por quê, está em `.github/dependabot.yml`) ou está na lista das que não têm par, com o motivo. As carregadas por `<script>` (jsPDF e pdf.js) e o worker do pdf.js levam o hash de integridade em `CDN_INTEGRITY`: ao trocar a versão, troque o hash (um teste confere contra o pacote npm). Antes de atualizar o pdf.js, confira o piso do build legacy da versão nova (`ENV_TARGETS` no `gulpfile.mjs` daquela tag) contra o piso do README; o `browserslist` do `package.json` e o `eslint-plugin-compat` guardam o piso do código do app. O `@napi-rs/canvas` fica fixo nas devDependencies só para o jsdom desenhar o `<canvas>` nos testes: ao atualizar o `pdfjs-dist`, rode `npm ls @napi-rs/canvas` e, se o pacote novo já trouxer uma versão aceita pelo jsdom (`^1.0.13`), tire a entrada fixa; ao subir o próprio `@napi-rs/canvas`, mantenha-o dentro dessa faixa. Sem ele, os testes passam, mas o jsdom avisa "Not implemented: HTMLCanvasElement's getContext()". Ao atualizar o Kokoro, atualize também a URL no Web Worker (`kokoro-worker.js`) — um teste compara as duas.
- **Nova CDN, API ou mudança no script de tema do `index.html`** exige atualizar a Content-Security-Policy do `index.html` (um teste confere o hash do script e as origens do `config.js`). Veja [docs/ARQUITETURA.md](docs/ARQUITETURA.md#pwa-cache-e-segurança).
- **Recursos que dependem de APIs do navegador ou rede** (Translator, Kokoro e bibliotecas externas) devem receber suas dependências por parâmetro quando necessário e ser testados com versões simuladas.
- **Nova versão:** quando o PR muda um arquivo publicado do app (`index.html`, `manifest.json`, `sw.js` ou um arquivo de `APP_FILES`), atualize o número em `package.json`, `package-lock.json`, `js/config.js` (`APP.versao`, mostrado no rodapé) e `sw.js` (`VERSION`), com a entrada no CHANGELOG (ver "Changelog"). Funcionalidade sobe o segundo número; correção, o terceiro; mudança incompatível, o primeiro. PR só de documentação ou de prompts não muda a versão (Decisão 62). Os comandos (Estabilização 13e) nunca fazem commit, tag, push ou publicação:
  - `npm run version:check` (também no `npm run check` e na CI) confere os cinco lugares (as duas linhas do projeto no `package-lock.json` contam) e a seção da versão no topo do CHANGELOG, logo depois de "Não lançado". Com a `origin/main`, confere também a branch. Se um arquivo publicado mudou, pede uma subida de um passo só e "Não lançado" vazio. Se só a documentação mudou, pede a mesma versão da `main` e a entrada em "Não lançado". Em qualquer caso, a mudança precisa entrar no CHANGELOG. Sem a `origin/main` (o checkout raso da CI), essa parte é pulada com um aviso.
  - `npm run version:plan -- patch|minor|major` mostra, arquivo por arquivo, as linhas que mudariam, sem gravar. Sem o tipo, só sugere pelo prefixo da branch (`fix/` → `patch`, `feat/` → `minor`): a escolha é de quem abre o PR.
  - `npm run version:apply -- patch|minor|major` troca só os números e põe a seção `## [X.Y.Z] - AAAA-MM-DD` sob "Não lançado", levando as entradas para ela. O resto dos arquivos, inclusive as edições sem commit, fica como está. Recusa, sem gravar nada, quando os lugares divergem, quando "Não lançado" está vazio ou quando a versão já subiu na branch.
  - Nos Prompts 32 e 33, use `--base origin/release/4.0.0`.
- **Formato do PDF e do EPUB:** mudanças incompatíveis no pacote exigem nova versão do marcador, sem leitura da versão anterior nem migração. Na 4.0.0, nada da versão 3 abre, nem o Caderno v1 (Decisão 97, que revê a 51). Veja [docs/FORMATO-PDF.md](docs/FORMATO-PDF.md).

## Verificações locais

Atualize a referência com `git fetch origin main`. Os dois atalhos de verificação usam o ancestral comum com `origin/main` e incluem mudanças locais e arquivos novos fora do ignore. Se a consulta falhar, eles param. Uma referência local desatualizada pode omitir mudanças recentes da base.

| Situação             | Comando               | Alcance                                                                                                                                                                                                             |
| -------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Durante a edição     | `npm run check:quick` | Vitest relacionado ao JavaScript alterado e conferência dos documentos quando há Markdown. Exclusão de JS ou mudança no manifesto npm, lockfile, configuração ou setup do Vitest dispara todos os testes unitários. |
| Antes de commit e PR | `npm run check`       | Validação completa no Node ativo.                                                                                                                                                                                   |
| Preparar PR no WSL   | `npm run check:pr`    | Executa o check no Node 24, seguido de `docs:impact`. Se outra versão estiver ativa, usa o Node 24 mais recente instalado pelo NVM.                                                                                 |
| Medir                | `npm run benchmark`   | Vitest sem cobertura. Acrescente `-- --e2e` para incluir cada navegador nas duas larguras em sequência.                                                                                                             |

A seleção rápida depende dos imports que o Vitest consegue rastrear. CSS, recursos e imports dinâmicos podem ficar fora. Os lembretes por caminho ajudam a escolher as verificações adicionais de tela, formato e versão. Execute as aplicáveis separadamente e confira o modelo do PR. O hook continua verificando apenas o que foi preparado para commit.

Para comparar tempos, repita `npm run benchmark -- --history` ou `npm run benchmark -- --e2e --history` com carga, configuração e recursos equivalentes. Cada etapa mostra o tempo de parede em ms. O benchmark lista os cinco casos mais demorados de cada suíte. O delta é o tempo atual menos o anterior. A primeira execução ou mudança de ambiente, versões das ferramentas, suítes ou conjunto de nomes dos casos inicia outra referência. Confira também a revisão e a carga ao interpretar diferenças.

Só com `--history` a última medição completa fica no caminho de `git rev-parse --git-path ot04-times.json`. Pode apagar esse arquivo. Ele guarda tempos, versões, características do ambiente, contagens e resumos SHA-256 dos nomes, sem caminhos pessoais ou relatórios brutos. Os relatórios JSON temporários são removidos ao sair. Falhas interrompem a sequência e preservam a referência. Não há envio de dados nem limite de desempenho na CI.

### Skills do projeto

`preparar-pr` e `conferir-merge` dão a ordem dos passos para abrir um PR e para conferir um merge (Decisão 123). O Claude lê `.claude/skills/`, e o Codex, `.agents/skills/`. Edite a cópia de `.agents/skills/`, que o Prettier formata, copie o `SKILL.md` para `.claude/skills/` e rode `npx vitest run tests/skills.test.js`: o teste confere se as cópias são iguais e se os arquivos e comandos citados existem. Mudou uma regra? Mude aqui ou no contrato; a skill só aponta para ela.

### Conferência ao fim do turno

Quando o Claude ou o Codex termina um turno com arquivos mudados, o `scripts/turn-check.js` roda o `docs:check` e o lint dos arquivos JS mudados (Decisão 127). Se algo falhar, o agente recebe o erro e volta para corrigir, uma vez só. O pre-commit e o `npm run check` continuam obrigatórios.

- **Fonte única:** edite só os `hooks` do `.claude/settings.json` e rode `npm run instructions:sync`, que grava o `.codex/hooks.json`. O pre-commit e o `instructions:check` cuidam dessa cópia como cuidam do `AGENTS.md`. As permissões do Claude não vão para o Codex.
- **No Codex:** ele só roda um gancho que você revisou e aprovou. Aprove na primeira vez e de novo quando o gancho mudar.
- **Desligar na sua máquina:** no Claude, `"disableAllHooks": true` no `.claude/settings.local.json`; no Codex, `hooks = false` em `[features]` do `~/.codex/config.toml`.

O `.claude/settings.json` também impede o Claude de ler `.env`, chaves e arquivos de credenciais com a ferramenta de leitura.

## Testes

```bash
npm test               # uma vez
npm run test:watch     # modo observação
npm run test:coverage  # com cobertura
npm run test:patch     # linhas novas de js/ sem teste (depois do test:coverage)
```

O `npm run check` roda ESLint, Prettier e os testes com cobertura. A CI exige 98% em instruções e linhas, 97% em funções e ramificações, e 100% em `js/study/` e `js/contracts/`; no PR, o Codecov pede 100% das linhas novas (codecov/patch). Para não descobrir isso só na CI, o `npm run check` termina com o `npm run test:patch` (`scripts/patch-coverage.js`), que compara o `coverage/lcov.info` com as linhas de `js/` mudadas desde a `origin/main` (commits, mudanças sem commit e arquivos novos) e lista cada linha não executada ou com um ramo não percorrido, como o Codecov conta. Os casos que mais escapam: o valor padrão de uma dependência injetada (`redirect = …`), o `if` que só retorna quando algo falha e o `error.message || ''`. Rode `git fetch origin main` antes; sem a `origin/main`, a verificação é pulada com um aviso. O hook de pre-commit roda ESLint, Prettier e só os testes ligados aos arquivos alterados (`vitest related --run`, pelo lint-staged); rode o `npm run check` antes de abrir o PR. Monte as telas nos testes com `mountScreen` (`tests/helpers/screens.js`), que as desmonta depois de cada teste.

No computador, o Vitest usa no máximo 4 processos (`workerLimit`, em `vitest.config.js`): com um por núcleo, a máquina satura e testes de menos de 2 s estouram o limite de 5 s. A CI usa o padrão.

Os testes ficam em `tests/` e usam [Vitest](https://vitest.dev/) com jsdom. A síntese de voz é simulada em `tests/helpers/fakeSpeech.js`. O arquivo `tests/pdf-roundtrip.test.js` gera PDFs reais com jsPDF e os lê com pdf.js.

### HTML e privacidade

Em `js/`, o ESLint aplica as [duas regras locais](scripts/eslint-guards.js). Confira os [casos válidos e inválidos](tests/eslint-guards.test.js) com `npx vitest run tests/eslint-guards.test.js`.

- `guards/html` acusa atribuições a `innerHTML` e `outerHTML`, acesso a `insertAdjacentHTML` e `document.write` e construção de `SafeHtml`. Só `js/core/dom.js` materializa os templates. Use a tag `html` com `render` ou `htmlElement`. Para restaurar nós, use `saveChildren`. O aviso fixo de falha em `index.html` fica fora de `js/` e não recebe dados.
- `guards/privacy` acusa `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` e `navigator.sendBeacon`. Só `js/services/storage.js` pode chamar `localStorage.removeItem` para limpar chaves antigas.
- Para pedir uma exceção, explique no PR o arquivo, a operação, o motivo e o risco. Após aprovação, restrinja a regra à operação necessária, registre o motivo junto dela e teste tanto o caso permitido quanto a violação mais próxima. Uma gravação ou envio indevido exige correção própria antes de continuar.

Rode `npx playwright test e2e/privacy.spec.js` nos três navegadores. O teste complementa a análise estática, que não acompanha todos os apelidos e nomes calculados em execução. Veja os [limites da observação](docs/funcionalidades/privacy.md#verificação-automática).

### Testes que usam o jsdom direto

Os testes rodam em dois pools (`vitest.config.js`): a maioria no `vmThreads`, mais rápido, e os que importam o pacote `jsdom` direto (`import { JSDOM } from 'jsdom'`, em geral os de arquivos do Caderno com `// @vitest-environment node`) no `threads`. Dentro da VM, o Node 22 não carrega uma dependência ESM do jsdom e o arquivo inteiro falha com:

```text
FAIL  vm  tests/<arquivo>.test.js
SyntaxError: Unexpected token 'export'
 ❯ node_modules/html-encoding-sniffer/lib/html-encoding-sniffer.js
Module …/node_modules/@exodus/bytes/encoding-lite.js … seems to be an ES Module but shipped in a CommonJS package.
```

No Node 24, o único validado desde a Decisão 120, o mesmo arquivo passa. A separação continua até uma medição própria mostrar que pode sair. A lista `DIRECT_JSDOM_TESTS` é montada sozinha a partir dos imports de `tests/`, e `tests/vitest-config.test.js` falha se um teste carregar o `jsdom` de outro jeito (`import()` ou `require`) sem entrar na lista. Se o erro aparecer, confira se o teste importa o `jsdom` com um `import` estático no início da linha; se não der, ajuste `IMPORTS_JSDOM` no `vitest.config.js`.

### Testes de ponta a ponta

O jsdom não confere o service worker, a CSP de verdade, o pdf.js desenhando páginas, o layout no celular, o foco e o teclado. Para isso, `e2e/` tem testes com o [Playwright](https://playwright.dev/) num navegador real, servindo o app como o GitHub Pages (`e2e/server.js`, sem o Vite):

```bash
npx playwright install chromium firefox webkit   # uma vez (e a cada versão nova do Playwright)
npm run test:e2e                                 # os três navegadores, computador e celular (390 px)
npm run test:e2e -- --project=chromium           # só um
npx playwright test --ui                         # modo interativo
```

- Cada teste falha com erro no console, erro de script ou violação da CSP, e passa o [axe](https://github.com/dequelabs/axe-core) em cada tela visitada (`checkAccessibility`): violação séria ou crítica reprova. Uma violação que dependa de mudar o app entra em `ACCESSIBILITY_EXCEPTIONS` (`e2e/support.js`), com o motivo e a linha no G2 do `docs/plans/PLANO-DE-MELHORIAS.md`, e aparece como anotação no relatório.
- Os dados são fictícios. O áudio fica fora (a voz depende do sistema): os testes conferem os botões e a mensagem de falta de voz. O tradutor embutido do Chromium fica desligado.
- As bibliotecas da CDN vêm de `node_modules` nos testes (`LIBRARY_FILES`, em `scripts/cdn-check.js`, onde estão também as tabelas de caracteres do pdf.js), com os mesmos bytes: a CDN às vezes recusa as máquinas da CI. **Biblioteca nova carregada num teste ganha a linha dela em `LIBRARY_FILES`**; sem isso, o teste falha sempre e diz a URL. A CDN de verdade é conferida pelo `npm run cdn:check`, no job "Bibliotecas da CDN".
- O service worker e o uso sem rede rodam só no Chromium (`e2e/service-worker.spec.js`). O servidor dos testes troca o `VERSION` do `sw.js` entregue para simular uma versão nova.
- **Regra:** fluxo novo de tela ganha um teste de ponta a ponta no mesmo PR.
- **Tamanho:** um teste confere um passo do fluxo. Acima de uns 25 s no WebKit da CI, divida: a parte seguinte começa de um Caderno pronto, com `buildNotebook` e `notebookFile` (`e2e/support.js`), sem repetir na tela o que outro teste já confere.
- Os testes automáticos não substituem a validação em aparelhos reais (Prompt 30).

#### Antes do push

A CI roda todos os testes nos três navegadores e só deixa mesclar se eles passarem. Por isso, a rodada completa não precisa ser repetida no computador. Rode:

1. `npm run check`.
2. Os testes das telas mexidas, no Chromium:

   ```bash
   npm run test:e2e -- e2e/<arquivo>.spec.js --project=chromium --project=chromium-celular
   ```

3. O arquivo de teste novo, ou o de uma mudança em foco, rolagem, teclado ou posição na tela, também no Firefox e no WebKit. Nesses pontos cada navegador tem regras próprias:

   ```bash
   npm run test:e2e -- e2e/<arquivo>.spec.js
   ```

   No PR #198, a folga do `scroll-padding` funcionou no Chromium e no WebKit, mas o Firefox não rola até um controle que já está em parte visível. O teste só rodou nele na CI.

4. `npm run epubcheck`, quando a mudança mexe no Caderno, no PDF ou no EPUB.

Uma falha só do Firefox ou do WebKit aparece alguns minutos depois do push, e impede o merge. A rodada completa (`npm run test:e2e`) continua útil para investigar, ou quando a mudança vale para o app inteiro.

#### Quando o "Ponta a ponta" falha só na CI (em geral, no WebKit)

O WebKit da CI é bem mais lento que o computador de quem desenvolve, e um teste que passa em casa pode falhar lá. Uma falha que se repete na nova tentativa (`retry #1`) **não é instabilidade**: quase sempre é uma corrida real no app (um temporizador ou uma geração assíncrona que termina depois do que o teste supõe), e o lento só a revela.

1. Baixe o relatório do job (`gh run download <run> -n relatorio-ponta-a-ponta-webkit`, ou `-webkit-celular` para a parte do celular) e olhe a captura `test-failed-1.png` e o `error-context.md`: a tela mostra o estado em que o app estava.
2. Procure o que mudou de estado sozinho. Exemplo (3.39.0): o "Desfazer" do Gerenciar voltava ao Caderno da prévia, mas agendava outra prévia; ela terminava depois de a pessoa marcar um item e apagava a seleção. A correção foi no app (`schedulePreview` não gera prévia quando a atual já vale), com teste unitário.
3. Reproduza com um teste unitário que deixa a geração lenta (uma promessa que só resolve quando o teste quer), corrija no app e só depois ajuste o teste de ponta a ponta.
4. No teste de ponta a ponta, espere pelo estado visível que comprova cada passo (a lista de alterações, o texto do status), nunca por tempo (`waitForTimeout`). Não aumente o tempo limite nem o número de tentativas para esconder a falha.

**Antes de concluir que é corrida, veja se a causa é de fora.** Em 28/12/2026, o Chromium e depois o Firefox reprovaram o PR #164, que não mudava o app: a jsDelivr respondeu 403 com `cf-mitigated: challenge` (o desafio contra robôs da Cloudflare) no lugar do `pdf.js` e do `fflate`. Os sinais: muitos testes de PDF e EPUB falham juntos num navegador só, e o console fala em CORS, tipo MIME ou "Não foi possível carregar a biblioteca". A resposta exata está nos arquivos `.network` do `trace.zip`. Desde então os testes não dependem da CDN. Se um serviço de fora voltar a derrubar um teste, tire a dependência dele em vez de só repetir o job. E confira cada falha da lista: naquela rodada, uma de 18 não era da CDN (`docs/plans/PLANO-DE-MELHORIAS.md`, Q6).

O job "Bibliotecas da CDN" reprova só quando a CDN entrega um arquivo errado, ausente ou sem CORS: aí o site também está quebrado, e a URL ou a versão em `js/config.js` precisa de correção. O aviso "não conferida" quer dizer que a CDN recusou a máquina ou está fora do ar.

#### Repetição no WebKit

A repetição acha a instabilidade que uma execução só não mostra. No PR, a CI repete 5 vezes cada `e2e/*.spec.js` novo ou alterado, no computador e no celular, e o check "Repetição no WebKit" reprova com uma falha que seja. Os traces ficam no artefato `repeticao-webkit-<número>`.

No computador, o mesmo comando serve para investigar ou para conferir antes do push:

```bash
npm run test:e2e:changed            # os arquivos alterados desde a origin/main, um por vez
npm run test:e2e:changed -- home    # um arquivo pedido
```

- **A tela mudou, e o teste dela não:** a CI não repete esse arquivo. Rode o comando com o nome dele.
- **Só o `e2e/support.js` mudou:** a repetição não dispara, porque ele vale para todos os testes. O comando avisa, e a rodada normal da CI cobre todos.
- **Carga:** o comando usa 2 testes simultâneos, como a CI. Em 29/12/2026, com 4, o `edit-notebook` estourou os 60 s em 4 de 10 repetições, e a `main` falhou igual; com 2, passaram 10 de 10. Antes de culpar o PR, compare com a `main` nas mesmas condições. Uma falha que se repete com 2 é corrida real no app.
- **Resultado:** o resumo no fim mostra a contagem e o tempo de cada arquivo. Relatórios e rastros ficam em `dist/e2e-repeat/`, separados por arquivo.

### EPUBCheck

```bash
npm run epubcheck   # gera os EPUBs de exemplo em dist/epubs-exemplo e valida (precisa de Java 11+)
```

`scripts/generate-sample-epubs.js` gera, com dados fictícios e as mesmas funções do app, o material avulso nos três modos (interface em português, japonês e russo), o Caderno com notas, tipos e modos de revisão e um Caderno com 60 conteúdos. `scripts/epubcheck.js` baixa o [EPUBCheck](https://github.com/w3c/epubcheck) na versão fixa, confere o SHA-256 e valida cada arquivo. No WSL (`WSL_DISTRO_NAME` definida), a instalação fica em `~/.local/share/epubcheck/<versão>` e sobrevive a `npm ci`. Os relatórios JSON ficam junto dos EPUBs gerados. Para trocar a versão, mudar `VERSION` e `SHA256` juntos no script.

## Mensagens de commit

Mensagens curtas, em inglês, no formato `type: description` do [Conventional Commits](https://www.conventionalcommits.org/pt-br/), com um destes tipos: `feat`, `fix`, `docs`, `test`, `refactor` ou `chore`. Exemplo: `fix: keep the reader paused on Safari`. O título do PR segue o mesmo formato, com o prompt e a versão quando houver: `type: description (Prompt NN · version)`.

## Changelog

Toda mudança entra no [CHANGELOG.md](CHANGELOG.md), conforme a Decisão 62:

- **O PR muda o app** (um arquivo publicado, ver "Nova versão"): a entrada vai na seção da versão nova, junto com as entradas que estavam em **Não lançado**.
- **O PR é só de documentação ou de prompts:** a entrada vai em **Não lançado**, sem subir a versão. O próximo PR que mudar o app leva essas entradas para a versão dele.
