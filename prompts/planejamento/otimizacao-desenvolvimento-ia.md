# Desenvolvimento com Claude e Codex no SkillHNotes

Plano aprovado em 19/12/2026 pela [Decisão 96](../../DECISOES.md). A formalização registra trabalho futuro. Até a migração, continuam valendo os [contratos atuais](../CONTRATO.md) e as [regras da rodada](../estabilizacao/README.md). Cada parte exige quadro único, plano aprovado, evidência e conferência do merge antes da próxima. Os sufixos abaixo identificam partes da Estabilização, sem novos IDs na fila principal ou ciclos 05 intermediários.

## Estabilização 12 — Fontes e linha de base

- **12a.** Antes de reduzir instruções, fixar o commit de referência, executar o protocolo comparativo abaixo e inventariar obrigações. Registrar fonte e trecho, alcance, condição de leitura, destino, evidência de preservação e pendências por regra. Incluir as instruções dos dois agentes, os contratos, decisões e prompts. Risco de omissão exige conferir a matriz nos dois sentidos. Saídas: [linha de base](saidas/estabilizacao-12a-linha-de-base.md) e [inventário](saidas/estabilizacao-12a-inventario.md).
- **12b.** Produzir o índice e as páginas da [Estabilização 12](https://github.com/Joshpcbrrj/projeto-palavras/blob/dee30c12bfe51c2c6d3e2a7add0683be59c46e27/prompts/estabilizacao/feitos/12-funcionalidades.md), confrontando cada operação com tela, teste e formato. Preparar a migração dos Prompts 34–35.
- **12c.** Definir uma fonte normativa por assunto e os caminhos de leitura abaixo. Simular a localização das regras a partir de cada agente. Resolver lacunas, duplicações contraditórias e links quebrados antes da redução.
- **12d.** Inventariar os concluídos, transferir requisitos e propor o índice histórico. Manter todos os arquivos nesta etapa.

### Destino das leituras

| Entrada ou condição        | Fonte e obrigação                                                                                                                                                                                                    |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toda tarefa                | Instruções sincronizadas com identidade, princípios, proibições, aprovações, comandos essenciais e roteiro de leitura obrigatório                                                                                    |
| Execução de prompt         | [`prompts/CONTRATO.md`](../CONTRATO.md) (desde a 13a) para o procedimento comum, README da fila para ordem e dependências, contrato específico da rodada e arquivo solicitado                                        |
| Planejamento e conflitos   | DECISOES, planos pertinentes, matriz e ciclo correspondente. Preservar a regra mais restritiva e as paradas para divergências previstas no contrato                                                                  |
| Comportamento ou estrutura | Índice FUNCIONALIDADES, páginas individuais, ARQUITETURA e decisões aplicáveis. Cartographer antes e depois de mudanças estruturais, mapas temporários fora do projeto, sem publicação nem delegação sem autorização |
| Arquivos, revisão ou áudio | FORMATO-* envolvidos, regras de domínio, recuperação, privacidade e consentimento                                                                                                                                    |
| Interface                  | Demo aprovada, acessibilidade, foco, teclado, oito idiomas e testes da tela                                                                                                                                          |
| Contribuição e publicação  | CONTRIBUTING, orientações especializadas em `docs/desenvolvimento/`, modelo de PR e procedimento de pós-merge                                                                                                        |

Combinar todas as condições aplicáveis. Manter os gatilhos no núcleo obrigatório. A navegação por Markdown deve bastar mesmo sem ferramentas auxiliares.

### Histórico recuperável

Partir dos 43 arquivos principais e oito da rodada observados na formalização. Recontar na 12d e discriminar os demais conjuntos. Para cada arquivo registrar fila, ID original, título, caminho, SHA imutável com o arquivo, PR e versão verificáveis, referências restantes, requisitos transferidos, destinos, classificação, justificativa e aprovação.

Preservar decisões históricas relevantes, referências necessárias e casos incertos. Só propor retirada de redundâncias ou registros integralmente substituídos após conferir os destinos e recuperar cada original com `git show <sha>:<caminho>`. Conservar os links históricos fixados por commit e distinguir IDs reutilizados por fila e época.

## Estabilização 13 — Contrato, prompts e ferramentas

- **13a.** Consolidar o contrato comum e reconciliar divergências. Classificar cada caso como regra ativa incorreta, registro histórico, instrução superada ou conflito a decidir. Corrigir textos ativos e contextualizar o histórico sem substituição global. Conferir versão e publicação (62), processamento local e vozes (89), uso sem rede (54), Conteúdo, Texto, Nota e nomes serializados (80–81), rebrand, versões e migração dos formatos (51), paridade PDF/EPUB e referências antigas. Manter commits curtos no padrão `type: description`, títulos e descrições de PR em inglês, modelo e evidências locais.
- **13b.** Reduzir a fonte CLAUDE.md após conferir o inventário. Incorporar antes eventuais edições próprias de AGENTS.md. Usar `npm run instructions:sync`, incluir ambos no mesmo commit e testar igualdade, sincronização manual, proteção de edições e pre-commit. Nenhuma obrigação pode perder seu gatilho.
- **13c.** Publicar o modelo e associar os 74 IDs à [matriz original](contexto/auditoria-tecnica-2026-12-18.md) e ao [ciclo 05](05-ciclo-validar-e-replanejar.md). Conferir identidade, ordem, partes, dependências e marcos. Reescrever progressivamente nos ciclos previstos.
- **13d.** Integrar as verificações da [Estabilização 13](https://github.com/Joshpcbrrj/projeto-palavras/blob/a81107186308226aa0e520815dce1e9ac0a28ea3/prompts/estabilizacao/feitos/13-consistencia.md) ao check. Testar links, âncoras, órfãos, referências a código e testes, instruções, versões, contratos, cobertura da matriz, IDs por fila, dependências ausentes, ciclos indevidos e exceções de release. Para cada regra objetiva exigir caso válido e inválido, diagnóstico acionável e execução local sem rede. Sinalizar impacto semântico para revisão humana no PR e exigir justificativa quando descartado.
- **13e.** Testar a automação de versão e avaliar a consulta local conforme abaixo.
- **13f.** Validar o índice histórico e apresentar a lista definitiva individualizada. Excluir somente itens expressamente aprovados pelo dono em decisão posterior, conferindo recuperação e links antes e depois. Sem autorização, manter os arquivos e registrar a pendência.

### Modelo comum e revisão individual

Incluir ID, título, Feito, objetivo, estado, pré-condições, decisões, dependências, leitura específica, escopo, exclusões, partes aprovadas, requisitos, contratos, fluxos, alternativas, cancelamento, privacidade, acessibilidade, aceite, testes, documentação, rastreabilidade, pendências, retomada e encerramento. Ajustar seções à tarefa sem repetir o contrato. Manter as faixas flexíveis da Decisão 94 e as divisões já aprovadas.

Para cada ID registrar arquivo, recomendação original, decisões posteriores, marco responsável, requisito incorporado, teste de aceite, estado e evidência ou justificativa de superação. Distinguir revisão de implementação. Conferir o 3 antes de retomar 2b, inclusive a instrução antiga de commit e os casos da Nota vazia, no limite e recuperada sem marcador. Preservar todos os marcos do ciclo 05, inclusive a comparação por linhas após o 10 principal e seu ciclo, antes do 11.

### Ferramentas e limites

Prever comandos explícitos de conferência, simulação e aplicação. Mostrar diferenças antes de aplicar, preservar edições locais e testar correção, funcionalidade, incompatibilidade, documentação isolada e inconsistências. Classificar pelos arquivos publicados conforme a Decisão 62. Conferir package.json, as duas versões do projeto em package-lock.json, APP.versao, VERSION do service worker e CHANGELOG. Documentação isolada entra em “Não lançado”. Nenhum commit, tag, push ou publicação automática.

Comparar consultas por prompt, funcionalidade, decisão e tarefa com a navegação direta. Avaliar protótipo local somente após organizar as fontes. Medir economia, precisão das referências e custo de manutenção. Adotar apenas com ganho demonstrado, sem rede, envio de dados ou duplicação normativa. Registrar a decisão mesmo se a navegação direta for mantida.

## Estabilização 14 — Comparação e encerramento

- **14a.** Executar a [regressão integral](https://github.com/Joshpcbrrj/projeto-palavras/blob/04ca2f30ee7e1242e2526de9e7e4632a9cd387af/prompts/estabilizacao/feitos/14-regressao.md) e conferir cada obrigação contra o inventário e seus testes.
- **14b.** Repetir o protocolo da 12a em Claude e Codex e registrar resultados por agente e cenário.
- **14c.** Reconciliar evidências, desvios, riscos, responsáveis e pendências com o relatório da rodada. Manter aberta qualquer exigência obrigatória sem prova. Após merge, conferir main, CI e Notion conforme o contrato antes de indicar o Prompt 3, parte 2b.

### Protocolo comparativo

Usar sessões novas, exemplos sintéticos e os mesmos cenários e commits de cada fase para ambos os agentes. Fixar previamente tarefas, repetições e respostas esperadas. Registrar modelo, versão, configuração e diferenças de ambiente. Simular ações de publicação e aprovação sem efeitos externos.

Cobrir retomada multipartes, correção localizada, documentação, PDF/EPUB, interface acessível, privacidade de voz, preparação de commit e PR, pós-merge, planejamento e conflito entre regra atual e histórica. Conferir fontes consultadas, decisões, paradas e omissões por cenário.

Medir por agente antes e depois. Contar bytes das instruções por arquivo, contexto inicial até o levantamento específico e contexto documental total até o fim da tarefa, incluindo releituras. Registrar palavras, bytes, arquivos, releituras, tempo e tokens reais quando disponíveis. Comparar medianas dos mesmos cenários na mesma unidade e informar a unidade. Não converter estimativas em tokens observados. Ambiente indisponível ou resultado inconclusivo fica pendente.

| Indicador                                                                             | Meta                   |
| ------------------------------------------------------------------------------------- | ---------------------- |
| Redução das instruções globais por arquivo                                            | ≥ 50%                  |
| Redução mediana do contexto inicial                                                   | ≥ 40%                  |
| Redução mediana do contexto documental total                                          | ≥ 25%                  |
| Obrigações preservadas, aprovações reconhecidas e IDs rastreáveis                     | 100% em cada indicador |
| Requisitos perdidos, violações de privacidade ou publicação e regressões de qualidade | Zero                   |

Investigar metas não atingidas sem enfraquecer controles. Preservar check, cobertura global e por área, patch de 100%, testes novos, Playwright com axe, repetições WebKit aplicáveis, EPUBCheck e CI. Manter privacidade, acessibilidade, autorização de push, aprovação e merge pelo dono, publicação pela main e exceção de release dos Prompts 32–33. No pós-merge aplicar a conferência específica sem repetir a suíte local.
