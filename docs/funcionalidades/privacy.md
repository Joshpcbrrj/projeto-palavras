# Privacidade e dados

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Instalação e privacidade

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Acesso   | Todo o app                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Módulos  | [`services/settings.js`](../../js/services/settings.js) (preferências voláteis), [`services/storage.js`](../../js/services/storage.js) (limpeza das chaves antigas), guardas de saída nas telas ([`StudyScreen.js`](../../js/screens/StudyScreen.js), [`TextScreen.js`](../../js/screens/TextScreen.js), [`ContentEditorScreen.js`](../../js/screens/ContentEditorScreen.js), [`ManageNotebookScreen.js`](../../js/screens/ManageNotebookScreen.js), [`ui/openNotebooks.js`](../../js/ui/openNotebooks.js)), [`core/dom.js`](../../js/core/dom.js) |
| Testes   | [`storage.test.js`](../../tests/storage.test.js), [`settings.test.js`](../../tests/settings.test.js), [`dom.test.js`](../../tests/dom.test.js), [`utils.test.js`](../../tests/utils.test.js), [`content-editor-standalone-screen.test.js`](../../tests/content-editor-standalone-screen.test.js) e [`content-edit-screen.test.js`](../../tests/content-edit-screen.test.js) (armazenamento vazio), [`e2e/app.spec.js`](../../e2e/app.spec.js) (CSP), [`e2e/content.spec.js`](../../e2e/content.spec.js)                                            |
| Decisões | 37 (Liberdade), 33 (A2: nada de persistência no navegador), 89 (vozes), 54                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Origem   | [Estabilização 05](https://github.com/Joshpcbrrj/projeto-palavras/blob/c145d36456b17c3799548a03769f86bcbd12b8a4/prompts/estabilizacao/feitos/05-vozes.md)                                                                                                                                                                                                                                                                                                                                                                                          |

## Objetivo

Os arquivos são da pessoa. Sem conta, sem anúncios, sem rastreio e sem guardar conteúdo ou progresso no site.

## Comportamento

- O app é estático: sem backend, sem conta, sem banco de dados.
- Textos, arquivos abertos, preferências e andamento ficam só na memória da página e somem ao recarregar ou fechar. O progresso existe só nos arquivos que a pessoa baixa (Caderno, conteúdo avulso, Marcador, PDF e EPUB).
- **Aviso antes de sair:** estudo em andamento, conteúdo no editor, Gerenciar com alterações e Caderno revisado ou editado e não baixado pedem confirmação, na navegação do app e ao fechar a página.
- Ao iniciar, o app apaga as chaves que versões antigas gravaram no `localStorage` (`ap_preferencias`, `progresso_estudo` e `ap_rascunho_texto`). Chaves de outros sites não são tocadas.

## Regras

- Nada de telemetria. Nada novo guardado no navegador além do cache dos arquivos do app ([App instalado](install.md)).
- O app não busca conteúdo de terceiros pela pessoa.
- HTML só pela tag `html` de `js/core/dom.js`, que escapa o conteúdo: o texto da pessoa é sempre dado.
- Content-Security-Policy no `index.html`, com as origens das CDN e o hash do script de tema.

## O que sai do aparelho

- Uma voz online pode enviar o texto falado ao fornecedor, só com autorização ([Autorização de vozes online](voice-consent.md)).
- As bibliotecas (PDF, EPUB, MP3) e o modelo de voz vêm de CDN com versão fixa e SRI.
- Os links de dicionário e de pronúncia da tela Texto abrem o site externo só quando a pessoa clica.

## Evolução

Relatar vulnerabilidades: [SECURITY.md](../../SECURITY.md).
