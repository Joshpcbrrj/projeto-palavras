# PROMPT 17 — CI: segurança e cobertura de cada PR

- [ ] Feito

```txt
Escopo: CI de segurança e cobertura de cada PR, sem mudar o app. Fica para depois: navegador real e EPUBCheck (18).

Contexto: Projeto "Aprendendo Palavras". Fase Q do PLANO-DE-MELHORIAS.md (Q4). Decisão 30. Os Prompts 0 a 16 já estão concluídos: a base de qualidade subiu a cobertura e o limite da CI. Hoje a CI (.github/workflows/ci.yml) roda lint, formatação e testes com cobertura no Node 22 e no Node 24, e o Codecov só recebe a cobertura no push para a main. A main é protegida pelo ruleset "Proteger a main", que exige as duas verificações "Lint, formatação e testes". O repositório é público: as ferramentas abaixo são gratuitas.

Tarefa: Fazer cada PR mostrar a cobertura do código novo e passar por verificações de segurança, sem dependência nova no app.

## 1. Levantamento antes de editar
- Ler .github/workflows/ci.yml, .github/dependabot.yml, vitest.config.js, js/config.js (objeto CDN), index.html (como as bibliotecas da CDN são carregadas) e os testes que já conferem versões (jsPDF).
- Conferir no GitHub: análise de código (CodeQL) e alertas de segurança do Dependabot estão desligados hoje.
- Apresentar o plano e aguardar aprovação.

## 2. Cobertura em cada PR
- Enviar a cobertura ao Codecov também nos pull requests, não só no push para a main.
- Criar codecov.yml: meta para as linhas novas de cada PR (patch, proposta: 100%, com margem pequena se a medição mostrar que é irreal) e o total sem cair (project, com tolerância pequena). Comentário no PR com o resumo.
- Propor se a verificação do Codecov passa a ser exigida no ruleset (quem muda o ruleset é o dono do projeto).

## 3. Segurança
- CodeQL para JavaScript: workflow próprio (em PR, no push para a main e semanal) ou a configuração padrão do GitHub; propor a opção e registrar.
- Revisão de dependências nos PRs (dependency-review-action), falhando em vulnerabilidade alta ou crítica.
- Pedir ao dono do projeto para ligar os alertas e as correções de segurança do Dependabot (configuração do repositório).
- Bibliotecas da CDN (fora do alcance do Dependabot): estender o teste de versões a todas as entradas do objeto CDN que também estão nas devDependencies (a mesma versão nos dois lugares) e listar as que não têm par, com o motivo. O pdf.js fica diferente até o Prompt 23; registrar a exceção no teste, com prazo.
- Avaliar SRI (`integrity`) nas bibliotecas carregadas por `<script>` e pela CSP; aplicar se for simples e testável.

## 4. Higiene do workflow
- `concurrency` com `cancel-in-progress` nos PRs e `timeout-minutes` em cada job.
- Propor o actionlint (lint dos workflows) e aplicar se aprovado.
- Os nomes das verificações exigidas pelo ruleset não mudam; se algum precisar mudar, avisar o dono do projeto antes do merge.

## 5. Documentação
- CONTRIBUTING.md e CLAUDE.md: o que a CI confere em cada PR e a meta de cobertura do código novo.
- Registrar Q4 no PLANO-DE-MELHORIAS.md.

## Validação
`npm run check`. O PR mostra o comentário do Codecov com a cobertura das linhas novas, e o CodeQL e a revisão de dependências rodam e passam.

## Git
- Branch: `chore/ci-seguranca-cobertura`.
- Commit: `chore: add per-PR coverage, CodeQL and dependency review to CI`.
- Abrir PR contra a main, com a versão nova (correção: sobe o último número). Não fazer push sem autorização.

## Relatório final
Verificações novas, meta de cobertura do código novo, bibliotecas da CDN conferidas, o que o dono do projeto precisa ligar no GitHub e limitações.
```
