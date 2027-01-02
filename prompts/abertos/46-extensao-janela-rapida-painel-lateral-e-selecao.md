# PROMPT 46 — Extensão (2/4): janela rápida, painel lateral e "Estudar a seleção"

**Critério da revisão de qualidade (Decisão 94)** — Preservar texto ao fechar janela rápida. Especificar a expectativa de perda em memória e saída.

- [ ] Feito

> **Ajuste da Decisão 81 (17/12/2026):** A seleção pode abrir também um conteúdo novo no editor geral (avulso, com "Adicionar ao caderno", [Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)), além do estudo de idiomas. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: janela rápida, painel lateral e "Estudar com o SkillHNotes". Fica para depois: agenda e notificações (Prompt 47) e lojas (Prompt 48).

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seção 6.1, e decisão D4. O Prompt 45 criou a extensão com o app numa aba. A janela do botão (popup) fecha ao perder o foco, o que corta o áudio e, no Firefox, fecha ao abrir a escolha de arquivo: por isso ela só encaminha para o app, sem reimplementar telas.

Tarefa: Criar a janela rápida, abrir o app no painel lateral e "Estudar com o SkillHNotes" no menu do botão direito.

## 1. Levantamento antes de editar
- Ler extension/, js/platform/extension.js e como as telas recebem texto (modos Texto, Frases e Palavras).
- Conferir `side_panel` (Chrome), `sidebar_action` (Firefox), `storage.session` e `contextMenus` nos dois navegadores. Apresentar o plano e aguardar aprovação.

## 2. Janela rápida (popup)
- "Abrir o SkillHNotes", "Abrir no painel lateral" e a caixa "Estudar este texto" com a escolha do modo (Texto, Frases ou Palavras).
- O texto vai para o app por `storage.session` (só na memória, apagado ao fechar o navegador), nunca pela URL. O app lê, apaga e abre o modo escolhido.
- Mesmo visual do app (tokens de cor, tema escuro), acessível por teclado, textos nos 8 idiomas. Lugar reservado para o resumo da agenda (Prompt 47).

## 3. Painel lateral
- Chrome: `side_panel` com o app. Firefox: `sidebar_action`. O manifesto de cada navegador só leva a sua chave.
- Conferir o layout em 320 a 400 px, a voz tocando com o painel aberto e o aviso ao fechar com alterações não baixadas.

## 4. Estudar a seleção (D4)
- Item "Estudar com o SkillHNotes" no menu do botão direito, só sobre texto selecionado. O fundo recebe o texto do próprio clique (sem permissão de acesso a sites), guarda em `storage.session` e abre o app. Nada é lido da página sem o clique da pessoa.
- Permissão `contextMenus`, com a justificativa para as lojas escrita em extension/store/.

## 5. Documentação e testes
- Documentação técnica (três idiomas) e guia de uso (8 idiomas): janela rápida, painel lateral e seleção. CHANGELOG com a versão nova.
- Testes: texto passado e apagado depois de lido, modos certos, texto vazio ou longo demais (limite dos modos), painel em cada navegador, menu só com seleção, nenhuma permissão de site no manifesto, textos nos 8 idiomas; ponta a ponta no Chromium (popup → app com o texto).

## Validação
`npm run check`. Testar no Chrome, no Edge e no Firefox: popup, painel lateral com a voz e a seleção numa página qualquer.

## Git
- Branch: `feat/extensao-acesso-rapido`.
- Commit: `feat: add extension popup, side panel and study selection`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Janela rápida, painel lateral por navegador, seleção, permissões, testes e limitações.
```
