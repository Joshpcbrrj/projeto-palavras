# Plano de implementação: extensões de navegador e Android

> **Plano para o futuro. Não implementar nada daqui antes de o Prompt 46 estar mesclado.** Escrito em 05/12/2026, na versão 3.24.2, a partir do plano deixado por um colega que saiu do time (não revisado na época) e da análise do código e do `PLANO-DE-MELHORIAS.md`. A rodada atual (Prompts 0 a 46) vem primeiro. Esta rodada começa no **Prompt 47** (abertura e decisões), na subpágina "Prompts não realizados" do Notion, e continua nas subpáginas "Prompts para implementação de extensões" (Prompts 48 a 53) e "Prompts para implementação Android" (Prompts 54 a 58).

Quando esta rodada começar, o app já terá o nome LLBY, os identificadores em inglês, o Caderno na v2, a documentação técnica em `docs/en/`, `docs/pt-BR/` e `docs/es/`, o guia de uso, o instalador Electron (`desktop/`) e o lançamento por tag. Por isso, os caminhos e nomes novos deste plano já estão em inglês (por exemplo, `js/platform/`), seguindo a convenção que passa a valer no Prompt 35. Datas, políticas de lojas e versões citadas aqui foram conferidas em 05/12/2026 e **precisam ser conferidas de novo no Prompt 47**: as regras das lojas mudam com frequência.

## 1. Objetivo

Levar o LLBY para duas plataformas novas, sem criar um segundo app:

1. **Extensões para Chrome e Firefox** (e, sem custo extra, Edge): acesso rápido ao app, estudo num painel lateral enquanto a pessoa lê outra página e lembretes de revisão.
2. **Android**, distribuído pela Google Play: o app no celular, com receber textos e arquivos de outros apps, compartilhar os arquivos gerados e lembretes de revisão.

O app continua gratuito, sem anúncios, sem conta, sem backend e com os dados sob controle da pessoa. O site continua sendo o app principal (Decisão 28).

## 2. Avaliação do plano do colega

O plano tinha boas intenções e várias ideias certas, mas foi escrito sem olhar a arquitetura que o projeto já tem. Ele descreve um app de "vocabulário cadastrado" com banco local e mesclagem de registros, enquanto o LLBY é um app de materiais e Cadernos em arquivos que a pessoa guarda. O quadro abaixo diz o que fica, o que muda e o que sai.

