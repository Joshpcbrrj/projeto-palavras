# PROMPT 2 — Telas em JS divididas por responsabilidade

- [ ] Feito

**Decisões do levantamento (17/12/2026, dono do projeto):** (D1) duas partes, cada uma com o próprio PR e a própria versão, e o ciclo 05 só depois da 2/2: **1/2** StudyScreen e TextScreen (3.42.2, feita); **2/2** ManageNotebookScreen, ReviewScreen, `js/ui/openNotebooks.js` e `js/ui/notebookActions.js` (3.42.3). `js/ui/mp3Dialog.js` (440 linhas, uma função) e `js/ui/notebookNotes.js` (402, só o painel de notas) ficam como estão. (D2) Cada módulo exporta funções com a tela como primeiro parâmetro, e a classe mantém um método de mesmo nome que só repassa a chamada (a interface, os testes e as subclasses do Gerenciar ficam iguais). (D3) Saem para `js/study/` a lógica do quiz (`quiz-options.js`), a comparação do ditado (`dictation-compare.js`) e o pacote exportado (`study-export.js`), com 100% de cobertura. (D4) Constantes que os módulos novos precisam saem para um módulo próprio, que o arquivo original reexporta; `madge --circular` com zero ciclos. **Decisões da parte 2/2 (17/12/2026, dono do projeto):** (Q1) uma pasta por arquivo dividido: `js/screens/manage/`, `js/screens/review/`, `js/ui/openNotebooks/` e `js/ui/notebookActions/`. (Q2) `openNotebooks.js` guarda o estado da visita; `card.js` só desenha, com a lista de Cadernos por parâmetro, e `actions.js` recebe um objeto `visit` (ler e trocar o estado) como primeiro parâmetro. (Q3) Os arquivos abertos da tela Revisar ficam num módulo de estado próprio (`js/screens/review/state.js`), com uma função para cada alteração, no mesmo desenho de `openNotebooks.js`; o dono preferiu esta opção à de deixar a lista na tela, e a recomendação foi revista. (Q4) As regras sem DOM do Gerenciar (a descrição do "Editar Caderno" e a chave dos níveis) vão para `js/study/manage-session.js`, com teste próprio. Para retomar a 2/2: `Execute a parte 2/2 do prompt prompts/abertos/02-telas-em-js-divididas-por-responsabilidade.md`.

```txt
Segue o padrão das etapas E de prompts/README.md. Antes de cada parte, apresentar um único quadro de decisões (Decisão 79). Para cada questão, indicar estado, evidência, alternativas incluindo manter como está, consequências, recomendação, bloqueio e critério de aceite. Preservar respostas e observações do dono. Só reabrir confirmações diante de conflito ou evidência nova, explicando a divergência. Indicar quando retomar as adiadas e perguntar só pelas abertas que bloqueiam.

Escopo: dividir as telas grandes de js/screens/ e js/ui/ em módulos por responsabilidade (Decisão 68), sem mudar o comportamento: mesmos ids, seletores, atributos `data-*`, textos e chaves de tradução, eventos, formatos e fluxos. A tela fica igual e os testes existentes passam sem mudar o que conferem. Fica para depois: os módulos de formato, exportação e recuperação (js/pdf/, js/epub/, js/study/notebook-recovery.js), que são do Prompt 29, porque o 31 e o 32 mexem neles; o visual (Prompt 28); os nomes do rebrand (Prompt 32). Os catálogos de js/i18n/ não são divididos.

Contexto: Projeto SkillHNotes, Prompt 2 (a antiga etapa E07 da série E, Decisão 48). Decisão 68 (telas por responsabilidade), que revê o item N1 do PLANO-DE-MELHORIAS.md; Decisão 67 (a mesma ideia, para o CSS, no Prompt 1); convenções do CLAUDE.md (lógica fora de js/screens/, template tag `html`, nomes em inglês, `APP_FILES` do sw.js, regra da versão da Decisão 62). Ler o que as etapas anteriores registraram no "Diário de aprendizado" do PLANO-EVOLUCAO.md e o relatório do Prompt 1 (PR #106): o CSS já está em pastas por camada (css/screens/<área>.css, Decisão 82), e a divisão das telas não mexe nele.
Origem: pedido do dono do projeto ao analisar o Prompt 1 (11/12/2026): ver se as classes e os arquivos de JavaScript também podiam ser divididos, como boa prática.

Tarefa: Separar as responsabilidades das telas maiores em módulos menores, com a tela como orquestradora, para a etapa base da Decisão 80 (Prompt 3: o editor geral com rota e módulo próprios, Decisão 80e), o Bloco C (fonética, rōmaji, camadas do texto) e o redesign (Prompt 28) trabalharem sobre arquivos organizados.

## 1. Pré-condições
- O Prompt 1 e seu ciclo 05 estão mesclados na `main` e `npm run check` passa.

## 2. Levantamento antes de editar (sem editar arquivos)
- Medir de novo as linhas de js/screens/ e js/ui/ na `main` do momento. Preservar rotas diretas, identidade do Caderno (a seleção por ID no Gerenciar, da E13), pendências na visita, download assíncrono, cancelamento e retorno de foco. Revalidar os dois formatos. Referência do ciclo 05 do Prompt 1 (17/12/2026, linhas totais): StudyScreen.js 1.727, TextScreen.js 1.472, ManageNotebookScreen.js 1.006, js/ui/openNotebooks.js 776, ReviewScreen.js 729, js/ui/notebookActions.js 671, js/ui/mp3Dialog.js 440, js/ui/notebookNotes.js 402. Os módulos que a E13 já separou (js/study/home-actions.js, js/ui/homeActions.js, js/ui/chooseNotebook.js, js/ui/notebookCalendar.js) ficam como estão.
- Tamanho: são cerca de 6.000 linhas em seis candidatos. Se o plano passar do tamanho de um PR revisável, parar e propor a divisão em partes (por exemplo, 1/2 StudyScreen e TextScreen; 2/2 Gerenciar, Revisar, openNotebooks e notebookActions), cada uma com o próprio PR e a própria versão, e o ciclo 05 só depois da última.
- Critério para dividir: o arquivo passa de umas 600 linhas e mistura responsabilidades (montar HTML, ligar eventos, regra de negócio, áudio, download). Arquivo grande com uma responsabilidade só fica como está, com o motivo no relatório.
- Mapear as responsabilidades de cada candidato. Exemplo: a StudyScreen segue os passos da tela (Material e texto, Configurar, Estudar com quiz e ditado, Resultado com a exportação), e cada passo tem o próprio `…Html()` e `bind…()`.
- Separar o que é lógica pura (vai para js/study/, js/text/ ou o módulo da área, testável sem DOM) do que é DOM e efeito (fica em js/screens/ ou js/ui/).
- Propor no plano a lista de módulos novos (por exemplo, js/screens/study/settings.js, quiz.js, dictation.js, result.js), com as linhas de cada um, o que vai em cada um e como a tela os chama. Apontar dependências em ciclo e estado compartilhado, e dizer como serão evitados. Aguardar aprovação.
- Registrar no plano onde o editor geral do Prompt 3 vai entrar (uma rota como `#/conteudo/<tipo>` e um módulo próprio em js/screens/, Decisão 80e), para a divisão deixar o lugar pronto, sem criar a tela.
- Nada de /cartographer:audit; o /cartographer:map só se o grafo ajudar a ver os ciclos.

