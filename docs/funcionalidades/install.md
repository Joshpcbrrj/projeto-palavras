# App instalado e atualização

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Instalação e privacidade

| Ficha    |                                                                                                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível, com limites                                                                                                                                                   |
| Acesso   | "Instalar" do navegador (PWA), no computador ou no celular                                                                                                                |
| Módulos  | [`sw.js`](../../sw.js) (`VERSION`, `APP_FILES`), [`manifest.json`](../../manifest.json), `registerServiceWorker` em [`main.js`](../../js/main.js)                         |
| Testes   | [`project.test.js`](../../tests/project.test.js) (service worker, versão e CSP), [`e2e/service-worker.spec.js`](../../e2e/service-worker.spec.js)                         |
| Decisões | 54 (sem promessa de uso sem rede até o Prompt 40), 62 (versão), 61(a)                                                                                                     |
| Origem   | [Prompt 2 (feito, 3.13.1)](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/02-publicar-a-3-13-1-e-alinhar.md) |

## Objetivo

Abrir o app como um programa instalado e receber as versões novas.

## Comportamento

- O service worker guarda os arquivos do app (`APP_FILES`) num cache por versão e as bibliotecas da CDN num cache próprio. Os arquivos do site vêm primeiro do cache; a navegação cai no `index.html` guardado.
- Ao publicar uma versão nova (`VERSION` muda), o service worker baixa tudo de novo, ignorando o cache HTTP, e apaga os caches antigos. O app avisa: "Nova versão disponível. Recarregue a página para atualizar."
- As bibliotecas da CDN são opcionais na instalação: uma falha de rede não impede instalar.

## Regras e limites

- **Ainda não há promessa de uso sem rede** (Decisão 54): o cache só acelera o carregamento. O teste de ponta a ponta já confere que o app instalado abre, estuda, revisa e gera PDF, EPUB e JSON sem rede, mas a promessa só vem no Prompt 40. As vozes online, o modelo do MP3 e a tradução do navegador dependem da rede.
- Nada além dos arquivos do app fica guardado no navegador.
- Todo arquivo novo de `js/` ou `css/` entra em `APP_FILES` (um teste confere). Todo PR que muda um arquivo publicado sobe a versão em `package.json`, `package-lock.json`, `js/config.js` e `sw.js`, senão quem tem o app instalado não recebe a mudança.
- Em `localhost`, o service worker só registra com `?sw` no endereço.

## Evolução

App instalado com promessa de uso sem rede: [Prompt 40](../../prompts/abertos/40-app-instalado-pelo-navegador-instalacao-arquivos-e.md).
