# PROMPT 45 — Extensão (1/4): pacote MV3 para Chrome, Edge e Firefox com o app completo e lançamento por tag

**Critério da revisão de qualidade (Decisão 94)** — Validar instalações separadas por navegador e limitar permissões às ações entregues.

- [ ] Feito

```txt
Escopo: pacote da extensão com o app numa aba, CI e lançamento por tag. Fica para depois: janela rápida e painel lateral (Prompt 46), agenda (Prompt 47) e lojas (Prompt 48).

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seções 4, 6 e 10. Os Prompts 43 e 44 criaram a porta de plataforma, o empacotamento e o calendário. O Manifest V3 não aceita código remoto nem script inline; o Firefox exige `data_collection_permissions` em extensões novas. Não existe ainda lançamento por tag: o site continua com uma versão por PR (Decisão 15), e os pacotes da extensão saem quando o dono do projeto criar a tag.

Tarefa: Criar a extensão para Chrome e Firefox que abre o app completo numa aba da própria extensão, com um pacote só e o manifesto gerado para cada navegador, e o workflow que anexa os pacotes a uma Release a partir de uma tag.

## 1. Levantamento antes de editar
- Ler scripts/package/ e js/platform/ (Prompt 43), os workflows da CI e os testes de ponta a ponta (Prompt 18, feito).
- Conferir as versões atuais do web-ext e o suporte do Playwright a extensões no Chromium. Apresentar a estrutura e o plano e aguardar aprovação.

## 2. Estrutura (extension/)
- `manifest.template.json` e um gerador que escreve o manifesto do Chrome e o do Firefox (Firefox: `browser_specific_settings.gecko` com id fixo, versão mínima e `data_collection_permissions: { required: ["none"] }`; fundo com `service_worker` e `scripts`).
- Versão do manifesto sempre igual a APP.version, com teste.
- `_locales/<idioma>/messages.json` com o nome e a descrição nos 8 idiomas.
- Ícones nos tamanhos pedidos pelas lojas, gerados a partir de icons/.
- CSP das páginas: `script-src 'self' 'wasm-unsafe-eval'; object-src 'self'`.
- Só a permissão `storage` neste prompt (para o texto da janela rápida no Prompt 46 e a agenda no Prompt 47), ou nenhuma, se não for usada ainda.

## 3. App numa aba
- O clique no botão da barra abre (ou foca) a aba do app. A porta `js/platform/extension.js`: bibliotecas locais, sem service worker, apoio como link para o site.
- Conferir que tudo funciona dentro da extensão: voz, PDF, EPUB, Caderno, revisão, Gerenciar, fonética, guia de uso, MP3 (modelo baixado do Hugging Face sob demanda), downloads e abrir arquivos.

## 4. Build, CI e lançamento por tag
- `scripts/package/` gera `skillhnotes-chrome-<versão>.zip` e `skillhnotes-firefox-<versão>.zip`.
- CI nos PRs que mexem em extension/: montar os pacotes, `web-ext lint` sem erros, teste de ponta a ponta no Chromium com a extensão carregada (abrir a aba, estudar um texto, exportar e reabrir um EPUB). O Firefox carregado por `web-ext run` num teste de fumaça, se for estável; senão, registrar como verificação manual.
- Workflow de lançamento por tag: a tag `vX.Y.Z` (igual a APP.version, conferida pelo workflow) cria a Release do GitHub e anexa os dois ZIPs e o inventário das bibliotecas. Grátis em repositório público. Nenhuma credencial de loja no repositório.

## 5. Documentação e testes
- Documentação técnica (três idiomas): extension.md (estrutura, build, permissões, como carregar a extensão sem publicar) e o lançamento por tag em contributing.md. CHANGELOG com a versão nova. Marcar no plano.
- Testes: manifesto gerado para cada navegador (chaves exclusivas de cada um só no seu), versão igual à do app, CSP, porta da extensão, nenhum endereço remoto de código no pacote (varrer os arquivos), textos de _locales nos 8 idiomas, workflow recusando tag diferente da versão.

## Validação
`npm run check`. Carregar a extensão sem publicar no Chrome, no Edge e no Firefox e fazer os fluxos principais do Prompt 30. Rodar o workflow de lançamento numa tag de teste, se o dono do projeto autorizar.

## Git
- Branch: `feat/extensao-pacote`.
- Commit: `feat: add Chrome and Firefox extension with the full app`.
- Abrir PR contra a main, com a versão nova. Não fazer push nem criar tag sem autorização.

## Relatório final
Estrutura, manifestos, tamanho dos pacotes, o que funcionou em cada navegador, CI, lançamento por tag, testes e limitações.
```