| Proposta do colega                                                                              | Avaliação                                                                                                                                                                                                      | O que este plano faz                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gratuito, sem anúncios, sem login, sem backend, dados do usuário                                | **Fica.** É o princípio do projeto.                                                                                                                                                                            | Mantido sem exceção.                                                                                                                                                              |
| Uma plataforma por vez, em fases                                                                | **Fica.**                                                                                                                                                                                                      | Base comum, depois extensões, depois Android (seção 13, D2).                                                                                                                      |
| Núcleo compartilhado entre plataformas                                                          | **Fica, mas já existe.** A lógica já está fora das telas (Prompts 15 e 33).                                                                                                                                    | Nenhum código é copiado: as plataformas empacotam os mesmos arquivos do site, com uma "porta de plataforma" para as diferenças (seção 4).                                         |
| WebExtensions com o máximo de código comum entre Chrome e Firefox                               | **Fica.**                                                                                                                                                                                                      | Um pacote MV3, com o manifesto gerado para cada navegador a partir de um modelo.                                                                                                  |
| Sem captura automática de palavras                                                              | **Fica.**                                                                                                                                                                                                      | Nada é lido das páginas visitadas. "Estudar a seleção" no menu do botão direito é ação manual e opcional (D7).                                                                    |
| Notificações sem promessa de horário exato                                                      | **Fica.**                                                                                                                                                                                                      | Alarmes do navegador nas extensões; calendário (.ics) no Android (D3).                                                                                                            |
| Validar o JSON, mostrar resumo e pedir confirmação antes de substituir                          | **Fica.** O app já valida tudo antes de mudar a tela.                                                                                                                                                          | Reutiliza a validação do Caderno e do progresso.                                                                                                                                  |
| Exportar antes de substituir                                                                    | **Fica.**                                                                                                                                                                                                      | O arquivo enviado nunca é alterado; cada mudança gera uma versão nova para baixar.                                                                                                |
| Apoio voluntário sem bloquear funcionalidades                                                   | **Fica**, com ajuste às regras das lojas.                                                                                                                                                                      | Nas lojas, "Apoie o projeto" vira um link para a página do site (D6).                                                                                                             |
| "Fase 1: consolidar a Web" e "Fase 2: implementar a portabilidade"                              | **Sai.** Já foi feito: progresso em JSON (Prompt 3), Caderno em JSON com PDF e EPUB (Prompts 4 a 14), revisão (18 e 19), formato final (35 e 36).                                                              | Nada a refazer.                                                                                                                                                                   |
| Um "formato oficial de JSON" novo, com registros de palavras                                    | **Sai.** Criaria um segundo modelo de dados ao lado do Caderno.                                                                                                                                                | O contrato entre plataformas é o JSON do Caderno (v2) e o do progresso, que já têm `id`, versão do formato, `versaoConteudo`, datas e histórico (seção 5).                        |
| Mesclar bases pelos identificadores e datas                                                     | **Sai desta rodada.** Mesclar duas versões divergentes do mesmo Caderno exige regras de conflito por lição e por item, e o projeto decidiu que cada mudança é uma versão nova.                                 | Ao abrir um Caderno mais antigo do que um já aberto, o app avisa (o aviso de "versões diferentes do mesmo `id`" já existe desde o Prompt 10). Mesclagem fica fora de escopo (D8). |
| Armazenamento local completo em cada plataforma (`chrome.storage.local`, espaço privado do app) | **Muda.** Guardar conteúdo e progresso no aparelho quebra o princípio 5 ("o site não guarda nada") e cria duas fontes de verdade (o arquivo e o aparelho), que divergem quando a pessoa estuda em outro lugar. | Os arquivos continuam sendo a fonte. Só a **agenda** (datas de revisão, sem conteúdo) pode ficar no aparelho, se a pessoa ligar, para os lembretes funcionarem (D1).              |
| Funcionamento offline                                                                           | **Muda.** O projeto é online-first (princípio 6).                                                                                                                                                              | Nas extensões, o código vai dentro do pacote e pode funcionar sem rede, mas nada é prometido. Os arquivos baixados continuam usáveis sem internet.                                |
| Android por PWA, TWA ou híbrido, "conforme os testes"                                           | **Fica a dúvida, com recomendação.**                                                                                                                                                                           | Recomendação: TWA, com uma prova técnica antes (Prompt 54). Motivos na seção 7.                                                                                                   |
| Notificações locais no Android                                                                  | **Muda.** Num TWA não existe agendamento local de notificações sem servidor; num app híbrido (WebView), a voz do navegador não funciona.                                                                       | Lembretes pelo calendário do celular (.ics), que funcionam em qualquer plataforma, inclusive no site. Notificação nativa só se o dono do projeto decidir que vale o custo (D3).   |
| Painel de acompanhamento novo                                                                   | **Sai.** Já existe: painel de estudo e calendário do Caderno (Prompts 8 e 9).                                                                                                                                  | A janela da extensão mostra um resumo da agenda; o painel completo continua no app.                                                                                               |
| Cadastro manual na extensão                                                                     | **Muda.** Os modos Texto, Frases e Palavras já recebem texto digitado.                                                                                                                                         | A janela da extensão tem uma caixa "Estudar este texto" que abre o app com o texto e o modo escolhidos.                                                                           |
| Exportar dados no Android "para o computador"                                                   | **Fica, mais simples.**                                                                                                                                                                                        | Os downloads já são arquivos; no Android, o app também oferece "Compartilhar" (Web Share API) para mandar o JSON ao Drive, ao e-mail ou a outro app.                              |
| Firefox depois do Chrome, em fase separada                                                      | **Muda.** Com um pacote único e o manifesto gerado, os dois navegadores saem juntos.                                                                                                                           | Prompts 50 a 53 cobrem os dois.                                                                                                                                                   |

## 3. Princípios desta rodada

Valem todos os princípios do `PLANO-DE-MELHORIAS.md` e do `CLAUDE.md`. Esta rodada acrescenta:

1. **Um app só.** As extensões e o Android usam os mesmos arquivos do site. Nenhuma tela, regra ou texto é duplicado numa pasta de plataforma. O que muda por plataforma passa por uma porta (`js/platform/`), com uma implementação por plataforma.
2. **Os arquivos continuam sendo a fonte.** O Caderno em JSON é o arquivo principal, e o PDF e o EPUB são gerados a partir dele, em todas as plataformas.
3. **Agenda local opcional, sem conteúdo** (se D1 for aprovada). Desligada por padrão. Guarda só o necessário para lembrar: `id` e título de cada Caderno, número e data de revisão de cada lição, versão e data da atualização. Nunca guarda itens, textos ou progresso. Tem botão "Esquecer a agenda" e aviso de que fica só neste navegador ou aparelho.
4. **Sem promessa de offline nem de horário exato.** Os avisos dizem o que pode falhar (navegador fechado, economia de bateria).
5. **Permissões mínimas.** Nenhuma permissão de acesso a sites (`host_permissions`). Cada permissão entra no prompt que a usa, com a justificativa escrita para a loja.
6. **Nada sai do aparelho**, como no site. Sem telemetria, sem análise de uso, sem página de "desinstalado".
7. **Avisos próprios de cada plataforma** (seção 8), nos 8 idiomas de `IDIOMAS_INTERFACE`.
8. **Mesmo formato em todas as plataformas.** Uma mudança incompatível de formato (Caderno, progresso, pacote) exige lançar as plataformas juntas, porque a extensão publicada pode ficar uma versão atrás do site.

## 4. Arquitetura

### 4.1 Reuso total e a porta de plataforma