## 3. Divisão (somente após aprovação)
- Mover métodos e funções inteiros, sem reescrever a lógica. A classe da tela continua sendo o ponto de entrada usado pelo roteador, com a mesma interface (`build`, `unmount`, `canLeave` e o que mais o roteador chama).
- Os módulos novos recebem o que precisam por parâmetro (o estado, o elemento raiz, as funções de callback), sem importar a tela de volta e sem efeitos na importação.
- HTML só com a template tag `html` de js/core/dom.js; diálogos só com `openDialog`, `escolher` e `confirmar`; estilos não mudam (o CSS já está por área desde o Prompt 1).
- Nomes de arquivos, funções e variáveis em inglês. As chaves de tradução não mudam.
- Cada arquivo novo no `APP_FILES` do sw.js.
- Um tema por commit (uma tela por commit), com os testes passando a cada passo.

## 4. Testes
- Os testes existentes passam sem mudar o que conferem; só os imports mudam, se precisar.
- A lógica pura que sair das telas ganha teste próprio; o que for para js/study/ fica com 100% de cobertura, como a CI exige.
- A cobertura total não cai, e o teste do `APP_FILES` passa com a lista nova.
- Os testes de ponta a ponta passam em todos os navegadores, com o axe. Não há fluxo novo de tela, então não há teste e2e novo.

## 5. Parar e perguntar
- Se alguma divisão só funcionar mudando o comportamento, um id, um seletor, um texto ou a interface que o roteador usa.
- Se a divisão pedir mudança nos módulos de formato, exportação ou recuperação (isso é do Prompt 29).
- Se o levantamento mostrar que algum candidato não vale a divisão.

## 6. Documentação
docs/ARQUITETURA.md: as pastas novas em js/screens/ (e js/ui/, se houver), o que vai em cada módulo e a regra "lógica nova de uma tela vai para o módulo da área dela" (Decisão 68d). PLANO-DE-MELHORIAS.md: no item N1, o que foi dividido. CONTRIBUTING.md, se fala da organização das telas. CHANGELOG.

## Validação
`npm run check` e `npm run test:e2e`. Rodar `/code-review` sobre o diff do PR. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): percorrer as telas divididas (estudo com quiz e ditado, texto, revisar, Gerenciar PDF e EPUB, Cadernos abertos com as notas) e conferir que nada mudou; no app instalado, que a versão nova baixa os arquivos novos sem a rede.

## Git
- Branch: `refactor/telas-por-responsabilidade`.
- Commit final: `refactor: split large screens by responsibility`.
- Versão: muda arquivos publicados sem funcionalidade nova, sobe o terceiro número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Arquivos antes e depois, com as linhas de cada um; o que foi para cada módulo; candidatos que ficaram como estão e por quê; ciclos de dependência evitados; testes e cobertura (com números); e o que o Prompt 3, o Prompt 29 e o Prompt 28 precisam saber.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
