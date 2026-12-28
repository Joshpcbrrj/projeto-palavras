# PROMPT OT-06 — Credenciais do GitHub e revisão da CI

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [plano da rodada](../planejamento/otimizacao-ambiente-desenvolvimento.md). Confira o merge de OT-05 na `main` antes de começar.

## Trabalho

Trate as duas frentes separadamente. Primeiro, confira sem revelar segredos se o gh ainda usa armazenamento em texto simples. Avalie um gerenciador de credenciais compatível com WSL2, Git HTTPS, gh, VS Code, Claude e Codex. Explique persistência após reinício, limitações e reversão. Peça aprovação específica antes de mudar autenticação. Nunca imprima, copie ou registre tokens. Preserve o acesso atual até validar a alternativa. Se depender do dono, registre a pendência e continue a revisão da CI.

Examine tempos reais de jobs, matrizes, paralelismo, dependências, cancelamento de execuções antigas, instalações repetidas, versões do Node e ações. Investigue o aviso de Node 20 do Pages no PR #167 e confirme quem controla a ação antes de propor mudanças. Não edite workflows gerenciados pelo GitHub.

Preserve os checks obrigatórios, permissões mínimas, CodeQL, Codecov, acessibilidade, cobertura e publicação. Diferencie caches efêmeros da CI das instalações permanentes no WSL. Consulte o dono antes de introduzir caches. Teste as alterações de workflow e compare evidências. Separe PRs se os escopos forem independentes.

## Critério da revisão de qualidade (Decisão 94)

Registrar separadamente a situação da autenticação, inclusive pendências, e os resultados da revisão de jobs e permissões.

## Encerramento

Registre evidências e pendências no PR. Confira o merge, os checks e o Pages antes de entregar o comando vigente de OT-07. Não avance sozinho.