```mermaid
flowchart LR
  subgraph Fonte["Arquivos do site (main)"]
    APP[index.html, js/, css/, icons/, fonts/]
    DIC[dicionarios/]
    GUIA[docs/guide/]
    PORTA[js/platform/web.js]
  end
  PKG[scripts/package/\nlista única de arquivos\n+ bibliotecas com hash]
  APP --> PKG
  DIC --> PKG
  GUIA --> PKG
  PKG --> DESK[desktop/\nElectron]
  PKG --> EXT[extension/\nChrome e Firefox]
  PKG --> AND[android/\nTWA]
  EXT -.troca a porta.-> PE[js/platform/extension.js]
  DESK -.troca a porta.-> PD[js/platform/desktop.js]
  AND -.site publicado.-> SITE[(GitHub Pages)]
```

- **Porta de plataforma** (`js/platform/`). Um módulo com uma interface pequena, que o app consulta para o que muda entre plataformas: endereço das bibliotecas (CDN no site, arquivos locais nos pacotes), como apoiar o projeto (bloco completo no site, link nas lojas), agenda (ausente no site), compartilhar arquivo (Web Share quando houver) e textos de aviso da plataforma. A porta mínima nasce no Prompt 44, com `web.js` (o site) e `desktop.js`, só com o endereço das bibliotecas; o Prompt 48 acrescenta o resto. Os empacotadores trocam o módulo pelo da plataforma na cópia dos arquivos, sem substituição de texto espalhada pelo código. Fica testável com o Vitest como qualquer módulo puro.
- **Empacotamento compartilhado** (`scripts/package/`). O instalador Electron (Prompt 44) copia os arquivos do site e baixa as bibliotecas da CDN com conferência de hash. As extensões precisam exatamente do mesmo. Por isso o Prompt 44 já cria um script único com: (a) a lista de arquivos do app empacotado, derivada de `ARQUIVOS_APP` do `sw.js` mais `dicionarios/` e o que o app abre de `docs/guide/` e `docs/img/`; (b) o download das bibliotecas do objeto `CDN`, com versão fixa e hash conferido; (c) a troca da porta. O Prompt 48 só prepara o script para mais de um destino (seção 17).
- **Script de tema.** O `index.html` tem um script inline liberado por hash na CSP. Páginas de extensão MV3 não aceitam script inline, nem com hash. O Prompt 48 leva esse script para um arquivo próprio, carregado de forma síncrona no `<head>` (o mesmo efeito, sem piscar o tema), e atualiza a CSP e o teste dela.

### 4.2 Pastas novas

```text
scripts/package/        ← lista de arquivos, bibliotecas com hash, troca da porta (Prompt 44; mais destinos no 48)
js/platform/            ← porta: web.js no site e desktop.js (Prompt 44); extension.js entra nos pacotes (Prompt 50)
extension/
├── manifest.template.json   ← modelo único; o script gera o manifesto do Chrome e o do Firefox
├── _locales/<idioma>/messages.json   ← nome e descrição nos 8 idiomas (lojas e navegador)
├── background.js       ← alarmes, notificações e menu do botão direito (sem DOM)
├── popup/              ← janela rápida do botão da barra
├── welcome/            ← página de boas-vindas com os avisos (aberta ao instalar)
└── store/              ← textos e capturas das lojas, nos 8 idiomas
android/
├── twa-manifest.json   ← configuração do Bubblewrap (ou do caminho escolhido no Prompt 54)
├── store/              ← ficha da Play nos 8 idiomas
└── README.md           ← como gerar o AAB e onde ficam as chaves (fora do repositório)
```

O site continua sem etapa de build: quem só mexe no site não instala nada de `extension/`, `android/` ou `desktop/`.

## 5. Dados e portabilidade

- **Contrato entre plataformas:** o JSON do Caderno (v2, depois do Prompt 35) e o JSON do progresso. Os dois já são validados por inteiro antes de abrir, recusam outra versão com mensagem clara e não são migrados. Nenhum formato novo nesta rodada.
- **Continuar em outra plataforma:** a pessoa baixa o JSON numa plataforma e abre na outra. Os cenários do colega (Android → computador, extensão → Android, navegador → navegador) funcionam assim, e entram como testes no Prompt 58.
- **Versões do mesmo Caderno:** cada mudança gera `versaoConteudo` + 1 (regra única de `novaVersaoCaderno`, Decisão 29). Ao abrir um Caderno com versão menor do que outro já aberto com o mesmo `id`, o app avisa que é uma versão mais antiga (aviso que já existe desde o Prompt 10). Não há mesclagem.
- **Agenda local (opcional, D1).** Formato interno, não exportado, com versão própria:

  ```json
  {
    "version": 1,
    "notebooks": [
      {
        "id": "c-123",
        "title": "Inglês básico",
        "contentVersion": 7,
        "updatedAt": "2027-02-10T18:00:00.000Z",
        "lessons": [{ "id": "l-1", "number": 1, "reviewDate": "2027-02-12" }]
      }
    ],
    "settings": { "enabled": true, "time": "19:00", "overdue": true, "today": true }
  }
  ```

  Atualizada pelo app sempre que um Caderno é aberto ou uma versão nova é baixada nesta plataforma, só com a agenda ligada. Mostra "Agenda atualizada em …" e avisa que estudos feitos em outro aparelho só aparecem depois de abrir o Caderno aqui. A função que monta a agenda é pura e usa `situacaoRevisoes` (o nome em inglês do Prompt 35), sem uma segunda classificação das revisões.

