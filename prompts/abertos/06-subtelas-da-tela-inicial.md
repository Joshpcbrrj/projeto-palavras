# PROMPT 6 — Subtelas da tela inicial: cada caminho com a mesma organização

**Critério da revisão de qualidade (Decisão 94)** — Cobrir links antigos, Voltar e restauração de foco em cada subtela.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** As demos deste prompt e as do [Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md) são preparadas numa sessão só, e cada uma é aprovada antes do código do seu prompt (Decisão 102n). O inventário inclui as telas do calendário (4), da fila do dia (4b) e do salvar e conferir arquivo (4c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

```txt
Escopo: as telas e os diálogos que a tela inicial abre (E13 e a etapa base da Decisão 80, Prompt 3) passam a seguir a mesma organização pelo Caderno: título que diz onde a pessoa está, o caminho de volta, a ação principal em destaque e as secundárias agrupadas, sem as divisões antigas por formato que a E13 tirou da tela inicial. Começa por um inventário e por demos (imagens, como a da E13) aprovadas pelo dono do projeto antes de codificar. Fica para depois: o visual definitivo (Prompt 28, com a "Direção visual" do PLANO-EVOLUCAO.md); o nome SkillHNotes (Prompt 32); funcionalidade nova em qualquer tela.

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 6 (a antiga etapa E16 da série E, Decisão 48). Decisão 74 (c) (pedido do dono do projeto durante a E12, 12/12/2026). A E13 reorganizou a tela inicial pelo Caderno e levou cada entrada ao destino que já existia; o Prompt 3 trocou a parte de baixo por "Criar conteúdo" e "Continuar", criou o editor geral, o conteúdo avulso e a Nota e trocou "Lição" por "Conteúdo"; o Prompt 4 criou o calendário; o Prompt 5, o visualizador de arquivos. As subtelas ainda têm a organização antiga: a tela Revisar com as áreas PDF, EPUB e Cadernos (Prompt 25 (feito), Decisão 8), o Gerenciar separado por formato, as telas Textos, Frases e Palavras pensadas como a entrada do app, e diálogos que cresceram etapa a etapa (E10 a E12). Decisões 8, 50, 53, 67 (CSS por área), 68 (telas por responsabilidade), 71, 73, 74, 80 e 81. Ler as descrições dos PRs da E13, do Prompt 3, do Prompt 4 e do Prompt 5 (não só o da etapa anterior).
Origem: pedido do dono do projeto, 12/12/2026: "Quero cuidar também das subtelas que abrem a partir da tela principal." Depende do Prompt 5.

Tarefa: Fazer cada tela aberta a partir da tela inicial falar a mesma língua dela, sem perder função nenhuma.

## 1. Pré-condições e divisão
- O Prompt 5 (as duas partes) e o ciclo 05 dela estão mesclados na `main`.
- A primeira entrega é o inventário e as demos (item 3.1), só documentação, com parada para a aprovação; o plano das partes de código vem depois, a partir do que foi aprovado (sugestão: 1/3 tela Revisar e Cadernos abertos; 2/3 Gerenciar e diálogos do Caderno e da lição; 3/3 subpágina Idiomas e as telas de estudo). Cada parte é um PR com a própria versão.

## 2. Levantamento antes de editar
- A tabela "Sem perder caminhos" do relatório da E13 e a lista das subtelas que ela deixou para o Prompt 6.
- Telas: js/screens/ReviewScreen.js (áreas PDF, EPUB e Cadernos abertos; os leitores js/ui/pdfViewer.js e js/ui/epubViewer.js), js/screens/ManageNotebookScreen.js (PDF e EPUB), js/screens/TextScreen.js e js/screens/StudyScreen.js (Textos, Frases e Palavras, com a área de exportação), a subpágina Idiomas, a página "Apoie" (E13), a tela do calendário (Prompt 4), o visualizador de arquivos (Prompt 5) e, se o Prompt 38 já estiver feito, a leitura do manual na tela.
- O editor geral (Prompt 3) e o "Adicionar ao caderno".
- Diálogos: js/ui/writtenLesson.js (Criar Caderno), js/ui/editNotebook.js e js/ui/restrictedType.js (Editar Caderno, Tornar Misto e Desfazer), js/ui/notebookEdit.js e js/ui/lessonDetailsForm.js (Editar lição), js/ui/notebookActions.js (Incrementar ao Caderno), js/ui/notebookDownload.js, js/ui/notebookNotes.js e o diálogo de escolher o Caderno (E13).
- O card "Cadernos abertos" (js/ui/openNotebooks.js): as ações que ele reúne hoje e em que ordem.
- css/screens/home.css (e os outros arquivos de css/screens/ que essas telas usarem); e2e/ de cada uma.
- Inventariar módulos e estilos já separados por Prompts 1 e 2. Manter contratos de escolha e foco. Reservar o visual definitivo ao Prompt 28.

## 3. O que muda (Decisão 74c)
### 3.1 Inventário e demos (primeira entrega, sem código do app)
- Uma tabela com cada subtela: como se chega nela a partir da tela inicial, o que ela faz, as ações (principal e secundárias), o que está fora do lugar e a proposta.
- Uma demo por subtela que muda (imagem com o HTML ao lado, em prompts/planejamento/saidas/, como a da E13), no tema escuro e no celular para as telas principais.
- Parar e pedir a aprovação de cada demo. Só o que for aprovado entra no plano das partes.

### 3.2 Regras comuns (valem para todas as subtelas)
- **Decidido:** cada tela tem um título que diz onde a pessoa está ("Cadernos abertos", "Gerenciar Caderno", "Idiomas · Palavras") e o caminho de volta (para a tela de onde veio, ou para o início).
- **Decidido:** uma ação principal por tela, em destaque; as outras agrupadas por assunto (estudar, editar, baixar). Nada some: o que muda de lugar entra na tabela do item 4.
- **Decidido:** o formato do arquivo (PDF, EPUB, JSON) deixa de ser o primeiro nível da organização: a pessoa escolhe o Caderno e o que quer fazer; o formato aparece onde importa (abrir e baixar).
- **Decidido:** os mesmos nomes em toda parte ("Criar Caderno", "Abrir Caderno", "Editar caderno", "Criar conteúdo", "Editar conteúdo", "Salvar avulso", "Adicionar ao caderno", "Calendário de revisões"), iguais aos da tela inicial, e os termos da revisão do CLAUDE.md ("Entendi", "Revisar", "Lembrei", "Preciso rever").
- **Decidido:** o atalho do calendário (Prompt 4) aparece onde a pessoa decide o que revisar (o card "Cadernos abertos" e o fim de uma revisão).

### 3.3 O que propor para cada grupo (no inventário)
- **Tela Revisar e Cadernos abertos:** se as áreas PDF e EPUB viram uma só ("Abrir arquivo", como na tela inicial) e se o card "Cadernos abertos" vira a tela principal do Caderno aberto (título, tipo, próxima revisão, lições, notas e as ações agrupadas).
- **Gerenciar Caderno:** se o Gerenciar PDF e o EPUB viram uma tela só, que reconhece o formato pelo arquivo (as rotas antigas continuam abrindo).
- **Fora desta etapa:** os dois níveis do "Editar caderno" (os dados do Caderno e cada conteúdo) são do Prompt 7 (Decisão 81g); o inventário só registra onde eles vão entrar.
- **Diálogos do Caderno e do conteúdo:** ordem dos campos, o que fica em "Mais opções", e se algum diálogo grande vira tela.
- **Idiomas e telas de estudo:** o caminho Idiomas → modo → estudo → exportação, e onde o "Criar Caderno de Idiomas", o "Incrementar ao Caderno" e o "Adicionar ao caderno" (Prompt 3) aparecem no fim do estudo.

## 4. Sem perder caminhos
Para cada parte, a tabela de cada ação antes e depois, no plano e no relatório. Os endereços antigos continuam abrindo a mesma tela.

## 5. Textos
Os textos novos e os que mudam.

## 6. Testes
- Cada ação da tabela do item 4 leva ao mesmo resultado de antes.
- O caminho de volta de cada tela, entrando pela tela inicial e pelo endereço direto.
- As telas unificadas (se aprovadas) com cada formato: um Caderno em PDF, EPUB e JSON.
- Ponta a ponta de cada subtela que mudou; atualizar os arquivos de e2e/ que dependiam da organização antiga.

## 7. Critérios de aceitação
- As subtelas seguem as regras do item 3.2 e as demos aprovadas.
- Nenhuma função se perde, e os endereços antigos continuam valendo.
- O formato do Caderno, do progresso e dos arquivos exportados não muda.

## 8. Parar e perguntar (além do padrão)
- As demos (item 3.1), antes de qualquer código.
- O plano de cada parte, depois das demos.
- Qualquer funcionalidade nova.

## 9. Documentação
README.md, docs/ARQUITETURA.md (telas, rotas e o que mudou de lugar), o "Ajuste" no Prompt 28 (o que já foi organizado e o que fica para o visual), e o CHANGELOG a cada parte.

## Validação (roteiro manual)
Em cada parte, no navegador: comparar com as demos aprovadas e percorrer a tabela do item 4.

## Git
- Branches: `docs/subtelas-inventario` (inventário e demos, só documentação: entrada na seção "Não lançado" do CHANGELOG, sem subir a versão) e `feat/subtelas-N-de-M` para cada parte de código.
- Commits: `docs: inventory and demos of the screens opened from the home screen` e `feat: organize <grupo> like the home screen`.

## Relatório final (além do padrão)
De cada entrega: a tabela do inventário ou do item 4, as demos aprovadas, capturas antes e depois e os contratos dos Prompts 1 e 2 preservados e o que muda para o Prompt 28.
```
