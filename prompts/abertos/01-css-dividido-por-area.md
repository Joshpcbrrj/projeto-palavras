# PROMPT 1 — CSS dividido por área

- [ ] Feito

```txt
Segue o padrão das etapas E de prompts/README.md. Antes de cada parte, apresentar um único quadro de decisões (Decisão 79). Para cada questão, indicar estado, evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite. Preservar respostas e observações do dono. Só reabrir confirmações diante de conflito ou evidência nova, explicando a divergência. Indicar quando retomar as adiadas e perguntar só pelas abertas que bloqueiam.

Escopo: dividir o css/screens.css em arquivos por área (Decisão 67), sem mudar nenhuma regra, seletor, valor ou ordem de cascata: a tela fica igual, no tema claro e no escuro, no computador e no celular. Fica para depois: o visual novo, os componentes novos e a revisão dos tokens (Prompt 28), a limpeza de regras sem uso (Prompt 29, salvo as que o levantamento provar mortas, listadas no relatório e não apagadas aqui).

Contexto: Projeto SkillHNotes, Prompt 1 (a antiga etapa E06 da série E, Decisão 48). Decisão 67 (CSS por área), princípio do projeto sem etapa de build (CLAUDE.md), regra dos arquivos novos em `APP_FILES` do sw.js, regra da versão (Decisão 62), Content-Security-Policy do index.html (`style-src`). Ler o que as etapas anteriores registraram no "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto depois da E02 (11/12/2026): o CSS estava quase todo num documento só.

Tarefa: Separar as regras do css/screens.css em arquivos por área, com a mesma cascata, para o redesign (Prompt 28) começar com os arquivos organizados.

## 1. Pré-condições
- A etapa anterior é a E13 completa (PRs #97 e #99), seguida do ciclo 05. Conferir os dois relatórios.
- Congelar capturas antes da divisão, inclusive início, Idiomas, Apoie, escolha de Caderno e Gerenciar em 320 px, claro e escuro. Registrar Salvar durante a geração lenta da prévia PDF e depois dela (e2e/home.spec.js). Repetir nas mesmas condições após a divisão.

## 2. Levantamento antes de editar
- css/base.css, css/components.css, css/screens.css e os `<link>` do index.html; `APP_FILES` e `VERSION` do sw.js e o teste que confere a lista; a CSP do index.html e o teste dela.
- Mapear cada bloco do screens.css para a tela ou o painel que o usa (js/screens/ e js/ui/) e propor no plano a lista de arquivos (por exemplo: css/screens/menu.css, study.css, text.css, review.css, open-notebooks.css com as notas, manage.css, dialogs.css), com o número de linhas de cada um.
- Apontar regras que dependem da ordem entre blocos (mesma especificidade, seletores repetidos, media queries) e dizer como a ordem dos `<link>` as preserva.
- Conferir tests/project.test.js (cache e CSP) e tests/notebook-calendar.test.js. Este último lê css/screens.css diretamente e delimita as regras entre .study-calendar e .material__actions.

## 3. Divisão
- Mover as regras como estão, em blocos inteiros, sem reescrever. Os comentários de seção vão junto.
- `<link>` no index.html na mesma ordem da cascata de hoje, sem `@import` em cadeia (cada `@import` é uma ida a mais ao servidor, sem build para juntar).
- Cada arquivo novo no `APP_FILES` do sw.js; o css/screens.css sai da lista se ficar vazio.
- Estilos só com os tokens de css/base.css, como hoje.

## 4. Testes
- O teste do `APP_FILES` passa com a lista nova. Adaptar o teste do calendário para ler os estilos na ordem dos links do index.html, mesmo se os dois delimitadores ficarem em arquivos diferentes. Conferir a presença e a ordem dos limites e manter as verificações de tokens e cores.
- Um teste novo confere que a soma das regras dos arquivos novos é igual à do screens.css antigo (mesmos seletores e declarações, na mesma ordem), comparando o texto normalizado com uma referência obtida antes da divisão. Ler os arquivos na ordem do index.html, sem depender do histórico Git na CI.
- Os testes de ponta a ponta passam em todos os navegadores, com o axe; capturas de tela antes e depois das telas principais (claro, escuro e celular) iguais pixel a pixel, ou a diferença explicada no relatório.

## 5. Parar e perguntar
- Se alguma regra só funcionar mudando a ordem ou o seletor.
- Se a divisão pedir mudança visual ou de token (isso é do Prompt 28).

## 6. Documentação
docs/ARQUITETURA.md: a pasta css/, o que vai em cada arquivo e a regra "estilo novo vai para o arquivo da área dele" (Decisão 67d). CONTRIBUTING.md, se fala do CSS. CHANGELOG.

## Validação
No navegador (claro, escuro e celular): percorrer as telas e os painéis (menu, estudo, texto, revisar, Cadernos abertos com as notas, Gerenciar PDF e EPUB, diálogos) e conferir que nada mudou; no app instalado, atualizar com rede e verificar se os novos estilos estão no cache e carregam sem rede. Registrar como pendente o que depender de aparelho indisponível.

## Git
- Branch: `refactor/css-por-area`.
- Commit: `refactor: split screens css by area`.
- Versão: muda arquivos publicados sem funcionalidade nova, sobe o terceiro número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Arquivos criados e linhas de cada um, regras que dependiam da ordem, comparação das capturas, regras que parecem sem uso (sem apagar), testes (com números) e o que o Prompt 28, o Prompt 2 (telas em JS, Decisão 68) e a etapa base da Decisão 80 (Prompt 3: as regras da parte de baixo da tela inicial e do editor geral) precisam saber.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