- **Calendário (.ics).** "Adicionar as revisões ao calendário" gera um arquivo `.ics` a partir do Caderno: um evento de dia inteiro por lição, na data de revisão, com lembrete no horário escolhido. Cada evento tem um `UID` estável (`<id do Caderno>-<id da lição>`) e `SEQUENCE` igual a `versaoConteudo`, para o calendário atualizar o evento em vez de duplicar, onde o aplicativo de calendário respeitar isso (o Google Agenda nem sempre respeita: avisar). Vale no site, nas extensões e no Android, e não guarda nada no aparelho. É a solução de lembrete que não fere nenhum princípio.

## 6. Extensões para Chrome e Firefox

### 6.1 O que a extensão faz

| Parte                                | O que é                                                                                                                                                          | Por quê                                                                                                                                                              |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **App completo numa aba**            | O botão da barra abre o LLBY numa aba da própria extensão, com todas as funções (estudo, voz, PDF, EPUB, Caderno, MP3).                                          | Evita uma interface "compacta" paralela. A janela pequena (popup) fecha quando perde o foco, o que corta o áudio e, no Firefox, fecha ao abrir a escolha de arquivo. |
| **Janela rápida (popup)**            | "Abrir o LLBY", "Abrir no painel lateral", a caixa "Estudar este texto" com a escolha do modo e, com a agenda ligada, o resumo "2 lições para hoje, 1 atrasada". | Acesso rápido sem reimplementar telas. O texto vai para o app pela área de sessão do navegador (`storage.session`, só na memória), e não pela URL.                   |
| **Painel lateral**                   | O app no painel lateral (Chrome `side_panel`, Firefox `sidebar_action`), para estudar ou ouvir enquanto lê outra página.                                         | O layout já funciona em 320 a 390 px (conferido nos Prompts 8 e 9).                                                                                                  |
| **Estudar a seleção** (D7, opcional) | No menu do botão direito sobre um texto selecionado: "Estudar com o LLBY". Abre o app com a seleção.                                                             | É ação manual da pessoa, não captura automática. Usa só a permissão `contextMenus`: o navegador entrega o texto selecionado ao clique, sem acesso às páginas.        |
| **Lembretes** (com D1)               | Alarme diário no horário escolhido, notificação "Você tem 3 lições para revisar hoje", clique abre a tela Revisar.                                               | `alarms` e `notifications`, sem servidor.                                                                                                                            |
| **Boas-vindas**                      | Ao instalar, uma página com os avisos da seção 8.                                                                                                                | A pessoa entende desde o começo onde os dados ficam.                                                                                                                 |

### 6.2 Restrições técnicas do Manifest V3

- **Sem código remoto.** As lojas recusam extensões que carregam código de fora do pacote. jsPDF, pdf.js, fflate, lamejs, kokoro-js e o runtime ONNX vão dentro, baixados pelo `scripts/package/` com hash conferido e sem modificação (o Firefox confere bibliotecas de terceiros contra as versões oficiais; arquivos alterados exigem enviar o código-fonte). O modelo do Kokoro é dado, não código: continua sendo baixado do Hugging Face sob demanda, como no site.
- **CSP das páginas da extensão:** `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`. Sem script inline (ver 4.1). O WebAssembly do Kokoro e do pdf.js precisa de `'wasm-unsafe-eval'`, aceito pelas duas lojas.
- **Fundo (background):** service worker no Chrome e página de eventos no Firefox. O manifesto declara `background.service_worker` e `background.scripts`; cada navegador usa o seu. O código do fundo não usa DOM e não guarda estado em variáveis: tudo o que precisa sobreviver vai para `storage`.
- **Alarmes:** o Firefox não garante alarmes depois de reiniciar o navegador. O fundo recria o alarme em `runtime.onStartup` e `runtime.onInstalled`.
- **Firefox:** `browser_specific_settings.gecko` com `id` fixo, versão mínima e `data_collection_permissions` com `required: ["none"]`, obrigatório para extensões novas desde 03/11/2025.
- **Service worker do site:** não é registrado na extensão (o pacote já tem os arquivos). A porta da extensão desliga o registro.
- **Voz:** a Web Speech API funciona nas páginas da extensão (aba e painel lateral). O Chrome também tem a API `tts` das extensões; usar só se a Web Speech falhar em algum caso medido.
- **Tradução nativa:** a API `Translator` do Chrome funciona nas páginas da extensão onde funciona no navegador; o app já trata a ausência.

### 6.3 Manifesto (modelo)

```jsonc
{
  "manifest_version": 3,
  "name": "__MSG_appName__",
  "description": "__MSG_appDescription__",
  "default_locale": "en",
  "version": "X.Y.Z", // sempre igual a APP.version
  "icons": { "16": "icons/16.png", "48": "icons/48.png", "128": "icons/128.png" },
  "action": { "default_popup": "popup/popup.html" },
  "background": { "service_worker": "background.js", "scripts": ["background.js"], "type": "module" },
  "permissions": ["storage"], // "alarms" e "notifications" no Prompt 52; "contextMenus" só com D7; "sidePanel" só no Chrome
  "side_panel": { "default_path": "index.html" }, // só no manifesto do Chrome
  "sidebar_action": { "default_panel": "index.html" }, // só no manifesto do Firefox
  "content_security_policy": { "extension_pages": "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'" },
  "browser_specific_settings": {
    // só no manifesto do Firefox
    "gecko": { "id": "llby@<domínio ou usuário>", "data_collection_permissions": { "required": ["none"] } }
  }
}
```

