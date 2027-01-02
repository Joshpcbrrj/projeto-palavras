# Estabilização — contrato da comparação por linhas

A rodada de qualidade (etapas 00 a 14, Decisões 86 a 96) está concluída. As etapas, os achados e os relatórios estão na [versão de 02/01/2027](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/estabilizacao/README.md), e a matriz dos prompts, na [auditoria técnica](../planejamento/contexto/auditoria-tecnica-2026-12-18.md).

| Etapa aberta                                                        | Entra na fila                                                 |
| ------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Comparação por linhas e trechos](abertos/comparacao-por-linhas.md) | Depois do Prompt 10 e do ciclo dele, antes do 11 (Decisão 88) |

## Contrato da rodada

1. Executar somente o arquivo solicitado. A ordem é linear, sem ciclos 05 intermediários. Conferir o merge da dependência, a CI, a base e o check. Aplicar o [contrato principal](../CONTRATO.md) com as pastas desta rodada. Apresentar quadro único e plano antes de editar, aguardando aprovação. Só reabrir decisões com evidência nova. Detalhar dúvidas no marco indicado.
2. Delimitar o fluxo, alternativas, falhas, cancelamento e descarte. Preservar dados em memória e arquivos originais. Não persistir conteúdo. Usar exemplos sintéticos. Exigir demo aprovada antes de mudança visual, teclado, foco, leitor de tela, oito idiomas e paridade PDF/EPUB quando aplicáveis.
3. Para correções, reproduzir antes, controlar promessas lentas ou invertidas e conferir regressões sem aumentar tentativas ou prazos. Aplicar [regras de validação e versão](../../CLAUDE.md), incluindo check, cobertura do patch, Playwright e axe, WebKit repetido cinco vezes para telas alteradas e EPUBCheck para livros. Registrar evidência real e limites. Atualizar documentação e CHANGELOG.
4. Um PR por vez. Se houver partes, concluir todas antes de apagar o arquivo da etapa e trocar os links pelos do commit ([Decisão 103](../CONTRATO.md#prompt-executado-é-apagado-decisão-103)). Pedir autorização para push. Após aprovação e merge pelo dono, seguir a regra de [conferência após o merge](../CONTRATO.md#encerramento-e-conferência-após-o-merge). Conferir a `main` e o resumo dos checks pelo GitHub CLI, sem repetir a suíte local. Acompanhar apenas os pendentes e investigar falhas individualmente. Atualizar pelo conector as páginas correspondentes do Notion indicadas na transição e reler os trechos. Registrar versão, andamento, achado, prioridade e PR. Manter ideias separadas. Reconciliar resumos nos ciclos e antes do lançamento. Não enviar mapas ou artefatos.
5. Entregar o comando seguinte somente após essas conferências. Depois da comparação por linhas vem o Prompt 11, pela [fila](../README.md#ordem).
