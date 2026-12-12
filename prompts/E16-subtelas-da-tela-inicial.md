# PROMPT E16 — Subtelas da tela inicial: cada caminho com a mesma organização

- [ ] Feito

```txt
Escopo: as telas e os diálogos que a tela inicial da E13 abre passam a seguir a mesma organização pelo Caderno: título que diz onde a pessoa está, o caminho de volta, a ação principal em destaque e as secundárias agrupadas, sem as divisões antigas por formato que a E13 tirou da tela inicial. Começa por um inventário e por demos (imagens, como a da E13) aprovadas pelo dono do projeto antes de codificar. Fica para depois: o visual definitivo (Prompt 43, com a "Direção visual" do PLANO-EVOLUCAO.md); a divisão dos arquivos das telas (E07) e do CSS (E06), salvo o que o plano mostrar que precisa vir antes; o nome SkillHNotes (Prompt 46); funcionalidade nova em qualquer tela.

Contexto: Projeto SkillHNotes, etapa E16 da série E (Decisão 48). Decisão 74 (c) (pedido do dono do projeto durante a E12, 12/12/2026). A E13 reorganizou a tela inicial pelo Caderno e levou cada entrada ao destino que já existia; a E14 criou o calendário; a E15, o visualizador de arquivos. As subtelas ainda têm a organização antiga: a tela Revisar com as áreas PDF, EPUB e Cadernos (Prompt 25, Decisão 8), o Gerenciar separado por formato, as telas Textos, Frases e Palavras pensadas como a entrada do app, e diálogos que cresceram etapa a etapa (E10 a E12). Decisões 8, 50, 53, 67 (CSS por área), 68 (telas por responsabilidade), 71, 73 e 74. Ler os relatórios dos PRs da E13, da E14 e da E15 e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto, 12/12/2026: "Quero cuidar também das subtelas que abrem a partir da tela principal." Depende da E15.

Tarefa: Fazer cada tela aberta a partir da tela inicial falar a mesma língua dela, sem perder função nenhuma.

## 1. Pré-condições
- A E15 (as duas partes) e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- A E16 é feita em partes. A primeira entrega é o inventário e as demos (item 3.1), com parada para a aprovação; o plano das partes de código vem depois, a partir do que foi aprovado (sugestão: 1/3 tela Revisar e Cadernos abertos; 2/3 Gerenciar e diálogos do Caderno e da lição; 3/3 subpágina Idiomas e as telas de estudo). Cada parte é um PR revisável, com a própria versão.

## 2. Levantamento antes de editar
- A tabela "Sem perder caminhos" do relatório da E13 e a lista das subtelas que ela deixou para a E16.
- Telas: js/screens/ReviewScreen.js (áreas PDF, EPUB e Cadernos abertos; os leitores js/ui/pdfViewer.js e js/ui/epubViewer.js), js/screens/ManageNotebookScreen.js (PDF e EPUB), js/screens/TextScreen.js e js/screens/StudyScreen.js (Textos, Frases e Palavras, com a área de exportação), a subpágina Idiomas, a página "Apoie" (E13), a tela do calendário (E14), o visualizador de arquivos (E15) e, se o Prompt 52 já estiver feito, a leitura do manual na tela.
- Diálogos: js/ui/writtenLesson.js (Criar Caderno e Nova lição), js/ui/editNotebook.js e js/ui/restrictedType.js (Editar Caderno, Tornar Misto e Desfazer), js/ui/notebookEdit.js e js/ui/lessonDetailsForm.js (Editar lição), js/ui/notebookActions.js (Incrementar ao Caderno), js/ui/notebookDownload.js, js/ui/notebookNotes.js e o diálogo de escolher o Caderno (E13).
- O card "Cadernos abertos" (js/ui/openNotebooks.js): as ações que ele reúne hoje e em que ordem.
- css/screens.css nas seções dessas telas; e2e/ de cada uma.
- Prompt 43, E06 e E07: o que cada um vai fazer, para a E16 não fazer o trabalho deles; se a E07 precisar vir antes de uma parte (por exemplo, a tela Revisar grande demais para mexer sem dividir), propor a troca no plano.
- Usar superpowers:test-driven-development nas partes de código. Nada de /cartographer:audit.

## 3. O que muda (Decisão 74c)
### 3.1 Inventário e demos (primeira entrega, sem código do app)
- Uma tabela com cada subtela: como se chega nela a partir da tela inicial, o que ela faz, as ações (principal e secundárias), o que está fora do lugar e a proposta.
- Uma demo por subtela que muda (imagem com o HTML ao lado, em prompts/planejamento/saidas/, como a da E13), no tema escuro e no celular para as telas principais.
- Parar e pedir a aprovação de cada demo. Só o que for aprovado entra no plano das partes.

### 3.2 Regras comuns (valem para todas as subtelas)
- **Decidido:** cada tela tem um título que diz onde a pessoa está ("Cadernos abertos", "Gerenciar Caderno", "Idiomas · Palavras") e o caminho de volta (para a tela de onde veio, ou para o início).
- **Decidido:** uma ação principal por tela, em destaque; as outras agrupadas por assunto (estudar, editar, baixar). Nada some: o que muda de lugar entra na tabela do item 4.
- **Decidido:** o formato do arquivo (PDF, EPUB, JSON) deixa de ser o primeiro nível da organização: a pessoa escolhe o Caderno e o que quer fazer; o formato aparece onde importa (abrir e baixar).
- **Decidido:** os mesmos nomes em toda parte ("Criar Caderno", "Abrir Caderno", "Editar Caderno", "Nova lição", "Editar lição", "Calendário de revisões"), iguais aos da tela inicial, e os termos da revisão do CLAUDE.md ("Entendi", "Revisar", "Lembrei", "Preciso rever").
- **Decidido:** o atalho do calendário (E14) aparece onde a pessoa decide o que revisar (o card "Cadernos abertos" e o fim de uma revisão).

### 3.3 O que propor para cada grupo (no inventário)
- **Tela Revisar e Cadernos abertos:** se as áreas PDF e EPUB viram uma só ("Abrir arquivo", como na tela inicial) e se o card "Cadernos abertos" vira a tela principal do Caderno aberto (título, tipo, próxima revisão, lições, notas e as ações agrupadas).
- **Gerenciar Caderno:** se o Gerenciar PDF e o EPUB viram uma tela só, que reconhece o formato pelo arquivo (as rotas antigas continuam abrindo).
- **Diálogos do Caderno e da lição:** ordem dos campos, o que fica em "Mais opções", e se algum diálogo grande vira tela.
- **Idiomas e telas de estudo:** o caminho Idiomas → modo → estudo → exportação, e onde o "Criar Caderno de Idiomas" e o "Incrementar ao Caderno" aparecem no fim do estudo.

## 4. Sem perder caminhos
Para cada parte, a tabela de cada ação antes e depois, no plano e no relatório. Os endereços antigos continuam abrindo a mesma tela.

## 5. Textos nos 8 idiomas
Os textos novos e os que mudam, com o teste de paridade; os que saem e não são usados em outro lugar saem dos catálogos.

## 6. Testes (os dois lados de cada condição)
- Cada ação da tabela do item 4 leva ao mesmo resultado de antes.
- O caminho de volta de cada tela, entrando pela tela inicial e pelo endereço direto.
- As telas unificadas (se aprovadas) com cada formato: um Caderno em PDF, EPUB e JSON.
- Ponta a ponta com o axe, no computador e no celular, de cada subtela que mudou; atualizar os arquivos de e2e/ que dependiam da organização antiga. A cobertura não cai.

## 7. Critérios de aceitação
- As subtelas seguem as regras do item 3.2 e as demos aprovadas.
- Nenhuma função se perde, e os endereços antigos continuam valendo.
- O formato do Caderno, do progresso e dos arquivos exportados não muda.

## 8. Parar e perguntar
- As demos (item 3.1), antes de qualquer código.
- O plano de cada parte, depois das demos.
- Qualquer mudança de formato, qualquer coisa guardada no navegador e qualquer funcionalidade nova.
- Ideias novas vão para o relatório.

## 9. Documentação
README.md, docs/ARQUITETURA.md (telas, rotas e o que mudou de lugar), o "Ajuste" no Prompt 43 (o que já foi organizado e o que fica para o visual) e na E07 (os arquivos que mudaram), e o CHANGELOG a cada parte.

## Validação
Em cada parte: `npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a parte mexe com `--project=webkit --repeat-each=5`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): comparar com as demos aprovadas e percorrer a tabela do item 4.

## Git
- Branches: `docs/subtelas-inventario` (inventário e demos, só documentação, sem subir a versão: entrada na seção "Não lançado" do CHANGELOG) e `feat/subtelas-N-de-M` para cada parte de código.
- Commits: `docs: inventory and demos of the screens opened from the home screen` e `feat: organize <grupo> like the home screen`.
- Versão: cada parte de código é funcionalidade e sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
De cada entrega: a tabela do inventário ou do item 4, as demos aprovadas, capturas antes e depois, testes (com números), cobertura e o que muda para a E06, a E07 e o Prompt 43.

Depois do merge da última parte, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