### 6.4 Lojas

| Loja                   | Custo                                            | Pontos de atenção                                                                                                                                     |
| ---------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chrome Web Store       | Taxa única de registro (US$ 5 em 2026; conferir) | Formulário de práticas de privacidade ("não coleta dados"), justificativa de cada permissão, finalidade única (estudo de idiomas), sem código remoto. |
| Firefox Add-ons (AMO)  | Grátis                                           | `data_collection_permissions`, bibliotecas sem modificação, revisão manual possível.                                                                  |
| Microsoft Edge Add-ons | Grátis                                           | Aceita o mesmo pacote do Chrome. Opcional.                                                                                                            |

A publicação é feita pelo dono do projeto (contas e chaves pessoais). O workflow de lançamento por tag (Prompt 45) passa a gerar também os dois ZIPs da extensão como arquivos da Release.

## 7. Android

### 7.1 Opções

| Critério                                | PWA instalada (já existe, Prompt 43)  | **TWA (recomendada)**                                                                                                            | Híbrido (Capacitor, WebView)                                                                                              |
| --------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Como roda                               | Chrome, pelo "Instalar o app"         | Chrome em tela cheia dentro de um app da Play                                                                                    | WebView do sistema dentro de um app                                                                                       |
| Voz do navegador (Web Speech)           | Funciona                              | Funciona (é o Chrome)                                                                                                            | **Não funciona**: a WebView do Android não tem `speechSynthesis`. Exige plugin nativo de voz e um adaptador no `Speaker`. |
| Abrir e baixar arquivos                 | Funciona                              | Funciona (downloads do Chrome)                                                                                                   | Exige plugins de arquivos e de compartilhamento                                                                           |
| Receber texto e arquivos de outros apps | `share_target` no manifesto           | `share_target`, com o app aparecendo em "Compartilhar"                                                                           | Intent nativo                                                                                                             |
| Lembretes agendados                     | Não há agendamento local sem servidor | Idem: a API de notificações agendadas (Notification Triggers) nunca saiu do modo experimental. Lembretes pelo calendário (.ics). | Notificações locais nativas                                                                                               |
| Atualização                             | Junto com o site                      | O conteúdo atualiza junto com o site; o APK só muda quando muda o manifesto ou o ícone                                           | Cada mudança do site exige versão nova na Play (ou carregar o site remoto, o que vira um TWA pior)                        |
| Na Play                                 | Não                                   | Sim                                                                                                                              | Sim                                                                                                                       |
| Manutenção                              | Nenhuma                               | Baixa                                                                                                                            | Alta: código nativo, plugins e um segundo caminho de voz                                                                  |

**Recomendação:** TWA. Ela entrega a presença na Play e a integração com "Compartilhar" sem duplicar nada, e a voz, os downloads, o Kokoro e a tradução continuam iguais ao Chrome. Ela também nunca fica atrás do site: o formato dos arquivos é sempre o mesmo. O custo é não ter notificação nativa agendada, coberto pelo calendário. O Prompt 54 confirma isso num aparelho real antes de qualquer código no repositório.

### 7.2 Pontos técnicos do TWA

- **Digital Asset Links.** O Android só abre o TWA em tela cheia se o site publicar `/.well-known/assetlinks.json` **na raiz da origem**. A origem de hoje é `https://joshpcbrrj.github.io`, e o site fica em `/projeto-palavras/`. A raiz da origem é servida pelo repositório especial `joshpcbrrj.github.io`, que ainda não existe. Saídas: (a) criar esse repositório só com `.well-known/assetlinks.json` e `.nojekyll` (grátis); (b) domínio próprio (custo anual). Decidir no Prompt 47 (D5), levando em conta a decisão de endereço do Prompt 35. Sem isso, o app abre com a barra de endereço do Chrome.
- **Impressão digital da chave.** O `assetlinks.json` lista a impressão SHA-256 da chave de assinatura da Play (Play App Signing) e, se houver, a da chave de envio.
- **Navegador do aparelho.** O TWA usa o navegador padrão que suportar TWA (Chrome e outros baseados no Chromium). Sem nenhum, abre numa Custom Tab. O guia explica.
- **Botão voltar** do Android percorre o histórico do roteador por hash; testar com `podeSair` (alterações não baixadas).
- **Compartilhar.** `share_target` no `manifest.json` do site (vale também para a PWA instalada): texto ou arquivo compartilhado de outro app abre no LLBY, com a mesma validação da tela Revisar. Nos downloads, o botão "Compartilhar" (Web Share API com arquivos) aparece onde o navegador oferece.
- **Versão:** `versionName` igual a `APP.version` e `versionCode` calculado (por exemplo, `X*10000 + Y*100 + Z`), com teste.

### 7.3 Google Play

