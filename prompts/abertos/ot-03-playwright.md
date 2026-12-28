# PROMPT OT-03 — Medição e otimização do Playwright

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [plano da rodada](../planejamento/otimizacao-ambiente-desenvolvimento.md). Confira o merge de OT-02 na `main` antes de começar.

## Trabalho

Analise o desempenho por navegador, largura, arquivo e cenário. Na medição anterior, `notebook.spec.js`, `home.spec.js` e `content.spec.js` somaram cerca de 54% da duração acumulada. Confirme com dados atuais e diferencie a soma das durações do tempo de relógio.

Compare o padrão local com 3, 4 e 5 workers quando viável. Use primeiro uma amostra representativa e depois a suíte completa para comparar os finalistas. Meça tempo, variação, CPU, memória, falhas e casos ignorados em execuções sequenciais. Examine servidor, fixtures, inicializações, esperas, dados repetidos, PDF, EPUB e axe. Identifique a causa antes de alterar testes.

Preserve Chromium, Firefox e WebKit, computador e celular, acessibilidade, privacidade, isolamento, tentativas e prazos. Investigue corridas conforme `CONTRIBUTING.md`. Se a correção exigir mudança no app, pare e apresente a decisão ao dono. Rode WebKit com `--repeat-each=5` em cada arquivo e2e alterado, um por vez. Entregue resultados comparáveis e mantenha o padrão se o ganho não for estável.

## Critério da revisão de qualidade (Decisão 94)

Comparação dos finalistas nas seis combinações de navegador e largura, com contagens, falhas e justificativa da configuração mantida.

## Encerramento

Registre evidências e pendências no PR. Confira o merge, os checks e o Pages antes de entregar o comando vigente de OT-04. Não avance sozinho.
