# Tela inicial

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Interface

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível. A faixa "Manual do app" está Oculta até o Prompt 37 (lista `MANUAL_GUIDES` vazia)                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Acesso   | `#/` (início); subpágina Idiomas em `#/idiomas`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Módulos  | [`screens/MenuScreen.js`](../../js/screens/MenuScreen.js), [`screens/LanguagesScreen.js`](../../js/screens/LanguagesScreen.js), [`study/home-actions.js`](../../js/study/home-actions.js), [`ui/homeActions.js`](../../js/ui/homeActions.js), [`ui/chooseNotebook.js`](../../js/ui/chooseNotebook.js), [`ui/fileCheck.js`](../../js/ui/fileCheck.js)                                                                                                                                                                                                               |
| Testes   | [`menu-screen.test.js`](../../tests/menu-screen.test.js), [`main.test.js`](../../tests/main.test.js), [`components.test.js`](../../tests/components.test.js), [`home-actions.test.js`](../../tests/home-actions.test.js), [`home-notebook-choice.test.js`](../../tests/home-notebook-choice.test.js), [`languages-support-screens.test.js`](../../tests/languages-support-screens.test.js), [`screens.test.js`](../../tests/screens.test.js), [`e2e/home.spec.js`](../../e2e/home.spec.js), [`e2e/home-focus-return.spec.js`](../../e2e/home-focus-return.spec.js) |
| Decisões | 74 (tela pelo Caderno), 80 e 81(b) (Criar conteúdo e Continuar), 83(i, j, n), 84(d, e) e 85(f) (cartões e ícones)                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Origem   | [E13](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/E13-tela-inicial-organizada-pelos-cadernos.md)                                                                                                                                                                                                                                                                                                                                                                                                   |

## Objetivo

Começar pelo Caderno e chegar a qualquer funcionalidade em poucos passos, sem perder nenhum caminho antigo.

## Organização (de cima para baixo)

1. **Faixa "Manual do app"** com "Ver na tela", "PDF" e "EPUB": só aparece quando existe o guia do idioma da interface.
2. **Caderno:** [Criar Caderno](notebook-create.md), [Abrir Caderno](notebook-open.md) e [Editar Caderno](notebook-edit.md).
3. **Criar conteúdo:** um cartão por tipo (Idiomas, Documentação, Ler, Diário, Música, Conteúdo livre) e "Mais tipos" ([Criar conteúdo](content-create.md)).
4. **Continuar:** [Abrir conteúdo salvo](content-open-saved.md), [Abrir marcador](bookmark.md), [Verificar arquivo](file-check.md) e a faixa do [Calendário de revisões](review-calendar.md), que só aparece com um Caderno aberto. Com algo para revisar hoje, a faixa tem "Revisar a fila do dia", que abre a [Fila do dia](daily-queue.md).
5. **Rodapé:** a linha [Apoie o projeto](support-page.md).

**Subpágina Idiomas:** Textos, Frases e Palavras, com os mesmos endereços de antes, o [Texto com tradução](content-create.md#texto-com-tradução), que abre o editor geral e volta para cá, e dois cartões: "Caderno", com "Criar Caderno" do tipo Idiomas, e "Continuar", com "Abrir marcador". Os títulos das três telas são "Idiomas · Textos", "Idiomas · Frases" e "Idiomas · Palavras". O link do topo delas volta para quem as abriu (Idiomas, Cadernos abertos, arquivos abertos, Fila do dia, Calendário ou início), com o foco no botão usado. Pelo endereço direto e pelo visualizador, volta para Idiomas. Frases aberta por "Mais tipos" volta ao início.

**Volta à tela inicial:** pelo link do topo ou pelo "voltar" do navegador, o foco vai ao botão ou ao link que abriu a tela: o cartão do conteúdo, "Mais tipos", "Criar", "Abrir" ou "Editar Caderno", "Abrir conteúdo salvo", "Ler" ou a linha "Apoie". Quando não se sabe quem abriu (o endereço direto, por exemplo), vai ao cartão que leva à tela de onde a pessoa veio.

## Regras

- Mudança nesta tela começa por uma demo em imagem aprovada pelo dono do projeto, e nenhum caminho existente se perde (os endereços antigos continuam abrindo as mesmas telas).
- A ajuda de cada cartão diz só o que já existe.
- Editores de cada tipo vivem numa rota e num módulo próprios do `index.html`, não em outro HTML.

## Acessibilidade e idiomas

Todos os itens são botões ou links com rótulo. Os ícones dos cartões têm 32 px. Em 320 px de largura, nada passa da tela. Testado com axe nos três navegadores, no computador e no celular. Textos nos 8 idiomas.

## Evolução

Manual do app ([Prompts 37](../../prompts/abertos/37-guia-de-uso-1-2-conteudo-fonte.md) e [38](../../prompts/abertos/38-guia-de-uso-2-2-8-idiomas.md)) e subtelas ([Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md)). Redesenho: [Prompt 28](../../prompts/abertos/28-redesign-de-layout-ui-ux.md).