| Requisito                    | Situação em 05/12/2026                                                                                                  | Plano                                                                                                                                      |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Conta de desenvolvedor       | Taxa única (US$ 25; conferir)                                                                                           | Decisão de custo (D4).                                                                                                                     |
| Verificação de desenvolvedor | Em vigor no Brasil desde 30/09/2026 também para apps fora da Play em aparelhos certificados; global em 2027             | A conta da Play já faz a verificação. Distribuir o APK fora da Play também exige registro (há uma conta gratuita limitada a 20 aparelhos). |
| Teste fechado                | Contas pessoais criadas depois de 13/11/2023: 12 testadores por 14 dias seguidos antes da produção                      | Recrutar testadores antes do Prompt 57; o prazo conta no cronograma.                                                                       |
| Nível de API                 | A Play exige um nível mínimo de API que sobe todo ano                                                                   | O Bubblewrap gera o projeto com o nível atual; conferir no Prompt 57.                                                                      |
| Segurança dos dados          | Formulário obrigatório                                                                                                  | "Não coleta dados", com a observação de que as vozes online do sistema podem processar o texto no provedor (como já diz a documentação).   |
| Política de privacidade      | URL obrigatória                                                                                                         | Página de privacidade no site, nos 8 idiomas (Prompt 49).                                                                                  |
| Pagamentos                   | Gorjetas e doações por link externo são aceitas quando não dão nenhum benefício (fonte secundária; conferir a política) | Link "Apoie o projeto" para a página do site, sem pagamento dentro do app (D6).                                                            |

**Alternativas à Play** (se D4 recusar a taxa): APK nas Releases do GitHub, com o registro de desenvolvedor; F-Droid exige build a partir do código e marca dependência do Chrome como anti-recurso; a PWA instalada continua disponível para todos.

## 8. Avisos e comportamentos complementares

Todos nos 8 idiomas, com teste. O texto final é decidido nos prompts; aqui ficam o conteúdo e o lugar.

| Aviso                                                                                                                                                           | Extensões                               | Android                                                        | Quando aparece                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------- | -------------------------------------- |
| **Seus arquivos são o seu estudo.** O Caderno em JSON é o arquivo principal; desinstalar ou limpar os dados não apaga os arquivos baixados, mas apaga a agenda. | Boas-vindas e Configurações             | Primeira abertura e Configurações                              | Ao instalar ou abrir pela primeira vez |
| **A agenda fica só aqui.** Estudos feitos em outro aparelho só aparecem depois de abrir o Caderno aqui. "Agenda atualizada em …". "Esquecer a agenda".          | Configurações da agenda e janela rápida | Sem agenda (calendário)                                        | Ao ligar a agenda e no resumo          |
| **Lembretes sem horário garantido.** O navegador fechado ou a economia de bateria podem atrasar ou impedir o aviso.                                             | Ao ligar os lembretes                   | Ao gerar o .ics: o horário depende do aplicativo de calendário | Ao ligar ou gerar                      |
| **Precisa de internet para algumas funções** (voz online, modelo do MP3, dicionários de fonética, tradução). Os arquivos baixados funcionam sem internet.       | Boas-vindas                             | Primeira abertura                                              | Ao instalar                            |
| **Onde os arquivos vão parar.** Downloads na pasta do navegador; no Android, "Compartilhar" para mandar ao Drive ou a outro app.                                | Painel de download                      | Painel de download                                             | Depois de cada download                |
| **Versão da extensão atrás do site.** Arquivo de formato mais novo: "Este arquivo foi criado por uma versão mais nova. Atualize a extensão."                    | Ao abrir o arquivo                      | Não se aplica (o TWA segue o site)                             | Ao abrir arquivo recusado              |
| **Apoie o projeto** abre a página do site no navegador.                                                                                                         | Rodapé                                  | Rodapé                                                         | Sempre, como no site                   |

## 9. Apoio ao projeto

O bloco "Apoie o projeto" do site (Pix, Bitcoin e HiddenSwap) continua no site. Nas lojas, o bloco vira um link "Apoie o projeto (abre o site)", sem QR code, endereço ou pagamento dentro do app. Assim nenhuma loja precisa avaliar meios de pagamento, e nada muda para quem usa o site. Materiais complementares pagos (sugestão do colega) ficam fora desta rodada: exigiriam decisão de produto e, na Play, o sistema de cobrança dela.

## 10. Privacidade e declarações

- Página de privacidade no site (Prompt 49), nos 8 idiomas, com o que o app faz e não faz: nada sai do aparelho; a agenda opcional fica no navegador; vozes online e a tradução nativa dependem do navegador; o modelo do MP3 e os dicionários são baixados de servidores públicos sem enviar nada da pessoa.
- Chrome Web Store: "não coleta nem usa dados". AMO: `data_collection_permissions: none`. Play: formulário de segurança dos dados com as mesmas respostas.
- Nenhuma permissão de acesso a sites. Nenhum `externally_connectable`.

## 11. Versões, lançamento e CI

