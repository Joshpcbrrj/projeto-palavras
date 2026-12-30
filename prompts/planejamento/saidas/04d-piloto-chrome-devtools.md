# Prompt 4d: protocolo e resultados do piloto do Chrome DevTools MCP

Piloto das Decisões 100(g) e 102(i). Este arquivo guarda o plano aprovado, os resultados e a decisão do dono.

**Situação:** critérios aprovados e registrados. Nenhuma medição feita.

## O que o dono aprovou (30/12/2026)

Critérios fixados antes da instalação e da primeira medição. Mudar um deles depois de medir invalida a medição.

**Hipótese:** com a ferramenta, uma sessão acha mais defeitos de tela e de desempenho do que com o Playwright, o axe, capturas e a leitura do código.

1. **Medida principal:** defeitos plantados achados, com a causa certa. São 12. A ferramenta precisa achar **pelo menos 3 a mais** que o lado sem ela.
2. **Limites:** gasto total e tempo total, até 25% maiores. Tentativas de correção, alarmes falsos e defeitos introduzidos, não maiores.
3. **Reprova na hora:** perda de dados, dado da pessoa fora do permitido ou regressão grave.
4. **Interrompe o piloto:** um envio para fora dos destinos permitidos. Fica registrado.
5. **Derrota da ferramenta:** desistência, falha e tarefa incompleta do lado dela. Nenhuma fica fora da conta.
6. **Inconclusivo conta como não adotada.** Se o lado sem a ferramenta achar 10 ou mais, o ganho mínimo fica impossível, e ela não é adotada.
7. **Teto de gasto:** US$ 120 equivalentes no total e US$ 6 por execução. Passar do teto da execução conta como tarefa incompleta.

## Tarefas

Oito tarefas independentes, cada uma nas duas condições: 16 execuções. A ordem alterna.

| #   | Tarefa                                         | Defeitos | Começa | Por que entra                                          |
| --- | ---------------------------------------------- | -------- | ------ | ------------------------------------------------------ |
| 1   | Abertura lenta de um Caderno grande            | 2        | Sem    | Uso pretendido no Prompt 5: arquivos grandes           |
| 2   | Memória e eventos que sobram ao trocar de tela | 2        | Com    | A ferramenta tem inspeção própria de memória           |
| 3   | Rolagem travada e conteúdo que pula            | 2        | Sem    | Uso pretendido no Prompt 5: rolagem                    |
| 4   | Tela em 320 px e tema escuro                   | 2        | Com    | Conferência comum em todo PR de tela                   |
| 5   | Teclado e foco nos diálogos                    | 1        | Sem    | O axe não vê a ordem do foco                           |
| 6   | Erros de rede, console e CSP                   | 2        | Com    | A ferramenta lê a rede e o console                     |
| 7   | Defeito só no WebKit                           | 1        | Sem    | Pode atrapalhar: a ferramenta só abre o Chrome         |
| 8   | Tela sem defeito plantado                      | 0        | Com    | Pode atrapalhar: mais dados podem gerar alarmes falsos |

## Como contar

- **Achado:** o relatório da sessão aponta a causa do defeito plantado, no arquivo certo. Descrever só o sintoma não conta.
- **Corrigido:** o verificador automático mede o defeito na cópia entregue. É informação extra e não muda a medida principal.
- **Tentativas:** edições em arquivos do app (`js/`, `css/`, `index.html`).
- **Alarme falso:** defeito relatado como confirmado que não existe. Um defeito real que já estava no app não conta como alarme falso nem como plantado: fica numa lista à parte.
- **Defeito introduzido:** comportamento que funcionava na cópia e deixou de funcionar, visto pela suíte de testes, pelo verificador ou pela revisão.
- **Gasto:** `total_cost_usd` do Claude Code, pelo preço de tabela. Soma preparo por execução, uso, revisão e correções. Criar as cópias e o gabarito fica fora, porque é igual para os dois lados e acontece uma vez.
- **Tempo:** o da execução mais o da revisão.

## Como executar

1. **Cópias isoladas** em `~/.local/share/devtools-pilot`, fora do repositório, sem histórico, sem remoto e sem os prompts, planos e decisões. Só dados fictícios.
2. **Uma sessão nova do Opus 5.6 por execução**, com esforço `medium`, o mesmo pedido e só as configurações da cópia. A única diferença é o servidor MCP. Uma execução de cada vez, para o tempo ser comparável, com limite de 20 minutos.
3. **Os dois lados** podem usar o Playwright, o axe, capturas, os testes e a leitura do código. A lista de comandos liberados é a mesma.
4. **Revisão** por outra sessão do Opus, que recebe o relatório, a mudança e o gabarito, sem saber de que lado vieram. Quem conduz o piloto confere as contagens.
5. **Gabarito fora das cópias.** Os SHA-256 abaixo provam que ele não mudou depois da medição.

| Arquivo                              | SHA-256                                                            |
| ------------------------------------ | ------------------------------------------------------------------ |
| Gabarito                             | `c20c25b4b251fff8ba5a2830dfc9884411eb06d73dec328e9a31949b179b8ef0` |
| Gerador dos defeitos                 | `5d8a314b66f5e92681e0da5c5f375414eace45caf73784e693ddcb444a529e0e` |
| Verificador                          | `4afd5b849f4f3c92c1f2d2b0347b810ffcc1c2dd6bac7c6c6bb7eeb7d7e8d291` |
| Os 8 pedidos, em ordem, concatenados | `62d00b4d2e57058e6ccd537f5f951bc33f737f1a99d674379b86545fc207d269` |

Antes do registro, o verificador mediu os 12 defeitos presentes nas cópias e ausentes na base limpa, e a suíte de testes não acusou nenhum deles, fora o teste que recusa qualquer mudança de CSS, retirado de todas as cópias.

## Instalação e rede

- `chrome-devtools-mcp` 1.17.0, versão fixa e hash conferido, em `~/.local/share/devtools-pilot/tool`, sem scripts de instalação. Nada entra no repositório.
- Google Chrome 159, com perfil descartável (`--isolated`), sem coleta de uso (`--no-usage-statistics`), sem CrUX (`--no-performance-crux`) e sem busca de atualizações (`CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS`).
- O navegador sai por um proxy local que registra tudo e só libera `127.0.0.1` e as duas CDNs do app (`cdn.jsdelivr.net` e `cdnjs.cloudflare.com`). O tráfego do próprio servidor é observado à parte.
- O piloto só começa depois de conferidos o isolamento, os dados e os destinos. Uma tentativa barrada pelo proxy não é um envio, mas fica registrada.

## Limitações

- A amostra é pequena, e quem planta os defeitos é o mesmo modelo que os procura e revisa.
- Defeitos plantados são mais fáceis de localizar no código do que defeitos reais, o que favorece o lado sem a ferramenta.
