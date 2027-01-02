# Plano de implementação: extensões de navegador

> **Plano para o futuro. Não implementar nada daqui antes de o Prompt 41 estar mesclado.** Escrito em 05/12/2026, na versão 3.24.2, a partir do plano deixado por um colega que saiu do time e da análise do código e do `PLANO-DE-MELHORIAS.md`. A rodada atual (até o Prompt 41) vem primeiro. Esta rodada vai do **Prompt 42** (abertura), em [`prompts/abertos/`](../../prompts/README.md#ordem), ao **Prompt 49** (fechamento), na subpágina "Prompts para implementação de extensões".

Quando esta rodada começar, o app já terá o nome SkillHNotes, os identificadores em inglês, o Caderno na v2, a documentação técnica em `docs/en/`, `docs/pt-BR/` e `docs/es/`, o guia de uso, e a instalação pelo navegador com aviso de versão nova. O lançamento por tag nasce nesta rodada (Prompt 45). Por isso, os caminhos e nomes novos deste plano já estão em inglês (por exemplo, `js/platform/`), seguindo a convenção que passa a valer no Prompt 16 (feito). Políticas de lojas e versões citadas aqui foram conferidas em 05/12/2026 e **precisam ser conferidas de novo no Prompt 42**.

## 1. Objetivo

O SkillHNotes é um app para estudar no navegador. Esta rodada leva o mesmo app para dentro do navegador como **extensão para Chrome, Edge e Firefox**, sem criar um segundo app:

- acesso rápido pelo botão da barra;
- estudo num painel lateral enquanto a pessoa lê outra página;
- "Estudar com o SkillHNotes" sobre um texto selecionado;
- lembretes de revisão.

O app continua gratuito, sem anúncios, sem conta, sem backend e com os dados sob controle da pessoa. O site continua sendo o app principal (Decisão 28). No celular, o SkillHNotes é o site, aberto ou instalado pelo navegador (Prompt 40).

## 2. Avaliação do plano do colega

O plano tinha boas intenções e várias ideias certas, mas foi escrito sem olhar a arquitetura que o projeto já tem: descrevia um app de "vocabulário cadastrado" com banco local e mesclagem de registros, enquanto o SkillHNotes é um app de materiais e Cadernos em arquivos que a pessoa guarda.

| Proposta do colega                                                               | Avaliação                                                                                                                                                                        | O que este plano faz                                                                                                                   |
| -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Gratuito, sem anúncios, sem login, sem backend, dados do usuário                 | **Fica.** É o princípio do projeto.                                                                                                                                              | Mantido sem exceção.                                                                                                                   |
| Núcleo compartilhado entre plataformas                                           | **Fica, mas já existe.** A lógica já está fora das telas (Prompts 15 (feito) e 29).                                                                                              | Nenhum código é copiado: a extensão empacota os mesmos arquivos do site, com uma "porta de plataforma" para as diferenças (seção 4).   |
| WebExtensions com o máximo de código comum entre Chrome e Firefox                | **Fica.**                                                                                                                                                                        | Um pacote MV3, com o manifesto gerado para cada navegador a partir de um modelo.                                                       |
| Firefox depois do Chrome, em fase separada                                       | **Muda.** Com um pacote único e o manifesto gerado, os dois navegadores saem juntos.                                                                                             | Prompts 45 a 48 cobrem os dois (e o Edge, com o pacote do Chrome).                                                                     |
| Sem captura automática de palavras                                               | **Fica.**                                                                                                                                                                        | Nada é lido das páginas visitadas. "Estudar a seleção" é ação manual (D4).                                                             |
| Notificações sem promessa de horário exato                                       | **Fica.**                                                                                                                                                                        | Alarmes do navegador na extensão e calendário (.ics) em qualquer lugar.                                                                |
| Validar o JSON, mostrar resumo e pedir confirmação; exportar antes de substituir | **Fica.** O app já valida tudo antes de mudar a tela, e o arquivo enviado nunca é alterado.                                                                                      | Reutiliza a validação do Caderno e do progresso; cada mudança gera uma versão nova para baixar.                                        |
| Apoio voluntário sem bloquear funcionalidades                                    | **Fica**, com ajuste às regras das lojas.                                                                                                                                        | Nas lojas, "Apoie o projeto" vira um link para a página do site (D3).                                                                  |
| "Fase 1: consolidar a Web" e "Fase 2: implementar a portabilidade"               | **Sai.** Já foi feito: progresso em JSON (Prompt 3, feito), Caderno em JSON com PDF e EPUB (Prompts 4 a 14, feitos), revisão (20 e 22, feitos), formato final (Prompts 32 e 33). | Nada a refazer.                                                                                                                        |
| Um "formato oficial de JSON" novo, com registros de palavras                     | **Sai.** Criaria um segundo modelo de dados ao lado do Caderno.                                                                                                                  | O contrato entre site e extensão é o JSON do Caderno (v2) e o do progresso (seção 5).                                                  |
| Mesclar bases pelos identificadores e datas                                      | **Sai.** Exige regras de conflito por lição e por item, e cada mudança já é uma versão nova.                                                                                     | O app avisa ao abrir uma versão mais antiga do mesmo Caderno (aviso que existe desde o Prompt 10 (feito)). Mesclagem fica fora (D5).   |
| Armazenamento local completo (`chrome.storage.local`)                            | **Muda.** Guardar conteúdo e progresso no navegador quebra o princípio "o site não guarda nada" e cria duas fontes de verdade, que divergem.                                     | Os arquivos continuam sendo a fonte. Só a **agenda** (datas de revisão, sem conteúdo) pode ficar no navegador, se a pessoa ligar (D1). |
| Funcionamento offline                                                            | **Muda.** O projeto é online-first; o site instalado passa a prometer uso sem rede no Prompt 40 (Decisão 54).                                                                    | O código vai dentro do pacote e pode funcionar sem rede, mas nada é prometido. Os arquivos baixados continuam usáveis sem internet.    |
| Painel de acompanhamento novo                                                    | **Sai.** Já existe: painel de estudo e calendário do Caderno (Prompts 8 e 9, feitos).                                                                                            | A janela da extensão mostra um resumo da agenda; o painel completo continua no app.                                                    |
| Cadastro manual na extensão                                                      | **Muda.** Os modos Texto, Frases e Palavras já recebem texto digitado.                                                                                                           | A janela da extensão tem a caixa "Estudar este texto", que abre o app com o texto e o modo escolhidos.                                 |
| App para celular                                                                 | **Sai deste projeto** (decisão do time, 05/12/2026).                                                                                                                             | O SkillHNotes é para estudar no navegador. No celular, o site pode ser instalado pelo navegador (Prompt 40).                           |

## 3. Princípios desta rodada

Valem todos os princípios do `PLANO-DE-MELHORIAS.md` e do `CLAUDE.md`. Esta rodada acrescenta:

1. **Um app só.** A extensão usa os mesmos arquivos do site. Nenhuma tela, regra ou texto é duplicado em `extension/`. O que muda por plataforma passa pela porta `js/platform/`.
2. **Os arquivos continuam sendo a fonte.** O `.shn` do Caderno é o arquivo principal (Decisão 110), o JSON é a opção em texto, e o PDF e o EPUB são gerados a partir dele.
3. **Agenda local opcional, sem conteúdo** (D1). Desligada por padrão. Guarda só o necessário para lembrar: `id` e título de cada Caderno, número e data de revisão de cada lição, versão e data da atualização. Nunca guarda itens, textos ou progresso. Fica em `storage.local` (nunca em `storage.sync`, que mandaria os dados ao servidor do navegador), com "Esquecer a agenda" e o aviso de que fica só neste navegador.
4. **Sem promessa de offline nem de horário exato.** Os avisos dizem o que pode falhar (navegador fechado, economia de bateria).
5. **Permissões mínimas.** Nenhuma permissão de acesso a sites (`host_permissions`), nenhum `externally_connectable`. Cada permissão entra no prompt que a usa, com a justificativa escrita para a loja.
6. **Nada sai do aparelho**, como no site. Sem telemetria, sem análise de uso, sem página de "desinstalado".
7. **Avisos próprios da extensão** (seção 7), nos 8 idiomas de `IDIOMAS_INTERFACE`.
8. **Mesmo formato no site e na extensão.** Uma mudança incompatível de formato exige lançar os dois juntos, porque a extensão publicada pode ficar uma versão atrás do site.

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
  PKG --> EXT[extension/\nChrome, Edge e Firefox]
  EXT -.troca a porta.-> PE[js/platform/extension.js]
```

- **Porta de plataforma** (`js/platform/`). Um módulo com uma interface pequena, que o app consulta para o que muda entre plataformas: endereço das bibliotecas (CDN no site, arquivos locais nos pacotes), registrar ou não o service worker, como apoiar o projeto (bloco completo no site, link na extensão), agenda (ausente no site) e textos de aviso da plataforma. A porta nasce no Prompt 43, com `web.js` (o comportamento atual do site), e o Prompt 45 cria `extension.js`. Não há app de computador (Decisão 34). Os empacotadores trocam o módulo na cópia dos arquivos, sem substituição de texto espalhada. Testável com o Vitest como qualquer módulo puro.
- **Empacotamento compartilhado** (`scripts/package/`). Criado no Prompt 43: (a) a lista de arquivos do app empacotado, derivada de `ARQUIVOS_APP` do `sw.js` mais `dicionarios/` e o que o app abre de `docs/guide/` e `docs/img/`; (b) o download das bibliotecas do objeto `CDN`, com versão fixa e hash conferido; (c) a troca da porta. O destino, por enquanto, é só a extensão.
- **Script de tema.** O `index.html` tem um script inline liberado por hash na CSP. Páginas de extensão MV3 não aceitam script inline, nem com hash. O Prompt 43 leva esse script para um arquivo próprio, carregado de forma síncrona no `<head>` (sem piscar o tema), e atualiza a CSP e o teste dela.

### 4.2 Pastas novas

```text
scripts/package/        ← lista de arquivos, bibliotecas com hash, troca da porta (Prompt 43)
js/platform/            ← porta: web.js (Prompt 43); extension.js (Prompt 45)
extension/
├── manifest.template.json   ← modelo único; o script gera o manifesto do Chrome e o do Firefox
├── _locales/<idioma>/messages.json   ← nome e descrição nos 8 idiomas (lojas e navegador)
├── background.js       ← alarmes, notificações e menu do botão direito (sem DOM)
├── popup/              ← janela rápida do botão da barra
├── welcome/            ← página de boas-vindas com os avisos (aberta ao instalar)
└── store/              ← textos e capturas das lojas, nos 8 idiomas
```

O site continua sem etapa de build: quem só mexe no site não instala nada de `extension/`.

## 5. Dados e portabilidade

- **Contrato entre o site e a extensão:** o JSON do Caderno (v2, depois do Prompt 32) e o JSON do progresso. Os dois são validados por inteiro antes de abrir, recusam outra versão com mensagem clara e não são migrados. Nenhum formato novo nesta rodada.
- **Continuar em outro lugar:** a pessoa baixa o JSON num navegador e abre no outro (site, site instalado, extensão do Chrome, extensão do Firefox). Os cenários entram como testes no Prompt 49.
- **Versões do mesmo Caderno:** cada mudança gera `versaoConteudo` + 1 (regra única de `novaVersaoCaderno`, Decisão 29). Ao abrir um Caderno com versão menor do que outro já aberto com o mesmo `id`, o app avisa. Não há mesclagem.
- **Agenda local (D1).** Formato interno, não exportado, com versão própria:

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

  Atualizada pelo app sempre que um Caderno é aberto ou uma versão nova é baixada na extensão, só com a agenda ligada. Um Caderno com `contentVersion` menor nunca sobrescreve um mais novo. Mostra "Agenda atualizada em …" e avisa que estudos feitos em outro navegador só aparecem depois de abrir o Caderno aqui. A função que monta a agenda é pura e usa a classificação única das revisões (`situacaoRevisoes`, com o nome em inglês do Prompt 32).

- **Calendário (.ics).** "Adicionar as revisões ao calendário" gera um arquivo `.ics` a partir do Caderno: um evento de dia inteiro por lição, na data de revisão, com lembrete no horário escolhido. Cada evento tem um `UID` estável (`<id do Caderno>-<id da lição>`) e `SEQUENCE` igual a `versaoConteudo`, para o calendário atualizar o evento em vez de duplicar, onde o aplicativo respeitar isso (o Google Agenda nem sempre respeita: avisar). Vale no site e na extensão, inclusive para quem estuda pelo navegador do celular, e não guarda nada.

## 6. A extensão

### 6.1 O que ela faz

| Parte                     | O que é                                                                                                                                                                 | Por quê                                                                                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **App completo numa aba** | O botão da barra abre o SkillHNotes numa aba da própria extensão, com todas as funções (estudo, voz, PDF, EPUB, Caderno, MP3).                                          | Evita uma interface "compacta" paralela. A janela pequena (popup) fecha quando perde o foco, o que corta o áudio e, no Firefox, fecha ao abrir a escolha de arquivo. |
| **Janela rápida (popup)** | "Abrir o SkillHNotes", "Abrir no painel lateral", a caixa "Estudar este texto" com a escolha do modo e, com a agenda ligada, o resumo "2 lições para hoje, 1 atrasada". | Acesso rápido sem reimplementar telas. O texto vai para o app por `storage.session` (só na memória), e não pela URL.                                                 |
| **Painel lateral**        | O app no painel lateral (Chrome e Edge `side_panel`, Firefox `sidebar_action`), para estudar ou ouvir enquanto lê outra página.                                         | O layout já funciona em 320 a 390 px (conferido nos Prompts 8 e 9 (feitos)).                                                                                         |
| **Estudar a seleção**     | No menu do botão direito sobre um texto selecionado: "Estudar com o SkillHNotes". Abre o app com a seleção.                                                             | Ação manual da pessoa, não captura automática. Usa só a permissão `contextMenus`: o navegador entrega o texto ao clique, sem acesso às páginas (D4).                 |
| **Lembretes**             | Alarme diário no horário escolhido, notificação "Você tem 3 lições para revisar", clique abre a tela Revisar.                                                           | `alarms` e `notifications`, sem servidor (D1).                                                                                                                       |
| **Boas-vindas**           | Ao instalar, uma página com os avisos da seção 7.                                                                                                                       | A pessoa entende desde o começo onde os dados ficam.                                                                                                                 |

### 6.2 Restrições técnicas do Manifest V3

- **Sem código remoto.** As lojas recusam extensões que carregam código de fora do pacote. jsPDF, pdf.js, fflate, lamejs, kokoro-js e o runtime ONNX vão dentro, baixados pelo `scripts/package/` com hash conferido e sem modificação (o Firefox confere bibliotecas de terceiros contra as versões oficiais; arquivos alterados exigem enviar o código-fonte). O modelo do Kokoro é dado, não código: continua sendo baixado do Hugging Face sob demanda, como no site (sem `host_permissions`, porque o Hugging Face responde com CORS aberto; conferir no Prompt 45).
- **CSP das páginas da extensão:** `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`. Sem script inline (ver 4.1). O WebAssembly do Kokoro e do pdf.js precisa de `'wasm-unsafe-eval'`, aceito pelas lojas.
- **Fundo (background):** service worker no Chrome e no Edge, página de eventos no Firefox. O manifesto declara `background.service_worker` e `background.scripts`; cada navegador usa o seu. O fundo não usa DOM e não guarda estado em variáveis: o que precisa sobreviver vai para `storage`.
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
  "permissions": ["storage"], // "alarms" e "notifications" no Prompt 47; "contextMenus" no 46; "sidePanel" só no Chrome
  "side_panel": { "default_path": "index.html" }, // só no manifesto do Chrome
  "sidebar_action": { "default_panel": "index.html" }, // só no manifesto do Firefox
  "content_security_policy": { "extension_pages": "script-src 'self' 'wasm-unsafe-eval'; object-src 'self'" },
  "browser_specific_settings": {
    // só no manifesto do Firefox
    "gecko": { "id": "<id definido no Prompt 42>", "data_collection_permissions": { "required": ["none"] } }
  }
}
```

### 6.4 Lojas (D2)

| Loja                   | Custo (05/12/2026; conferir)  | Pontos de atenção                                                                                                                                     |
| ---------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Firefox Add-ons (AMO)  | Grátis                        | `data_collection_permissions`, bibliotecas sem modificação, revisão manual possível.                                                                  |
| Microsoft Edge Add-ons | Grátis                        | Aceita o mesmo pacote do Chrome.                                                                                                                      |
| Chrome Web Store       | Taxa única de registro, US$ 5 | Formulário de práticas de privacidade ("não coleta dados"), justificativa de cada permissão, finalidade única (estudo de idiomas), sem código remoto. |

A taxa é paga uma vez pelo dono do projeto; para quem usa, a extensão é gratuita. A publicação é feita pelo dono do projeto, com as contas dele. O workflow de lançamento por tag (Prompt 45) anexa os ZIPs da extensão à Release.

## 7. Avisos e comportamentos complementares

Todos nos 8 idiomas, com teste. O texto final é decidido nos prompts; aqui ficam o conteúdo e o lugar.

| Aviso                                                                                                                                                             | Onde                                    | Quando aparece            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------- |
| **Seus arquivos são o seu estudo.** O `.shn` do Caderno é o arquivo principal; desinstalar ou limpar os dados não apaga os arquivos baixados, mas apaga a agenda. | Boas-vindas e configurações             | Ao instalar               |
| **A agenda fica só aqui.** Estudos feitos em outro navegador só aparecem depois de abrir o Caderno aqui. "Agenda atualizada em …". "Esquecer a agenda".           | Configurações da agenda e janela rápida | Ao ligar a agenda         |
| **Lembretes sem horário garantido.** O navegador fechado ou a economia de bateria podem atrasar ou impedir o aviso.                                               | Ao ligar os lembretes                   | Ao ligar                  |
| **Precisa de internet para algumas funções** (voz online, modelo do MP3, dicionários de fonética, tradução). Os arquivos baixados funcionam sem internet.         | Boas-vindas                             | Ao instalar               |
| **Extensão atrás do site.** Arquivo de formato mais novo: "Este arquivo foi criado por uma versão mais nova. Atualize a extensão."                                | Ao abrir o arquivo                      | Ao abrir arquivo recusado |
| **Apoie o projeto** abre a página do site no navegador.                                                                                                           | Rodapé                                  | Sempre, como no site      |

## 8. Apoio ao projeto

O bloco "Apoie o projeto" do site (Pix, Bitcoin e HiddenSwap) continua no site. Na extensão, ele vira um link "Apoie o projeto (abre o site)", sem QR code, endereço ou pagamento dentro do pacote (D3). Assim nenhuma loja precisa avaliar meios de pagamento. Materiais pagos ficam fora.

## 9. Privacidade e declarações

- Página de privacidade no site (Prompt 44), nos 8 idiomas: nada sai do aparelho; a agenda opcional fica no navegador; vozes online e a tradução nativa dependem do navegador; o modelo do MP3 e os dicionários são baixados de servidores públicos sem enviar nada da pessoa.
- Chrome Web Store e Edge: "não coleta nem usa dados". AMO: `data_collection_permissions: none`.

## 10. Versões, lançamento e CI

- **Versão única.** A extensão usa `APP.version`. Uma tag `vX.Y.Z` (workflow criado no Prompt 45) gera os ZIPs da extensão (Chrome e Firefox) como arquivos da Release. O envio às lojas é manual, pelo dono do projeto.
- **CI em PRs que mexem em `extension/`:** `web-ext lint` (Firefox), validação do manifesto do Chrome, montagem dos pacotes e testes do fundo e da janela rápida com o Vitest; testes de ponta a ponta com o Playwright carregando a extensão no Chromium (o Firefox carrega extensões temporárias pelo `web-ext run`).
- **Credenciais.** As contas e chaves das lojas ficam fora do repositório, com o dono do projeto. Nenhum prompt cria, lê ou guarda credenciais.
- **Regra de formato:** mudança incompatível em qualquer formato sobe o primeiro número e lança site e extensão juntos.

## 11. Testes e validação cruzada

Além dos testes de cada prompt, o Prompt 49 executa e registra em `docs/<idioma>/manual-validation.md`:

| Cenário                                                                                        | Como                                                                         |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Caderno criado no site, revisado na extensão do Chrome e aberto no Firefox e no site instalado | JSON baixado e aberto em cada um; `versaoConteudo` sobe uma vez por download |
| Progresso salvo na extensão e continuado no site (computador e celular)                        | JSON de progresso                                                            |
| Versão mais antiga aberta depois da mais nova                                                  | Aviso de versão mais antiga                                                  |
| Arquivo de formato mais novo numa extensão antiga                                              | Mensagem pedindo para atualizar                                              |
| Agenda com o navegador fechado, suspenso e reiniciado                                          | Notificação no dia seguinte, alarme recriado                                 |
| Calendário (.ics) importado de novo depois de uma revisão                                      | Evento atualizado ou duplicado, registrado por aplicativo de calendário      |
| Voz, MP3, PDF, EPUB e Caderno no painel lateral                                                | Fluxos principais do Prompt 30                                               |

## 12. Decisões

### 12.1 Tomadas pelo time (05/12/2026)

| #   | Decisão                                                                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | **Agenda local opcional** na extensão, só com datas e títulos, sem conteúdo, desligada por padrão, em `storage.local`, com os avisos da seção 7.      |
| D2  | **Lojas:** Firefox Add-ons e Edge Add-ons (grátis) e Chrome Web Store (taxa única de US$ 5, paga pelo dono do projeto).                               |
| D3  | **Apoio na extensão:** só um link para a página do site.                                                                                              |
| D4  | **"Estudar a seleção"** no menu do botão direito, como ação manual, só com a permissão `contextMenus`.                                                |
| D5  | **Mesclagem de Cadernos** fora desta rodada. O aviso de versão mais antiga cobre o risco principal.                                                   |
| D6  | **Só navegador.** O SkillHNotes é para estudar no navegador; não há app para celular neste projeto. No celular, vale o site instalado pelo navegador. |

### 12.2 Para confirmar no Prompt 42

- Titular das contas das lojas e o `id` fixo da extensão no Firefox (formato `nome@domínio`; não precisa ser um domínio próprio).
- Se as regras das lojas mudaram desde 05/12/2026 (seção 6.4).

## 13. Riscos

| Risco                                                  | Efeito                | Mitigação                                                                              |
| ------------------------------------------------------ | --------------------- | -------------------------------------------------------------------------------------- |
| Política das lojas muda                                | Recusa ou remoção     | Conferir no Prompt 42 e antes de cada envio; nada de código remoto, permissões mínimas |
| Revisão do Firefox pede o código-fonte das bibliotecas | Atraso                | Bibliotecas copiadas sem modificação, com hash e origem registrados                    |
| Extensão publicada fica atrás do site                  | Arquivo novo recusado | Mensagem "atualize a extensão"; formatos só com campos opcionais entre versões maiores |
| Agenda desatualizada                                   | Lembrete errado       | "Atualizada em", aviso e atualização a cada abertura do Caderno                        |
| Painel lateral estreito demais para alguma tela        | Tela cortada          | Conferir 320 a 400 px no Prompt 46 e corrigir no CSS do app, não na extensão           |

## 14. Prompts desta rodada

Numeração contínua, só com números, na ordem de execução (Decisão 16). Cada prompt é um arquivo em `prompts/`, com a caixa "Feito" e o bloco `txt` (Decisão 34).

| Prompt | Entrega                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------ |
| 56     | Abertura da rodada: conferir o plano e as regras das lojas e registrar o que falta decidir (só documentação) |
| 57     | Base comum (1/2): porta de plataforma, empacotamento e script de tema fora do HTML                           |
| 58     | Base comum (2/2): lembretes por calendário (.ics) no site e página de privacidade                            |
| 59     | Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo numa aba e lançamento por tag      |
| 60     | Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"                                          |
| 61     | Extensão (3/4): agenda opcional, alarmes e notificações                                                      |
| 62     | Extensão (4/4): avisos, lojas e lançamento                                                                   |
| 63     | Validação cruzada (site e extensões) e fechamento da rodada                                                  |

## 15. Fora de escopo

- App para celular (decisão do time, 05/12/2026; D6).
- Sincronização automática, conta, servidor, push por servidor, `storage.sync`.
- Mesclagem de Cadernos ou de progresso (D5).
- Leitura automática de páginas visitadas, permissões de acesso a sites.
- Guardar conteúdo, itens ou progresso no navegador.
- Promessa de uso offline ou de horário exato de lembrete.
- Safari e iOS (exigem conta paga da Apple).
- Materiais pagos e cobrança dentro das lojas.

## 16. Pontos da rodada atual que afetam esta

Levantados na revisão de 05/12/2026 (Decisão 31) e ajustados pela Decisão 34, que tirou o instalador para computador. O Prompt 42 confere se foi feito assim.

- **Porta e empacotamento:** como não há mais instalador Electron, a porta `js/platform/` e o `scripts/package/` nascem nesta rodada, no Prompt 43. A lista de arquivos sai de `ARQUIVOS_APP`, mais `dicionarios/` (Prompt 14) e o que o app abre de `docs/guide/` (Prompt 38) e `docs/img/`, e o script baixa as bibliotecas conferindo o hash.
- **Lançamento por tag:** nasce no Prompt 45, com a extensão. O site continua com uma versão por PR (Decisão 15).
- **Nomes do código:** em inglês desde o Prompt 16 (feito) (tabela em `prompts/nomes.md`).
- **Prompt 40 (aviso de versão):** o `skipWaiting()` sai do evento install e passa a ser chamado pela mensagem `SKIP_WAITING`, com recarga no `controllerchange`. A extensão não registra o service worker.

## 17. Rodada seguinte

O núcleo da rodada de aprendizagem, no `PLANO-APRENDIZAGEM.md` (Prompts 50 a 55, 66 e 70), vem antes das extensões, e a validação dele na extensão fica no Prompt 49 (Decisão 100c). O resto da rodada vem depois dos Prompts 13b a 13d. Ela reutiliza os mesmos arquivos do site, e o que mudar no app precisa funcionar também na extensão (aba e painel lateral).

## 18. Fontes consultadas (05/12/2026)

- Código remoto e CSP no MV3: [Chrome, remotely hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) e [improve security](https://developer.chrome.com/docs/extensions/develop/migrate/improve-security).
- Declaração de dados no Firefox: [Mozilla Add-ons Blog](https://blog.mozilla.org/addons/2025/10/23/data-collection-consent-changes-for-new-firefox-extensions/) e [Extension Workshop](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/).