- **Versão única.** A extensão e o Android usam `APP.version`. Uma tag `vX.Y.Z` (Prompt 45) passa a gerar também os ZIPs da extensão (Chrome e Firefox) e o AAB do Android como arquivos da Release. O envio às lojas é manual, pelo dono do projeto.
- **CI em PRs que mexem em `extension/` ou `android/`:** `web-ext lint` (Firefox), validação do manifesto do Chrome, montagem dos pacotes e testes do fundo e da janela rápida com o Vitest; testes de ponta a ponta com o Playwright carregando a extensão no Chromium (o Firefox carrega extensões temporárias pelo `web-ext run`, sem Playwright).
- **Chaves.** A chave de envio do Android e as credenciais das lojas ficam fora do repositório, em segredos do GitHub controlados pelo dono do projeto. Nenhum prompt cria ou lê essas chaves.
- **Regra de formato:** mudança incompatível em qualquer formato sobe o primeiro número e lança site, instalador, extensões e Android juntos.

## 12. Testes e validação cruzada

Além dos testes de cada prompt, o Prompt 58 executa e registra em `docs/<idioma>/manual-validation.md`:

| Cenário                                                                       | Como                                                                         |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Caderno criado no Android, revisado na extensão do Chrome e aberto no Firefox | JSON baixado e aberto em cada um; `versaoConteudo` sobe uma vez por download |
| Progresso salvo na extensão e continuado no celular                           | JSON de progresso                                                            |
| Versão mais antiga aberta depois da mais nova                                 | Aviso de versão mais antiga                                                  |
| Arquivo de formato mais novo numa extensão antiga                             | Mensagem pedindo para atualizar                                              |
| Agenda com o navegador fechado, suspenso e reiniciado                         | Notificação no dia seguinte, alarme recriado                                 |
| Calendário (.ics) importado de novo depois de uma revisão                     | Evento atualizado ou duplicado, registrado por aplicativo de calendário      |
| Compartilhar texto e arquivo de outro app para o LLBY (Android)               | Abre no modo certo, com validação                                            |
| Voz, MP3, PDF, EPUB e Caderno no painel lateral e no TWA                      | Fluxos principais do Prompt 34                                               |

## 13. Decisões pendentes (confirmar no Prompt 47)

| #   | Decisão                                                                                                                 | Recomendação                                                                                                                                                             |
| --- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D1  | Permitir a **agenda local opcional** (só datas e títulos, sem conteúdo) nas extensões, como exceção ao "nada guardado". | Sim, desligada por padrão, com os avisos da seção 8. Sem ela, a extensão não tem lembretes.                                                                              |
| D2  | **Ordem:** extensões antes do Android.                                                                                  | Sim. As extensões reaproveitam o empacotamento do Electron, custam menos e não dependem de domínio nem de teste fechado; o Android já tem a PWA instalada enquanto isso. |
| D3  | **Lembretes no Android:** calendário (.ics) com TWA, ou notificações nativas com app híbrido.                           | Calendário com TWA. Notificação nativa custa um segundo caminho de voz e uma versão na Play a cada mudança.                                                              |
| D4  | **Custos das lojas** (Chrome Web Store e Google Play), diante da Decisão 28 ("sem custo").                              | Aceitar as taxas únicas, se o dono do projeto concordar; senão, só Firefox e Edge (grátis) e o APK nas Releases.                                                         |
| D5  | **Raiz da origem para o Digital Asset Links:** repositório `joshpcbrrj.github.io` ou domínio próprio.                   | Repositório `joshpcbrrj.github.io` (grátis), a menos que o Prompt 35 já tenha escolhido um domínio.                                                                      |
| D6  | **Apoio nas lojas:** só link para o site.                                                                               | Sim.                                                                                                                                                                     |
| D7  | **"Estudar a seleção"** no menu do botão direito.                                                                       | Sim, como ação manual, com a permissão `contextMenus` apenas.                                                                                                            |
| D8  | **Mesclagem de Cadernos** fora desta rodada.                                                                            | Sim. O aviso de versão mais antiga cobre o risco principal.                                                                                                              |
| D9  | **Firefox para Android** (aceita extensões).                                                                            | Não declarar suporte na primeira versão; avaliar depois do Prompt 58.                                                                                                    |

## 14. Riscos

| Risco                                                  | Efeito                    | Mitigação                                                                              |
| ------------------------------------------------------ | ------------------------- | -------------------------------------------------------------------------------------- |
| Política das lojas muda                                | Recusa ou remoção         | Conferir no Prompt 47 e antes de cada envio; nada de código remoto, permissões mínimas |
| Revisão do Firefox pede o código-fonte das bibliotecas | Atraso                    | Bibliotecas copiadas sem modificação, com hash e origem registrados                    |
| Extensão publicada fica atrás do site                  | Arquivo novo recusado     | Mensagem "atualize a extensão"; formatos só com campos opcionais entre versões maiores |
| Asset Links mal configurado                            | TWA com barra de endereço | Teste no Prompt 55 e verificação automática do arquivo publicado                       |
| Teste fechado da Play (12 × 14 dias)                   | Lançamento atrasa semanas | Recrutar testadores durante as extensões                                               |
| Verificação de desenvolvedor exige documento           | Bloqueio de publicação    | Decidir no Prompt 47 quem é o titular da conta                                         |
| Agenda desatualizada                                   | Lembrete errado           | "Atualizada em", aviso e atualização a cada abertura do Caderno                        |

## 15. Prompts desta rodada

Numeração contínua, só com números, na ordem de execução (Decisão 16). Cada prompt tem a caixa "Feito" e o bloco `txt` no Notion.

