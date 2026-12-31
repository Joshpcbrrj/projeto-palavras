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
- **Aviso antes de sair:** estudo em andamento, conteúdo no editor, Gerenciar com alterações e Caderno revisado ou editado e não baixado pedem confirmação, na navegação do app e ao fechar a página. Na [Fila do dia](daily-queue.md) e na [Sessão de erros](error-session.md), só fechar ou recarregar a página pergunta: ao mudar de tela, as revisões e as marcas continuam na visita.
- Ao iniciar, o app apaga as chaves que versões antigas gravaram no `localStorage` (`ap_preferencias`, `progresso_estudo` e `ap_rascunho_texto`). Chaves de outros sites não são tocadas.

## Regras

- Nada de telemetria. Nada novo guardado no navegador além do cache dos arquivos do app ([App instalado](install.md)).
- O app não busca conteúdo de terceiros pela pessoa.
- HTML só pela tag `html` de `js/core/dom.js`, que escapa o conteúdo: o texto da pessoa é sempre dado.
- Content-Security-Policy no `index.html`, com as origens das CDN e o hash do script de tema.

## O que sai do aparelho

- Uma voz online pode enviar o texto falado ao fornecedor, só com autorização ([Autorização de vozes online](voice-consent.md)).
- As bibliotecas (PDF, EPUB, MP3) e o modelo de voz vêm de CDN com versão fixa e SRI.
- Um PDF em japonês, chinês ou coreano sem a fonte dentro dele faz o app pedir à CDN as tabelas de caracteres que ele usa. O pedido leva só o nome da tabela, que pode indicar o idioma do PDF; nada do arquivo é enviado.
- Os links de dicionário e de pronúncia da tela Texto abrem o site externo só quando a pessoa clica.

## Evolução

Relatar vulnerabilidades: [SECURITY.md](../../SECURITY.md).

## Verificação automática

As [regras do ESLint](../../CONTRIBUTING.md#html-e-privacidade) protegem a montagem de HTML e restringem o acesso às APIs de armazenamento e envio. O [teste de privacidade](../../e2e/privacy.spec.js) cria um Diário com Nota, adiciona o conteúdo ao Caderno, estuda a mesma palavra em outra aba, baixa o arquivo e o reabre. Ele verifica armazenamentos local e de sessão, cookies, bancos IndexedDB enumeráveis e endereços das entradas de cache. Só admite arquivos do app e bibliotecas previstas no cache.

O teste procura os marcadores fictícios no endereço, nos cabeçalhos e no corpo das requisições observadas. Só aceita a origem do site e bibliotecas previstas. Casos separados comprovam que ele detecta gravações e uma saída fictícia interceptada. O Playwright observa o tráfego do service worker apenas no Chromium. Nos demais navegadores o fluxo roda sem instalar o worker. Se o navegador não enumerar bancos IndexedDB, o relatório registra esse limite.

A síntese de voz é simulada. Ao escolher estudar sem áudio, nenhuma chamada de fala pode ocorrer. Os [testes de voz](../../e2e/voices.spec.js) cobrem separadamente a fala online autorizada, que pode enviar o texto ao fornecedor. O teste não observa a rede interna do sintetizador do sistema.
