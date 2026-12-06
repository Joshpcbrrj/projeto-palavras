# PROMPT 2 — Publicar A 3.13.1 E Alinhar A Documentação

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras" (versão 3.13.0). Siga o CLAUDE.md da raiz.

Situação: a main já tem tudo (PRs #26 a #28): jsPDF 4.2.1, proteção do pdf.js, Fase S, fluxo do Caderno com EPUB, LF obrigatório, CI em todo PR, main protegida. Só existe a branch main. Falta publicar a versão e alinhar a documentação.

Tarefa: publicar a 3.13.1 e alinhar a documentação às decisões novas. Sem mudança de comportamento do app.

## 1. Publicar a 3.13.1
- Conferir antes com `git fetch` que a main local é igual à origin/main.
- Sincronizar package.json, js/config.js (APP.versao) e sw.js em 3.13.1, para que os aparelhos com o app instalado recebam o jsPDF 4.2.1 e a proteção do pdf.js.
- Mover a seção "[Não lançado]" do CHANGELOG.md para 3.13.1 e acrescentar as mudanças de fluxo dos PRs #27 e #28 (LF, CI em todo PR).

## 2. Tirar a promessa de compatibilidade com arquivos antigos
Decisão: o app não mantém compatibilidade com formatos antigos. Este prompt muda só a documentação e as regras. O código de leitura antiga sai no Prompt 30.
- PLANO-DE-MELHORIAS.md, seção 7: trocar "PDF v3 continua compatível com arquivos antigos; novos campos são opcionais" pela regra nova: cada mudança de formato vale só para os arquivos novos, sem leitura da versão anterior nem migração.
- PLANO-DE-MELHORIAS.md, P3c: tirar "ler o formato anterior quando o formato mudar".
- PLANO-DE-MELHORIAS.md, P5b: tirar "inclusive os gerados antes do Caderno existir". A conversão vale para arquivos no formato atual.
- PLANO-DE-MELHORIAS.md: criar o item "Remover a leitura de formatos antigos" com a Decisão 5 = B (os PDFs, EPUBs e JSONs gerados antes deixam de abrir) e a Decisão 6 pendente (texto livre).
- Itens já concluídos ([x]) que citam compatibilidade, como C1 e E6: não reescrever o histórico.
- docs/FORMATO-PDF.md: a seção "Compatibilidade futura" passa a dizer que uma mudança de formato usa novo marcador e que versões anteriores não são lidas. A leitura de v1, v2 e do JSON legado que ainda existe no código fica descrita como temporária, a ser removida.
- docs/FORMATO-EPUB.md (linha ~49): mesma regra.
- CLAUDE.md e CONTRIBUTING.md: a regra "mudança incompatível exige nova versão do marcador e leitura da versão anterior" passa a ser "nova versão do marcador, sem leitura da versão anterior".
- README.md: tirar "abrir PDFs antigos ... arquivos JSON de materiais de versões anteriores" (linha ~65) e "e compatibilidade" no link de FORMATO-PDF (linha ~122).
- docs/ARQUITETURA.md: "suporte a formatos antigos" (linha ~33) e "JSON de materiais legados" (linha ~68) passam a constar como temporários.

## 3. Tirar a promessa de uso offline (pendência já registrada no plano)
- README.md: selo "instalável e offline" (linha ~9), "Funciona como PWA" (linha ~55), privacidade (linha ~88) e o link de ARQUITETURA (linha ~121). Reescrever o cache como otimização, sem promessa (princípio 6). Manter que os arquivos baixados podem ser usados offline (princípio 8).
- Conferir o mesmo termo em docs/ARQUITETURA.md.

## 4. Atualizar o plano
- Marcar como feitos: publicar fix/bibliotecas-pdf e tirar a promessa de uso offline. ("Merge na ordem certa" e "Apagar branches já mescladas" já foram marcados no PR #28.)
- Fase Q: o rebrand para LLBY e os identificadores em inglês foram aprovados. Tirar "(suspensa)" do título da fase e da tabela-resumo (linha ~205). Q1 e Q2 deixam de estar suspensos e ganham um item novo, Q3 (revisão de arquitetura e qualidade do código, Prompt 28), antes do rebrand (Prompt 29). Tirar o item correspondente de "Fora de escopo".
- CLAUDE.md e CONTRIBUTING.md: a regra "não renomear para inglês sem decisão explícita (Fase Q)" passa a dizer que a decisão foi tomada e que a troca acontece só no Prompt 29. Até lá, os nomes novos continuam em português.
- Fase R2: os dois vídeos mostram também o EPUB (exportação, reabertura e Caderno em EPUB).

## Validação
- `npm run check`.
- Conferir que a versão é 3.13.1 nos três arquivos (o teste de versão cobre isso).
- Buscar "compatív", "antigo", "legad" e "offline" em README.md, CLAUDE.md, CONTRIBUTING.md e docs/, e conferir que só sobrou o que é intencional.

## Git
- Branch: `chore/release-3.13.1`.
- Commits separados: `chore: release 3.13.1`, `docs: drop legacy file compatibility promise`, `docs: remove offline promise from README`, `docs: approve LLBY rebrand in the plan`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Versão publicada, arquivos alterados, trechos removidos da documentação, itens do plano marcados.
```
