# PROMPT 4e — Correções de foco, fala, telas estreitas e tradução

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Abaixo, só o que é deste prompt.

## Objetivo

Corrigir os defeitos reais que restam na lista ["Defeitos reais achados no app, fora da conta"](../planejamento/saidas/04d-piloto-chrome-devtools.md#defeitos-reais-achados-no-app-fora-da-conta), do piloto do Prompt 4d.

## Pré-condições

[PR #197](https://github.com/Joshpcbrrj/projeto-palavras/pull/197) (3.57.2), com as duas primeiras correções da lista, mesclado e conferido na `main`. Executar antes do Prompt 5 (Decisão 117). É correção: sem ciclo 05 depois.

## Como executar

- Cinco partes, cada uma num PR `fix/` próprio, com versão patch. Uma parte só começa depois do merge da anterior.
- Em cada parte: reproduzir na `main`, mostrar a causa e o plano, aguardar aprovação, escrever o teste que falha e só então corrigir.
- As causas abaixo vêm de leitura do código: são hipóteses. Se um defeito não se reproduzir, registrar no relatório do piloto e não mudar o código por ele.
- Marcar cada item corrigido no relatório do piloto, com a versão, e anotar aqui o andamento das partes.

## Partes

### 1. Foco visível (feito, 3.57.3)

- **Anel some** em `.btn--primary`, `.btn--success` e no botão de tema (`.btn--top`): o `box-shadow` deles, em `css/components/button.css` e `css/layout/structure.css`, vence o `:focus-visible` de `css/base/reset.css`, que também tira o `outline`.
- **Anel fraco** nos outros controles: `--sombra-foco`, em `css/settings/tokens.css`, parece ficar abaixo de 3:1. Conferir também os componentes que repetem essa sombra.
- **Barra de baixo cobre o botão em foco** até 760 px: nada reserva o espaço da `.nav-mobile` na rolagem.

Mostrar capturas do anel novo, no claro e no escuro, e aguardar aprovação.

**Aceite:** anel visível em todos os controles, com 3:1 ou mais nos dois temas; com Tab e Shift+Tab, em 390 e 320 px, a barra não cobre o controle em foco.

**Resultado:** anel único em `outline`, com o token `--foco`; também voltou na aba selecionada e no seletor de idioma. Exceção aprovada pelo dono: numa área de texto alta, a barra pode cobrir a base do campo. Testes em `e2e/focus.spec.js`. No Firefox, só o CSS não bastou: `js/ui/focusScroll.js` completa a rolagem depois do Tab.

### 2. Foco que se perde (feito, 3.57.4)

- **MP3:** mudar predefinição, repetições, pausa ou caixas redesenha o diálogo (`draw`, em `js/ui/mp3Dialog.js`, e `update`, em `js/ui/dialog.js`), e o foco vai para o `body`.
- **Card do Caderno redesenhado:** `openNotes`, `editOpenNotebook` (resultado `lesson`) e `editOpenLesson`, em `js/ui/openNotebooks/actions.js`; `compareOpenCopies` e `keepOpenCopy`, em `js/ui/openNotebooks/conflict.js`.
- **"Refazer o Caderno":** o botão é desativado antes da confirmação, e o foco se perde ao confirmar ou cancelar (`rebuildJson`, em `js/ui/openNotebooks/actions.js`; o equivalente em `js/screens/manage/upload.js`; `openAppendLesson`, em `js/ui/notebookActions/append.js`).

**Aceite:** o foco volta ao mesmo controle ou, se ele não existe mais, ao equivalente no card novo. Se a correção mexer na ordem do Tab, um grupo de rádios sem nenhum marcado continua alcançável, como em "Adicionar ao caderno".

**Resultado:** os casos se reproduziram nos três navegadores. `update` de `js/ui/dialog.js` mantém o foco no controle de mesmo `id`, e `returnFocus` acha o botão redesenhado. Destinos aprovados pelo dono, quando o botão usado some: "Editar Caderno" (conflito e refazer, no card e no Gerenciar) e "Tipo do conteúdo" (refazer em "Incrementar ao Caderno"). A ordem do Tab não mudou. Testes em `e2e/focus-return.spec.js`.

### 3. Fala que continua na tela Texto (feito, 3.57.5)

- Ao passar de Ouvir para Editar, a tradução, o teste de voz e a frase da lacuna continuam falando: `changeMode`, em `js/screens/TextScreen.js`, só para o leitor.
- Ao sair com a lacuna tocando, aparece um aviso falso de falha: `listenCloze`, em `js/screens/text/cloze.js`, não confere se o exercício ainda está na tela.

**Aceite:** trocar de aba ou sair silencia tudo, sem aviso. Uma falha real, com o exercício aberto, continua avisando.

**Resultado:** os dois defeitos se reproduziram nos três navegadores. `changeMode` cancela toda fala, e `turn`, em `js/audio/speaker.js`, distingue interrupção de falha; por isso, ouvir a lacuna de novo ou começar outra fala também não avisa mais. Testes em `e2e/text-speech.spec.js`. Dois defeitos vizinhos foram só relatados, no relatório do piloto.

### 4. Telas estreitas (feito, 3.57.6)

- Até 400 px, o total do dia e os atrasados se sobrepõem na grade (`css/screens/calendar.css`).
- Em 320 px e em francês, "Aujourd'hui" sai da tela (`.calendar__month-bar`).
- Até 380 px, o código do idioma aparece cortado no topo (`.top-language select`).

**Aceite:** em 320, 360 e 400 px, nos 8 idiomas e nos dois temas, nada se sobrepõe, é cortado ou cria rolagem horizontal. Testar um dia com total e atrasados de dois dígitos.

**Resultado:** a sobreposição e a saída da tela se reproduziram nos três navegadores. O código do idioma era cortado no Chromium até 380 px e no WebKit também em 400 px; no Firefox, não. Correção só em CSS, com três escolhas aprovadas pelo dono: célula do mês mais alta até 400 px, barra do mês mais compacta (quebra de linha só se faltar lugar) e seta do seletor desenhada pelo app em todas as larguras. Testes em `e2e/narrow-screens.spec.js`.

### 5. Tradução que repete trabalho

Em `js/services/i18n/observer.js`, `translateSubtree` duplica os nós que só têm espaços, porque o início e o fim do recorte se sobrepõem. A regravação aciona o observador, que percorre o bloco de novo, até em português.

Medir antes e depois, com o mesmo Caderno fictício grande: regravações, chamadas e tempo de abertura.

**Aceite:** nós só com espaços não mudam; abrir uma tela em português não regrava texto que já está certo; trocar de idioma várias vezes e voltar devolve os textos originais; o texto da pessoa continua sem tradução.

## Exclusões

Redesenho visual (Prompt 28), outros defeitos encontrados no caminho (só relatar) e a rolagem do leitor no WebKit, que o piloto não confirmou.

## Validação

`npm run check` e ponta a ponta das telas mexidas no Chromium, em computador e celular, com axe. Usar também o Firefox e o WebKit nas partes 1, 2 e 4, antes do push. Atualizar as páginas de `docs/funcionalidades/` afetadas e o CHANGELOG.

## Parar e perguntar

Antes de qualquer texto novo na interface, mudança de formato de arquivo ou mudança de layout além do necessário. Push e PR só com autorização.

## Rastreabilidade

ID novo da [Decisão 117](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): cada defeito reproduzido na `main` antes da correção e coberto por um teste que falhava, sem mudar o que já funciona.

## Encerramento

Depois do merge da quinta parte, a fila volta ao [Prompt 5](05-visualizador-de-arquivos.md).
