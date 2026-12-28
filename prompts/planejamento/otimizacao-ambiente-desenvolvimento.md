# Otimização do ambiente de desenvolvimento

A Decisão 104 intercala esta rodada entre o 3a (feito) e o 3b na [fila](../README.md#ordem). O objetivo é diagnosticar o ambiente, medir o custo das verificações e orientar a retomada entre sessões. A sequência funcional, as partes e os ciclos 05 continuam iguais.

## Ordem e critérios de conclusão

| Etapa                                                  | Depende de                                                              | Evidência para concluir                                                                                                                                                      |
| ------------------------------------------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [OT-00](saidas/ot-00-auditoria.md)                     | [PR #167](https://github.com/Joshpcbrrj/projeto-palavras/pull/167) e 3a | Auditoria, posição aprovada, sete prompts ligados à fila e validação documental.                                                                                             |
| [OT-01](../abertos/ot-01-diagnostico-ambiente-node.md) | OT-00                                                                   | Demonstração local e testes das saídas, dos códigos de retorno e da ausência de efeitos colaterais. Registrar a decisão sobre `.nvmrc` e a compatibilidade nas duas versões. |
| [OT-02](../abertos/ot-02-vitest.md)                    | OT-01                                                                   | Tabela por Node e configuração, diagnóstico do caso acima de 20 MB e decisão reproduzível sobre os workers.                                                                  |
| [OT-03](../abertos/ot-03-playwright.md)                | OT-02                                                                   | Comparação dos finalistas nas seis combinações de navegador e largura, com contagens, falhas e justificativa da configuração mantida.                                        |
| [OT-04](../abertos/ot-04-verificacoes-locais.md)       | OT-02 e OT-03                                                           | Guia de uso e testes dos caminhos de sucesso e falha, incluindo base Git ausente e propagação de erros.                                                                      |
| [OT-05](../abertos/ot-05-continuidade-claude-codex.md) | OT-04                                                                   | Retomada demonstrada nos cinco estados de Git e GitHub, indicando a revisão associada a cada evidência.                                                                      |
| [OT-06](../abertos/ot-06-credenciais-github-ci.md)     | OT-05                                                                   | Registrar separadamente a situação da autenticação, inclusive pendências, e os resultados da revisão de jobs e permissões.                                                   |
| [OT-07](../abertos/ot-07-validacao-encerramento.md)    | OT-01 a OT-06                                                           | Conferência das seis etapas, tabela comparativa, guia diário e registro das limitações. Atualizar a ordem nas instruções sincronizadas ao encerrar.                          |

## Execução

- Aplique o [contrato](../CONTRATO.md) antes de cada etapa e parte. Confira a base e as pendências, apresente um quadro de decisões e aguarde aprovação do plano antes de editar. Uma decisão do dono por vez.
- Trabalhe no WSL2 em `~/projetos/projeto-SkillHNotes`, em branch própria da `main` atualizada. Siga o [CONTRIBUTING](../../CONTRIBUTING.md), inclusive para instalações persistentes, sincronização, versão e CHANGELOG.
- Preserve os [controles da Decisão 96](otimizacao-desenvolvimento-ia.md), a matriz Node 22 e 24, o isolamento, a cobertura global e por área, patch de 100%, testes, axe, WebKit, EPUBCheck e CI. Não aumente prazos ou tentativas. Mantenha o padrão se o ganho não for reproduzível.
- Registre revisão, comandos, versões, recursos, carga, tempos, contagens, falhas e limitações nas medições. Compare execuções equivalentes. Proteja segredos e dados pessoais. O 3b continua responsável pelas verificações de HTML e privacidade.
- Confira a sequência OT manualmente na fila, neste índice e na [rastreabilidade](saidas/estabilizacao-13c-rastreabilidade.md). O verificador de ordem interpreta apenas IDs funcionais. Ao concluir cada prompt, aplique a Decisão 103 aos três registros e demais links. Mantenha o relatório OT-00 como saída do planejamento.
- Respeite as autorizações da sessão para commit, push e PR. O dono aprova e mescla. Só após conferir o merge, os checks e o Pages entregue o comando do próximo arquivo vigente. Não inicie outra etapa automaticamente.
