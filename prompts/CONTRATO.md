# Contrato de execução dos prompts

Procedimento comum de execução dos prompts, consolidado na Estabilização 13a conforme a [Decisão 96](planejamento/otimizacao-desenvolvimento-ia.md). A ordem da fila, os blocos e as dependências ficam no [README dos prompts](README.md#ordem); a comparação por linhas segue também o [contrato da Estabilização](estabilizacao/README.md). A adoção do modelo comum será progressiva nos ciclos previstos, mantendo IDs, ordem, dependências e partes.

A [matriz da auditoria](planejamento/contexto/auditoria-tecnica-2026-12-18.md) fundamenta os critérios individuais da Decisão 94. Incorporá-los ao corpo ao reescrever cada prompt, pelo [modelo dos prompts](MODELO.md) e a partir da linha do ID na [rastreabilidade dos 74 IDs](../docs/desenvolvimento/rastreabilidade.md). Descrever objetivo, estado, dependências, escopo e exclusões, contratos, fluxos e cancelamento, privacidade, acessibilidade, testes, documentação, questões abertas e encerramento. Referências flexíveis em palavras — até 400 para correções, 400–900 para trabalho comum e 900–1.500 para vários contratos. Acima de 1.500 avaliar divisão, acima de 2.000 revisar escopo. Priorizar entregas independentes e evitar repetir o contrato comum.

Antes de cada prompt e de cada parte, apresentar um único quadro de decisões. Para cada questão, indicar estado (confirmada, aberta ou adiada), evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite. Preservar as respostas e observações do dono. Só reabrir uma confirmação diante de conflito real ou evidência nova, identificando a divergência. Indicar o marco de retomada das adiadas e pedir decisão apenas sobre as abertas que bloqueiam o trabalho. Na mudança pequena (item 4), o quadro só aparece se houver uma decisão.

| Questão e estado      | Evidência    | Alternativas e consequências | Recomendação | Bloqueio ou retomada | Aceite      |
| --------------------- | ------------ | ---------------------------- | ------------ | -------------------- | ----------- |
| Uma linha por decisão | Fonte e data | Incluir manter como está     | Motivo       | Condição             | Verificação |

Se o prompt e este contrato divergirem, vale o mais restritivo; se o prompt divergir do código ou de uma decisão de DECISOES.md, parar e perguntar.

1. **Ler antes:** `CLAUDE.md`, a fase do plano citada e os arquivos do "Levantamento". O DECISOES.md é lido em duas fases: primeiro o índice "Decisões em vigor, por tema"; depois, por inteiro, só as decisões que o prompt cita e as que o índice aponta para o assunto dele (Decisão 78).
2. **Pré-condições:** o prompt anterior está com "Feito" marcado e mesclado na `main`, e `npm run check` passa. Se algo falhar, parar e relatar.
3. **Nomes que mudaram:** desde o Prompt 16, os identificadores estão em inglês ([nomes.md](nomes.md)); depois do Prompt 32, os campos dos formatos também. Os prompts escritos antes disso continuam com os nomes antigos até serem revisados: o prompt que for escrito ou ajustado (num ciclo 05 ou na revisão antes de executar) passa a usar os nomes atuais, sem PR só para isso. Se o prompt citar um nome que não existe mais, usar o equivalente atual e registrar no relatório; sem equivalente claro, perguntar. **Ajustes:** um prompt com blocos "Ajuste…" no topo é reescrito antes de executar, no ciclo 05 que o prepara ou no plano do próprio prompt, com aprovação: os ajustes entram no corpo e os blocos saem, para o prompt não dizer duas coisas diferentes (Decisão 78).
4. **Plano antes de editar:** plano curto (arquivos, riscos, testes, versão) e aguardar aprovação. "Aguardar aprovação" e "decidir com o dono do projeto" são paradas obrigatórias. **Mudança pequena (Decisão 121):** defeito reproduzido na `main`, sem texto novo, mudança de layout, de formato ou de estrutura, nem escolha em aberto. O plano traz causa, correção, testes e risco em poucas linhas e oferece autorizar junto o push e o PR. Se surgir uma escolha, um risco novo ou um teste que não passa, vira mudança comum: parar e perguntar antes do push. Na dúvida, vale a comum.
5. **Escopo:** fazer só o que o prompt pede. Nada de uma rodada antes de a anterior fechar (núcleo de aprendizagem a partir do 50, extensões a partir do 42, resto da aprendizagem depois do 13d; exceções: o Prompt 31, no Bloco D, e a segunda trilha da Decisão 102h). Melhorias fora do escopo vão para o relatório.
6. **Regras de todo PR:** seguir as [instruções compartilhadas](../CLAUDE.md#regras-que-todo-pr-precisa-respeitar) (`CLAUDE.md` = `AGENTS.md`), que são a fonte, e o [CONTRIBUTING](../CONTRIBUTING.md#fluxo-de-trabalho) para versão, CHANGELOG, commit e [modelo do PR](../.github/PULL_REQUEST_TEMPLATE.md). Lembretes que não mudam a regra: branch nova a partir da `main` (exceção: 32 e 33, contra `release/4.0.0`) e PR só de documentação na seção "Não lançado", sem subir a versão (Decisão 62).
7. **Testes:** os dois lados de cada condição; a cobertura não cai; fluxo novo de tela ganha teste de ponta a ponta a partir do Prompt 18 (feito). Defeito antigo encontrado vira PR `fix/...` próprio, salvo se bloquear o prompt. **Revisão em contexto limpo (Decisão 122):** antes de abrir um PR com tela ou fluxo novo, rodar `/code-review high` (no Codex, uma sessão nova só para revisar), corrigir os achados reais com teste e registrar no PR quantos foram reais, falsos e fora do escopo.
8. **Pronto quando:** `npm run check` passa; a validação manual foi feita ou ficou registrada como pendente; o plano marca `[x]` só o que foi comprovado; o arquivo do prompt foi apagado no mesmo PR ([regra abaixo](#prompt-executado-é-apagado-decisão-103)); o PR foi aberto com o template. Não fazer push nem criar tag sem autorização.
9. **Relatório final:** o que foi feito, arquivos, testes (com números), pendências, decisões, riscos e o que o próximo prompt precisa saber.
10. **Continuidade:** siga o [encerramento](#encerramento-e-conferência-após-o-merge) abaixo. Indique o próximo prompt e termine com o comando pronto para copiar, respeitando as pré-condições e a ordem da fila. Quando o prompt abre um PR, o comando só vem depois de o dono do projeto mesclar e de a IA conferir o merge; antes, só o que falta.

## Prompt executado é apagado (Decisão 103)

Todo prompt, depois de executado, é apagado no PR que o conclui. Não há pasta de concluídos. Num prompt em partes, o arquivo fica em `abertos/` até a última parte, com o andamento anotado nele.

1. Conferir que cada regra do prompt que continua valendo está no lugar dela: página da funcionalidade, `FORMATO-*`, ARQUITETURA, CONTRIBUTING ou DECISOES. O que faltar entra no mesmo PR.
2. Achar o último commit do arquivo que já está na `main`: `git log -1 --format=%H origin/main -- <caminho>`. Um commit só da branch pode sumir no merge.
3. Trocar todo link para o arquivo por `https://github.com/Joshpcbrrj/projeto-palavras/blob/<SHA completo>/<caminho>`, na lista "Ordem" (com `[x]`), na rastreabilidade, em `DECISOES.md`, nos planos e nos outros prompts.
4. Apagar o arquivo com `git rm` e rodar `npm run docs:check`, que acusa link quebrado, prompt com "Feito" marcado e arquivo em `feitos/`.

O resultado da execução fica no PR, no CHANGELOG e no diário do `docs/plans/PLANO-EVOLUCAO.md`. O ciclo 05 se repete, então não é apagado.

## Material usado sai (Decisão 126)

Relatório, inventário, demo em imagem e questão respondida servem aos prompts que os usam. O PR que conclui o último deles apaga o arquivo, e o ciclo 05 confere o que passou.

1. Procurar quem cita o arquivo (`git grep -n "<nome>"`). Se um prompt aberto, um script ou um teste o usa, ele fica.
2. Levar a regra que ainda vale para a fonte dela. A lista está em [fontes normativas](../docs/desenvolvimento/fontes-normativas.md). Nenhum controle se perde nem enfraquece.
3. Trocar os links pelos do commit, como no prompt executado, e apagar com `git rm`.

`DECISOES.md` e o `CHANGELOG.md` são o registro permanente e não entram nesta regra.

## Encerramento e conferência após o merge

Fonte normativa desde a Estabilização 13b (antes, nas instruções `CLAUDE.md` = `AGENTS.md`, que guardam o gatilho). A skill `conferir-merge` põe estes passos em ordem, e a `preparar-pr` faz o mesmo com os que vêm antes do PR (Decisão 123). Se divergirem, vale este contrato.

**Ao encerrar qualquer prompt**, informe o próximo passo, o nome do próximo prompt e termine com um bloco de texto contendo o comando exato para copiar na próxima sessão. Confira o caminho e a ordem vigente, inclusive partes e ciclos após o merge. **Quando a sessão abre um PR, o comando do próximo prompt só vem depois do merge:** a IA abre o PR (push só com autorização), o dono do projeto aprova e mescla, a IA confere o merge (a `main` atualizada e a CI) e só então entrega o comando. Antes disso, a resposta termina dizendo só o que falta (autorizar o push, aprovar ou mesclar o PR), sem o comando do próximo prompt. Se a execução estiver incompleta, dê o comando de retomada do ponto pendente. Se a fila terminou, diga isso e ofereça um comando de revisão. Não execute o próximo prompt automaticamente.

**Conferência após o merge** (vale para todo PR, de prompt ou não): atualizar a `main` local e confirmar que ela contém o commit do merge. Consultar pelo GitHub CLI o resumo dos checks do PR (`gh pr view <PR> --json state,mergeCommit,statusCheckRollup`) e dos workflows desse commit na `main` (`gh run list --branch main --commit <SHA> --json workflowName,status,conclusion,databaseId`). Com os checks aplicáveis aprovados, encerrar a conferência da CI sem repetir os testes locais. Se a branch do PR estava em dia com a `main` no merge (`git merge-base --is-ancestor <SHA>^1 <SHA>^2` sem erro), o commit do merge tem o mesmo conteúdo que os checks do PR aprovaram: não esperar o CI nem o CodeQL da `main`, só o deploy do Pages, que publica o site. Se a `main` tinha avançado, acompanhar os workflows pendentes desse commit. Acompanhar apenas as execuções pendentes e investigar individualmente os jobs com falha. Se faltar um resultado esperado, verificar o motivo antes de confirmar a aprovação. Essa regra vale só para o pós-merge. Manter o `npm run check` e as demais validações exigidas antes do commit e do PR.

## Padrão das etapas E (Decisão 78)

Vale para os Prompts 1 a 13a do Bloco B, para os 13b a 13d (as antigas etapas E, escritas ou revistas a partir da E14) e para as etapas que os ciclos 05 escreverem. Cada um diz "Segue o padrão das etapas E" e escreve só o que for diferente ou a mais. Se o prompt e o padrão divergirem, vale o prompt, e a divergência vai para o relatório.

1. **Pré-condições:** a etapa anterior da fila e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Entre partes de uma mesma etapa, exigir o merge da parte anterior e reservar o ciclo 05 para depois do merge da última parte. Mudança de tela começa por uma demo em imagem aprovada pelo dono do projeto (Decisão 74). Se o plano passar do tamanho de um PR revisável, parar e propor a divisão; quando o prompt já traz a divisão, cada parte é um PR com a própria versão.
2. **Levantamento:** ler a descrição do PR da etapa anterior (`gh pr list --state merged` para achar o número, `gh pr view <número>`) e o "Diário de aprendizado" do docs/plans/PLANO-EVOLUCAO.md. Regra 68(d): a lógica num módulo puro de `js/study/`, a tela em `js/screens/` e as partes em `js/ui/`, preservando os contratos dos arquivos que o Prompt 2 (a antiga E07) divide (`js/ui/openNotebooks.js`, `js/screens/ManageNotebookScreen.js`). Usar superpowers:test-driven-development. Nada de /cartographer:audit.
3. **Estilo e acessibilidade:** tokens de `css/settings/tokens.css` (claro e escuro), nada que dependa só da cor, teclado em tudo, foco visível e de volta para quem abriu, diálogos por `openDialog`. O visual definitivo é do Prompt 28.
4. **Textos:** nos 8 idiomas, com o teste de paridade; os que saem e não são usados em outro lugar saem também dos catálogos de `js/i18n/`.
5. **Testes:** os dois lados de cada condição; ponta a ponta com o axe, no computador e no celular, para cada fluxo de tela novo ou mudado; a cobertura não cai.
6. **Parar e perguntar:** os itens "Analisar e propor no plano"; qualquer campo novo no Caderno, no progresso ou nos arquivos exportados (regra dos formatos do `CLAUDE.md`); qualquer coisa guardada no navegador. Ideias novas vão para o relatório.
7. **Validação:** `npm run check` e os testes de ponta a ponta das telas mexidas, no Chromium, pela [rotina antes do push](../CONTRIBUTING.md#antes-do-push), que vale também para os prompts que citam `npm run test:e2e`; a CI roda os três navegadores e faz a [repetição no WebKit](../CONTRIBUTING.md#repetição-no-webkit); `npm run epubcheck` quando a etapa mexe no Caderno, no PDF ou no EPUB; superpowers:verification-before-completion antes de declarar pronto; no navegador, claro, escuro e celular (inclusive 320 px), com o roteiro manual do prompt.
8. **Git:** a branch e o commit que o prompt indica. Funcionalidade sobe o segundo número, com a entrada do CHANGELOG; só documentação vai para "Não lançado", sem subir a versão (Decisão 62). PR contra a `main` com o template. Não fazer push sem autorização.
9. **Relatório final:** o do item 9 do contrato, com capturas da tela, testes e cobertura com números e o que muda para os prompts que o próprio prompt cita.
10. **Depois do merge** (da última parte, se houver divisão): executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
