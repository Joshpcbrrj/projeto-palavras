# PROMPT 48 — Extensão (4/4): avisos, lojas e lançamento

**Critério da revisão de qualidade (Decisão 94)** — Separar aceite das lojas da implementação e conferir texto de privacidade em cada uma.

- [ ] Feito

```txt
Escopo: avisos da extensão, material das lojas e passo a passo de envio. Fica para depois: validação cruzada e fechamento (Prompt 49).

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seções 6.4, 7, 8 e 9, e decisões D2 e D3. A extensão está completa (Prompts 45 a 47). A publicação nas lojas é feita pelo dono do projeto, com as contas e chaves dele; nenhum prompt cria, lê ou guarda credenciais.

Tarefa: Fechar os avisos da extensão, preparar o material das lojas nos 8 idiomas e deixar o lançamento pronto para o dono do projeto enviar.

## 1. Levantamento antes de editar
- Ler extension/, a página de privacidade (Prompt 44), o workflow de lançamento por tag (Prompt 45) e as regras das lojas registradas no Prompt 42 (conferir de novo se mudaram). Apresentar o plano e aguardar aprovação.

## 2. Avisos
- Página de boas-vindas, aberta ao instalar, com os avisos da seção 8 do plano: os arquivos são o estudo; desinstalar apaga a agenda, não os arquivos; funções que precisam de internet; lembretes sem horário garantido.
- Arquivo de formato mais novo que a extensão: "Este arquivo foi criado por uma versão mais nova. Atualize a extensão." (reaproveitar a recusa de versão que já existe).
- "Apoie o projeto" como link para a página do site (D3), sem QR code nem endereço dentro da extensão.

## 3. Material das lojas (extension/store/)
- Nome, descrição curta e longa nos 8 idiomas, sem prometer o que o app não faz (offline, horário exato).
- Capturas com dados fictícios (aba, painel lateral, janela rápida, notificação), no tamanho de cada loja.
- Justificativa de cada permissão e respostas de privacidade: Chrome Web Store ("não coleta dados"), AMO (`data_collection_permissions: none`), Edge (o mesmo do Chrome), com o link da página de privacidade.
- Inventário das bibliotecas (do Prompt 43) para a revisão do Firefox.
- O fechamento da rodada (validação cruzada e documentação) é o Prompt 49.

## 4. Lançamento
- A tag `vX.Y.Z` anexa os dois ZIPs à Release (Prompt 45). Documentar em contributing.md (três idiomas) o passo a passo de envio a cada loja, o que conferir antes e o que fazer se a revisão recusar.
- Ordem sugerida de envio: Firefox e Edge (grátis) e depois Chrome Web Store (D2). Uma recusa numa loja não bloqueia as outras.

## 5. Documentação e testes
- Três READMEs: a extensão como alternativa ao site, com os links das lojas quando existirem. Guia de uso (8 idiomas): instalar e usar a extensão. CHANGELOG com a versão nova. Marcar no plano.
- Testes: boas-vindas abrindo só na instalação (não na atualização), avisos nos 8 idiomas, mensagem de versão mais nova, apoio como link, material das lojas completo nos 8 idiomas (teste que confere os arquivos).

## Validação
`npm run check`. Instalar os ZIPs gerados pela Release de teste no Chrome, no Edge e no Firefox. O dono do projeto envia às lojas e informa o resultado da revisão.

## Git
- Branch: `feat/extensao-lojas`.
- Commit: `feat: add extension notices and store listings`.
- Abrir PR contra a main, com a versão nova. Não fazer push nem criar tag sem autorização.

## Relatório final
Avisos, material de cada loja, passos de envio, resultado das revisões das lojas (informado pelo dono do projeto) e pendências.
```
