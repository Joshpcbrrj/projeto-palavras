# PROMPT OT-01 — Diagnóstico do ambiente e versão do Node

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [plano da rodada](../planejamento/otimizacao-ambiente-desenvolvimento.md). Confira o merge de OT-00 na `main` antes de começar.

## Trabalho

Implemente `npm run doctor` com verificações rápidas e de leitura. Inspecione plataforma, caminho do clone, CPU, memória, disco, Node, npm, NVM, dependências, Git, branch, alterações, referência local de main, hooks executáveis, gh, Java, EPUBCheck, navegadores, `PLAYWRIGHT_BROWSERS_PATH` e igualdade entre `CLAUDE.md` e `AGENTS.md`. Detecte ferramentas do Windows em uso no WSL.

Separe falhas, avisos e itens não aplicáveis. Mostre correções em português e defina códigos de saída. O modo padrão não deve acessar a rede, exigir login, instalar ferramentas ou alterar o ambiente. Reserve consultas remotas e verificações pesadas para um modo explícito. Avalie saída JSON sem segredos. Teste cenários de falha, ausência de ferramentas e execução fora do WSL.

Avalie `.nvmrc` com Node 24 como padrão local. Mantenha as validações em 22 e 24 e confira npm, lockfile e CI. Preserve as instalações em `~/.local/share/ms-playwright` e `~/.local/share/epubcheck`. Demonstre o diagnóstico no ambiente real e documente o uso.

## Critério da revisão de qualidade (Decisão 94)

Demonstração local e testes das saídas, dos códigos de retorno e da ausência de efeitos colaterais. Registrar a decisão sobre `.nvmrc` e a compatibilidade nas duas versões.

## Encerramento

Registre evidências e pendências no PR. Confira o merge, os checks e o Pages antes de entregar o comando vigente de OT-02. Não avance sozinho.
