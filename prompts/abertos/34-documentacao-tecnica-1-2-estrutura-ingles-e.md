# PROMPT 34 — Documentação técnica (1/2): estrutura, inglês e migração de docs/

**Critério da revisão de qualidade (Decisão 94)** — Declarar fonte canônica em inglês e testar links após movimentação dos documentos. Preservar índice, páginas individuais de funcionalidades, matrizes e verificações da Estabilização 12–13. O destino de `docs/FUNCIONALIDADES.md` e de `docs/funcionalidades/` está na seção "Migração" do [índice](../../docs/FUNCIONALIDADES.md#migração-prompts-34-e-35): as páginas já têm nomes em inglês e vão com `git mv` para `docs/en/features/`.

- [ ] Feito

```txt
Escopo: estrutura e inglês da documentação técnica. Fica para depois: português e espanhol (Prompt 35) e READMEs (Prompt 36).

Contexto: Projeto SkillHNotes. Decisão 26. O nome, os identificadores e o formato dos arquivos são os finais (Prompts 32 e 33). O projeto é aberto: a documentação técnica é para quem chega ao repositório e quer entender, estudar ou contribuir com PRs. Ela fica em docs/, em três idiomas (inglês, português e espanhol), com o inglês como fonte; as traduções são o Prompt 35. O guia de uso para quem estuda é outra coisa (Prompts 37 e 38).

Tarefa: Criar a estrutura da documentação técnica em docs/, escrever o conteúdo em inglês e levar para ela a documentação técnica que hoje fica solta em docs/.

## 1. Levantamento antes de editar
- Ler docs/ARQUITETURA.md, os docs/FORMATO-*.md, docs/ROADMAP.md, docs/TTS-POC.md, docs/VALIDACAO-MANUAL.md, CONTRIBUTING.md, CLAUDE.md, README.md, o PLANO-DE-MELHORIAS.md e o código.
- Buscar todas as referências a esses arquivos (README, CLAUDE.md, CONTRIBUTING.md, comentários no código, testes, workflows) para atualizar os links depois.
- Apresentar a lista final de arquivos e o índice e aguardar aprovação.

## 2. Estrutura aprovada
docs/
├── README.md                ← escolha de idioma (English | Português | Español), igual ao topo dos READMEs principais
├── en/                      ← FONTE
│   ├── README.md            ← índice: o que é cada parte, por onde começar e os links
│   ├── getting-started.md   ← requisitos, instalar, rodar, comandos (dev, test, check, coverage)
│   ├── architecture.md      ← visão geral, pastas, fluxo de dados, quem chama quem
│   ├── contributing.md      ← branch, commits, versão em todo PR, CHANGELOG, regras de PR, CI
│   ├── testing.md           ← Vitest, jsdom, cobertura mínima, como escrever testes
│   ├── i18n.md              ← os 8 idiomas da interface, como acrescentar um texto ou um idioma
│   ├── study-modes.md       ← Texto, Frases e Palavras, sessão e progresso por item
│   ├── notebook.md          ← Caderno: lições, revisão espaçada, painel, editar, revisar, gerenciar
│   ├── audio-tts.md         ← voz do navegador, MP3, Kokoro, Workers
│   ├── phonetics.md         ← dicionários de fonética, script de preparo, créditos
│   ├── pwa-and-offline.md   ← service worker, cache por versão, sem promessa offline
│   ├── security.md          ← CSP, montagem segura de HTML, pdf.js, nada sai do navegador
│   ├── browser-support.md   ← piso de navegadores
│   └── file-formats/
│       ├── README.md        ← índice dos formatos e o pacote em comum
│       ├── pdf.md
│       ├── epub.md
│       ├── notebook.md      ← JSON do Caderno, cópia leve e completa, recuperação
│       └── progress.md
├── pt-BR/ e es/             ← traduções, com os mesmos arquivos (Prompt 35)
├── guide/                   ← guia de uso (Prompts 37 e 38)
├── demo/, screenshots/, img/ ← como hoje
- Os nomes dos arquivos são os mesmos, em inglês, nas três pastas (o teste do Prompt 35 depende disso).
- Arquivos novos que surgirem no levantamento (por exemplo, o relatório do TTS e a validação manual) entram na pasta de idioma, com um link no índice.

## 3. Conteúdo
- Escrito para quem chega de fora: um assunto por arquivo, seções curtas, exemplos com caminhos reais do código, diagramas em Mermaid onde ajudarem. Cada arquivo diz no começo para quem é e o que a pessoa vai aprender.
- O índice (docs/en/README.md) agrupa as partes ("Começar", "Como o app funciona", "Formatos de arquivo", "Contribuir"), explica cada uma em uma linha e tem o link de cada arquivo.

## 4. Migração
- Mover com `git mv`, para manter o histórico: ARQUITETURA.md → en/architecture.md; FORMATO-PDF.md → en/file-formats/pdf.md; FORMATO-EPUB.md → en/file-formats/epub.md; FORMATO-CADERNO.md → en/file-formats/notebook.md; FORMATO-PROGRESSO.md → en/file-formats/progress.md; TTS-POC.md e VALIDACAO-MANUAL.md para a pasta en/. Reescrever em inglês no mesmo PR.
- docs/ROADMAP.md: aproveitar o que ainda vale no índice ou deixar para a decisão do Prompt 41.
- Atualizar todos os links do levantamento. Até o Prompt 35, o docs/README.md lista só o inglês, sem links quebrados.
- CONTRIBUTING.md (raiz) fica curto, com o link para contributing.md de cada idioma. CLAUDE.md passa a apontar para docs/en/ e ganha a regra: mudança na documentação técnica atualiza o inglês e as traduções no mesmo PR.

## Validação
`npm run check`. Conferir os links no GitHub (caminhos relativos).

## Git
- Branch: `docs/documentacao-tecnica`.
- Commit: `docs: add English technical documentation and move format docs`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Arquivos criados e movidos, índice, links atualizados e limitações.
```
