# Gerenciar Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Acesso   | "Editar Caderno" → "Gerenciar páginas e conteúdos", na tela inicial ou no card; ou os endereços `#/gerenciar-pdf` e `#/gerenciar-epub`, a mesma tela com cada vista                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Módulos  | [`study/notebook-manage.js`](../../js/study/notebook-manage.js), [`study/manage-session.js`](../../js/study/manage-session.js), [`study/manage-download.js`](../../js/study/manage-download.js), [`application/manage-download.js`](../../js/application/manage-download.js), [`study/notebook-file-types.js`](../../js/study/notebook-file-types.js), [`screens/ManageNotebookScreen.js`](../../js/screens/ManageNotebookScreen.js) e [`screens/manage/`](../../js/screens/manage/), [`ui/pdfViewer.js`](../../js/ui/pdfViewer.js), [`ui/epubViewer.js`](../../js/ui/epubViewer.js), `notebookPageMap` em [`pdf/notebook.js`](../../js/pdf/notebook.js)           |
| Testes   | [`notebook-manage.test.js`](../../tests/notebook-manage.test.js), [`manage-session.test.js`](../../tests/manage-session.test.js), [`manage-pdf-screen.test.js`](../../tests/manage-pdf-screen.test.js), [`manage-epub-screen.test.js`](../../tests/manage-epub-screen.test.js), [`manage-view.test.js`](../../tests/manage-view.test.js), [`manage-boundaries.test.js`](../../tests/manage-boundaries.test.js), [`pdf-viewer.test.js`](../../tests/pdf-viewer.test.js), [`epub-viewer.test.js`](../../tests/epub-viewer.test.js), [`notebook-epub-sections.test.js`](../../tests/notebook-epub-sections.test.js), [`e2e/manage.spec.js`](../../e2e/manage.spec.js) |
| Formatos | [FORMATO-CADERNO, "Gerenciar Caderno", "Mapa de páginas" e "Seções no EPUB"](../FORMATO-CADERNO.md#gerenciar-caderno-prompt-24-feito-fase-p8a)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Decisões | 124 (b, uma tela só), 8, 21 (mapa e numeração), 23, 44 (renomear), 53 (modo de revisão), 9 (não conta como dia de estudo)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Origem   | [Prompt 24 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/0cdc73635275b3c8018f78c0babb3be55c80a34b/prompts/feitos/24-operacoes-do-gerenciar-caderno-e-mapa-de.md), [Prompt 25 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/bd2ed3efe0d6cea944d91e12bbadbe10c5e5adb0/prompts/feitos/25-gerenciar-caderno-em-pdf-e-menu-dividido.md), [Prompt 26 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/098f805f029acd2bcdb72223746df73d1d53f68a/prompts/feitos/26-gerenciar-caderno-em-epub.md)                                                                                                                                 |

## Objetivo

Editar o Caderno inteiro vendo como ele fica no livro: as páginas do PDF ou os capítulos do EPUB.

## Fluxo normal

1. A pessoa envia o Caderno em `.shn`, JSON, PDF ou EPUB. Um Caderno já aberto na visita entra sem pedir o arquivo. A tela começa na vista do formato enviado: um `.shn` ou um JSON começa no PDF ou na vista do endereço.
2. No topo ficam o título, "Salvar meu Caderno", "Desfazer", a lista de alterações e "Baixar em outros formatos". Depois vêm os conteúdos, os dados do Caderno (com "Editar Caderno" e o modo de revisão) e a prévia.
3. O visualizador desenha o arquivo **gerado pelo app** a partir do Caderno atual, nunca o arquivo enviado: o PDF página a página num `<canvas>`, o EPUB capítulo a capítulo, a partir do XHTML limpo.
4. "Ver como PDF ou EPUB" troca a prévia. As alterações, o "Desfazer" e o conteúdo à vista continuam.
5. As ações: apagar conteúdo, itens, página (PDF) ou seção (EPUB); mudar a ordem de conteúdos e itens (botões subir e descer); mudar a data de revisão; marcar itens "Entendi" ou "Revisar" e trechos "Revisar" do Texto; trocar o modo de revisão; marcar "Estudar este conteúdo"; "Editar Caderno".
6. Cada ação entra na lista de alterações e no "Desfazer" (até 50 passos).
7. "Salvar meu Caderno" baixa a versão nova em `.shn` ([Salvar meu Caderno](notebook-save.md)). A tabela "O que vai em cada arquivo" acompanha as alterações.

## Alternativas e cancelamento

- A prévia automática para quando a geração passa de 3 segundos (`AUTO_PREVIEW_LIMIT`); a pessoa pede a prévia quando quiser.
- Sair com alterações não baixadas pede confirmação, tanto na navegação do app quanto ao fechar a página.
- "Abrir outro Caderno", recolhido no fim, troca o arquivo.
- "Voltar aos Cadernos abertos" ou "Voltar ao início", conforme a origem, devolve o foco ao botão usado, também pelo "voltar" do navegador. Pelo endereço direto, volta ao início.
- Desfazer até o Caderno salvo elimina a pendência.

## Regras e limites

- O último conteúdo do Caderno não pode ser apagado, e cada conteúdo mantém ao menos um item.
- As operações não mexem em `versaoConteudo`, `dataAtualizacao` nem `diasEstudo`: gerenciar não é dia de estudo.
- No EPUB, cada página do mapa vira uma "Seção N" só no visualizador. O EPUB baixado não muda.
- O mapa de páginas depende do idioma da interface e das opções do desenho (Decisão 21).
- Um download que termina depois de a pessoa sair ou trocar de Caderno não altera a tela nova.

## Erros e recuperação

Uma falha na geração ou uma entrega obsoleta não confirma a gravação. A pendência continua até um download confirmado do `.shn`, do JSON ou do ZIP: o PDF e o EPUB não a quitam.

## Privacidade e segurança

O PDF é desenhado só no canvas, sem camada de texto nem de anotações. O EPUB é desenhado na própria página a partir do XHTML limpo, sem `iframe`.

## Acessibilidade e idiomas

O foco volta ao mesmo controle depois de cada redesenho ([`ui/manageFocus.js`](../../js/ui/manageFocus.js)). Ao abrir um Caderno, ele vai para o título dele. Testado com axe a 320 px, nos temas claro e escuro, e no WebKit.

## Evolução

Celular real: [Prompt 30](../../prompts/abertos/30-validacao-manual-em-aparelhos-e-leitores-reais.md). Para escolher um trecho de um arquivo de fora: [Abrir arquivo](open-file.md).