| Prompt | Entrega                                                                                                                   | Onde está no Notion                     |
| ------ | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 47     | Abertura da rodada: conferir o plano, as políticas das lojas e decidir D1 a D9 (só documentação)                          | Prompts não realizados                  |
| 48     | Base comum (1/2): ampliar a porta de plataforma e o empacotamento (criados no Prompt 44) e tirar o script de tema do HTML | Prompts para implementação de extensões |
| 49     | Base comum (2/2): lembretes por calendário (.ics) e página de privacidade                                                 | Prompts para implementação de extensões |
| 50     | Extensão (1/4): pacote MV3 para Chrome e Firefox com o app completo numa aba                                              | Prompts para implementação de extensões |
| 51     | Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"                                                       | Prompts para implementação de extensões |
| 52     | Extensão (3/4): agenda opcional, alarmes e notificações                                                                   | Prompts para implementação de extensões |
| 53     | Extensão (4/4): avisos, lojas e lançamento                                                                                | Prompts para implementação de extensões |
| 54     | Android (1/5): prova técnica e decisão do empacotamento                                                                   | Prompts para implementação Android      |
| 55     | Android (2/5): app TWA, Asset Links e receber conteúdo compartilhado                                                      | Prompts para implementação Android      |
| 56     | Android (3/5): comportamentos do celular (avisos, compartilhar arquivos, calendário)                                      | Prompts para implementação Android      |
| 57     | Android (4/5): Google Play (ficha, segurança dos dados, teste fechado, lançamento)                                        | Prompts para implementação Android      |
| 58     | Android (5/5): validação cruzada entre plataformas e fechamento da rodada                                                 | Prompts para implementação Android      |

Os Prompts 48 e 49 ficam na subpágina de extensões porque vêm antes delas (D2), mas valem também para o Android. Se o dono do projeto inverter a ordem em D2, eles continuam primeiro.

## 16. Fora de escopo

- Sincronização automática, conta, servidor, push por servidor.
- Mesclagem de Cadernos ou de progresso (D8).
- Leitura automática de páginas visitadas, permissões de acesso a sites.
- Guardar conteúdo, itens ou progresso no aparelho.
- Promessa de uso offline ou de horário exato de lembrete.
- iOS e Safari (conta paga da Apple, como no macOS da Decisão 28).
- Materiais pagos e cobrança dentro das lojas.

## 17. Pontos da rodada atual que afetam esta

Levantados na revisão de 05/12/2026 e já aplicados aos prompts da rodada atual no mesmo dia (Decisão 31, versão 3.24.2). Na mesma revisão, a revisão final da documentação passou para o fim (Prompt 46) e a versão instalável virou os Prompts 43 a 45. O Prompt 47 confere se foi feito assim.

- **Prompt 44 (Electron):** a lista de arquivos copiados sai de `ARQUIVOS_APP`, mais `dicionarios/` (Prompt 24) e o que o app abre de `docs/guide/` (Prompt 41) e `docs/img/`, num script reutilizável (`scripts/package/`) que também baixa as bibliotecas conferindo o hash. A troca dos endereços da CDN fica na porta mínima `js/platform/` (`web.js` e `desktop.js`). Com isso, o Prompt 48 só amplia a porta e o script.
- **Prompt 44 (Electron):** o app carrega por um protocolo próprio (`protocol.handle`), e não por `file://`, para os módulos ES, os Workers e o `fetch` funcionarem. A extensão não tem esse problema (as páginas já têm origem própria).
- **Prompt 43 (aviso de versão):** o `skipWaiting()` sai do evento install e passa a ser chamado pela mensagem `SKIP_WAITING`, com recarga no `controllerchange`. Assim existe o estado `waiting` que o aviso usa. A extensão não registra o service worker, mas o TWA usa o do site.
- **Prompt 35 (endereço):** renomear o repositório muda o caminho, não a origem (`joshpcbrrj.github.io`); domínio próprio muda a origem. A escolha do endereço define onde fica o `assetlinks.json` do TWA (D5).

## 18. Fontes consultadas (05/12/2026)

- Verificação de desenvolvedor Android: [Android Developers](https://developer.android.com/developer-verification) e [blog de 2026](https://android-developers.googleblog.com/2026/06/android-developer-verification.html).
- Teste fechado na Play: [Ajuda do Play Console](https://support.google.com/googleplay/android-developer/answer/14151465).
- Voz na WebView do Android: [MDN, Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API) e [Chromium](https://issues.chromium.org/41172064).
- Notificações agendadas: [Notification Triggers (Chrome, experimental)](https://developer.chrome.com/docs/web-platform/notification-triggers).
- Código remoto e CSP no MV3: [Chrome, remotely hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) e [improve security](https://developer.chrome.com/docs/extensions/develop/migrate/improve-security).
- Declaração de dados no Firefox: [Mozilla Add-ons Blog](https://blog.mozilla.org/addons/2025/10/23/data-collection-consent-changes-for-new-firefox-extensions/) e [Extension Workshop](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/).
- Doações na Play (fonte secundária, conferir a política oficial): [discussão do OpenNutriTracker](https://github.com/simonoppowa/OpenNutriTracker/issues/1527).
