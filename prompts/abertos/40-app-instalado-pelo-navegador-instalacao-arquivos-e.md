# PROMPT 40 — App instalado pelo navegador: instalação, arquivos e aviso de versão nova

**Critério da revisão de qualidade (Decisão 94)** — Verificar instalação fria, atualização, dependências sob demanda e vozes sem rede separadamente.

- [ ] Feito

> **Ajuste da Decisão 118 (30/12/2026):** No `file_handlers`, o `.shn` leva o ícone do [marcador](../planejamento/saidas/telas/identidade/identidade-proposta.png). O Caderno e o avulso usam a mesma extensão: o sistema mostra um ícone só, e as mãos do avulso aparecem apenas dentro do app. Conferir em quais sistemas o ícone aparece.

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** Os arquivos `.shn` entram no `file_handlers` com o tipo próprio (Decisão 97g). Gravar por cima do arquivo aberto não entra aqui: é o [Prompt 40a](40a-salvar-no-mesmo-arquivo.md), depois deste (Decisão 102e), e um arquivo aberto pela `launchQueue` continua sendo salvo por download. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** É aqui que o app instalado passa a prometer que funciona sem rede, com os limites escritos na interface e no README (Decisão 54). A regra do `CLAUDE.md` sobre "não prometer offline" é atualizada neste PR. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** As ações de arquivo do sistema seguem a tela inicial da Decisão 80: o "Abrir arquivo" é o cartão Ler, e o "Abrir progresso" é o "Abrir marcador" de "Continuar" (Decisões 77 e 81). Um arquivo de conteúdo avulso (pacote v3, Decisão 81a) abre no editor. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: instalação pelo navegador (computador e celular), abrir arquivos e aviso de versão nova. Não há instalador próprio para computador (Decisão 34): o app instalado pelo navegador é a versão instalável.

Contexto: Projeto SkillHNotes. Decisões 28 e 34. O app continua sendo o site, instalável como PWA pelo navegador: no computador, Chrome e Edge no Windows, no Linux e no macOS e "Adicionar ao Dock" no Safari do macOS; no celular, Chrome no Android ("Instalar app") e Safari no iPhone e no iPad ("Adicionar à Tela de Início"). O SkillHNotes é para estudar no navegador: no celular, o app é o site instalado assim. Hoje o sw.js chama `skipWaiting()` dentro do evento install: a versão nova assume sozinha, sem aviso, enquanto a página aberta continua com os arquivos antigos até recarregar. Este prompt melhora a instalação pelo navegador, que é a única versão instalável (o instalador Electron saiu do plano na Decisão 34).

Tarefa: Completar o manifesto, abrir arquivos do app com dois cliques, oferecer "Instalar o app" e avisar quando sair uma versão nova.

## 1. Levantamento antes de editar
- Ler manifest.json, sw.js (instalação, ativação, VERSAO, o `skipWaiting()` do install), o teste de troca de versão do service worker (Prompt 18, feito), js/main.js (registro do service worker), js/core/router.js (podeSair) e o topo da tela (lugar previsto no Prompt 28).
- Conferir o suporte atual de `file_handlers`, `launchQueue`, `beforeinstallprompt` e `shortcuts` em cada navegador. Apresentar o plano e aguardar aprovação.

## 2. Manifesto
- Descrição atual do app (nome SkillHNotes, sem prometer o que o app não faz), `shortcuts` (por exemplo, abrir progresso e Revisar), `screenshots` para a janela de instalação.
- `file_handlers` para os arquivos do app (.json do Caderno e do progresso, .pdf e .epub): com o app instalado no Chrome ou no Edge, um duplo clique abre o arquivo no app pela `launchQueue`, com a mesma validação da tela Revisar. Navegadores sem suporte continuam abrindo pelo botão de arquivo.

## 2a. Receber um texto pelo "Compartilhar" do aparelho (Decisão 128)
- Com o app instalado, a pessoa compartilha um texto de outro programa e ele abre como material novo, sem estudar nem salvar sozinho. Usa o `share_target` do manifesto, que não existe em todos os navegadores.
- Só entra se um teste provar que o texto não sai do aparelho. Com `GET`, ele vai no endereço da página. Com `POST`, quem recebe é o service worker, e, se ele não estiver ativo, o pedido segue para o GitHub Pages com o texto dentro.
- Provar antes do código: primeira abertura, service worker parado, em atualização, desregistrado e com falha, sem nenhum pedido com o texto na rede e sem nada gravado no aparelho. Se um caso falhar, não entregar, registrar o motivo na Decisão 128 e manter colar o texto.

## 3. "Instalar o app"
- Botão no topo, que aparece só onde o navegador oferece a instalação (`beforeinstallprompt`, inclusive no Chrome do Android) e some depois de instalado (`display-mode: standalone`). No Safari do iPhone e do iPad, onde não há o evento, mostrar uma dica discreta com o passo "Compartilhar → Adicionar à Tela de Início", que a pessoa pode fechar (sem guardar nada: a dica volta na próxima visita). Nos outros navegadores, nada aparece; o guia explica cada sistema.
- Conferir no celular instalado: ícone, tela de abertura, cor da barra, tema escuro, botão voltar com `podeSair`, downloads e abrir arquivos.

## 4. Aviso de versão nova
- Quando o service worker de uma versão nova termina de instalar (estado `waiting`), mostrar no topo: "Versão X lançada. Clique para atualizar." O número vem do próprio service worker novo.
- Tirar o `skipWaiting()` do install, para o service worker novo ficar em `waiting`. O clique manda a mensagem `{ type: 'SKIP_WAITING' }`; o service worker chama `skipWaiting()` só ao recebê-la, e a página recarrega uma vez no evento `controllerchange`. Na primeira instalação (sem service worker anterior) não há aviso. Com estudo, Caderno editado, revisado ou gerenciado e não baixado, pedir confirmação antes (`podeSair`).
- Conferir se há versão nova ao abrir, ao voltar para a aba (`visibilitychange`) e de tempos em tempos (por exemplo, a cada 6 horas), com `registration.update()`. Sem telemetria e sem nada gravado no site.

## 5. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar a fonte do guia de uso (docs/guide/source/, instalar pelo navegador em cada sistema, nos 8 idiomas; os PDFs e EPUBs do guia são gerados de novo só no Prompt 41), os três READMEs, a documentação técnica (pwa-and-offline.md, nas três línguas, sem prometer uso offline) e o CHANGELOG com a versão nova.
- Testes: manifesto válido (campos e ícones), abertura pela `launchQueue` com arquivo válido e inválido, o texto compartilhado em cada estado do service worker (se entrar), botão de instalar só com o evento, aviso com o número da versão, atualização com e sem alterações não baixadas, conferência periódica. Atualizar o teste de troca de versão do Prompt 18 (feito): a versão nova espera em `waiting` e só assume depois da mensagem.

## Validação
`npm run check`. Instalar no Chrome e no Edge (Windows e Linux), no Chrome de um Android real e no Safari de um iPhone (se houver aparelho), abrir um Caderno com dois cliques no computador e publicar uma versão de teste local para ver o aviso.

## Git
- Branch: `feat/pwa-instalacao-atualizacao`.
- Commit: `feat: improve PWA install, file opening and update notice`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Manifesto, suporte por navegador, o resultado da prova do "Compartilhar", aviso de versão, arquivos, testes e limitações.
```
