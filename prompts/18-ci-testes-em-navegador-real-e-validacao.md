# PROMPT 18 — CI: testes em navegador real e validação dos arquivos

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Incluir um teste de ponta a ponta sem rede com o app instalado (Decisão 54): abrir, estudar, revisar e gerar PDF, EPUB e JSON offline, e mostrar os limites (vozes online, Kokoro, tradução). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: testes de ponta a ponta e EPUBCheck na CI, sem mudar o app. Defeito encontrado vira PR fix/... próprio.

Contexto: Projeto "Aprendendo Palavras". Fase Q do PLANO-DE-MELHORIAS.md (Q5). Decisão 30. Os Prompts 0 a 17 já estão concluídos. Os testes rodam no jsdom, que não confere o service worker, a CSP de verdade, o pdf.js desenhando páginas, o layout no celular, o foco e o teclado. O EPUBCheck, pedido em todo prompt do Caderno, é rodado à mão. Os próximos prompts mudam as telas (revisão, Gerenciar, escolha do trecho), atualizam o pdf.js e definem o piso de navegadores (Prompt 23): eles precisam de testes num navegador real.

Tarefa: Criar testes de ponta a ponta em navegador real e validar na CI os EPUBs gerados pelo app.

## 1. Levantamento antes de editar
- Ler package.json, vitest.config.js, .github/workflows/ci.yml, o servidor local (Vite), demo/ (o roteiro do Reshoot já percorre os fluxos principais) e os testes de CSP e do service worker.
- Comparar as opções (Playwright e outras), com tamanho, tempo na CI e suporte a Chromium, Firefox e WebKit. O Playwright é dependência nova (devDependency): apresentar a justificativa medida (seção 7 do plano) e aguardar aprovação.

## 2. Testes de ponta a ponta
- Pasta própria (por exemplo, e2e/), fora da cobertura do Vitest, com o próprio script (`npm run test:e2e`).
- Rodar em Chromium, Firefox e WebKit (o WebKit é o mais perto do Safari que dá para testar de graça), em largura de computador e de celular (390 px).
- Fluxos curtos, com dados fictícios: abrir o app sem erros no console e sem violação de CSP; estudar um texto e uma lista de palavras; exportar PDF e EPUB e reabrir os arquivos na tela Revisar; salvar e abrir o progresso em JSON; criar um Caderno, editar uma lição e baixar a versão nova; trocar o idioma da interface; tema escuro.
- O áudio fica fora (a voz depende do sistema): conferir só que os botões aparecem e que a falta de voz gera a mensagem esperada.
- Service worker: instala, guarda os arquivos de ARQUIVOS_APP e troca de versão ao publicar uma versão nova (servidor local com duas versões).
- Acessibilidade: verificação automática com o axe em cada tela visitada, sem violações sérias ou críticas. O que não puder ser corrigido neste prompt vira lista no plano (G2), sem desligar a regra em silêncio.
- Downloads conferidos pelo nome e pelo conteúdo (o PDF e o EPUB baixados reabrem com o mesmo pacote).

## 3. Validação dos arquivos
- Script (scripts/) que gera, com dados fictícios, os EPUBs de exemplo: material avulso nos três modos, Caderno leve e completo, interface em japonês e russo, Caderno com muitas lições.
- Job da CI com Java que baixa o EPUBCheck numa versão fixa, confere o hash e valida esses EPUBs: erro reprova o PR.
- PDF: propor uma verificação estrutural simples (por exemplo, abrir com o pdf.js e conferir o pacote embutido; qpdf --check, se valer o custo).

## 4. CI
- Jobs separados para os testes de ponta a ponta e para o EPUBCheck, com cache dos navegadores e `timeout-minutes`. Relatório do Playwright (traces e capturas) como artefato quando falhar.
- Medir o tempo total da CI antes e depois.
- Propor ao dono do projeto quais jobs novos passam a ser exigidos no ruleset "Proteger a main".

## 5. Documentação e regras
- CONTRIBUTING.md e CLAUDE.md: como rodar os testes de ponta a ponta e o EPUBCheck local, e a regra: fluxo novo de tela ganha um teste de ponta a ponta no mesmo PR.
- docs/ARQUITETURA.md: a pasta dos testes de ponta a ponta. Registrar Q5 no PLANO-DE-MELHORIAS.md. Os testes automáticos não substituem a validação em aparelhos reais (Prompt 45).

## Validação
`npm run check`, `npm run test:e2e` nos três navegadores e a CI passando com os jobs novos.

## Git
- Branch: `test/e2e-navegador-real`.
- Commit: `test: add end-to-end browser tests and EPUBCheck to CI`.
- Abrir PR contra a main, com a versão nova (correção: sobe o último número). Não fazer push sem autorização.

## Relatório final
Ferramenta escolhida e justificativa, fluxos cobertos por navegador, resultado do axe, EPUBs validados, tempo da CI antes e depois, jobs para o ruleset e limitações.
```
