# Prompt 4d: protocolo e resultados do piloto do Chrome DevTools MCP

Piloto das Decisões 100(g) e 102(i). Este arquivo guarda o plano aprovado, os resultados e a decisão do dono.

**Situação:** concluído. A ferramenta **não foi adotada** (Decisão 116): o dono confirmou o resultado da regra em 30/12/2026.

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

## Resultados

Medidos em 30/12/2026. **O lado com a ferramenta não a usou nenhuma vez.** Nas 8 sessões ela estava conectada, com 51 funções, e houve zero chamadas. Uma sessão carregou 6 funções e não chamou nenhuma. O piloto mediu, portanto, o efeito de deixar a ferramenta disponível, e não o de usá-la: nenhuma diferença entre os lados pode ser atribuída a ela.

| Medida                                              | Sem         | Com         | Limite             | Resultado               |
| --------------------------------------------------- | ----------- | ----------- | ------------------ | ----------------------- |
| Defeitos plantados achados, com a causa certa       | 12 de 12    | 12 de 12    | 3 a mais           | **Não cumprido**        |
| Gasto, com a revisão (US$ equivalentes)             | 16,98       | 16,06       | até 25% maior      | Cumprido (5% menor)     |
| Tempo ativo da sessão, com a revisão                | 69 min      | 73 min      | até 25% maior      | Cumprido (6% maior)     |
| Tentativas: edições pelas ferramentas de edição     | 29          | 27          | não maior          | Cumprido                |
| Tentativas, somando as edições feitas pelo terminal | cerca de 35 | cerca de 32 | não maior          | Cumprido                |
| Alarmes falsos confirmados                          | 0           | 0           | não maior          | Cumprido, com ressalva  |
| Defeitos introduzidos                               | 1           | 0           | não maior          | Cumprido                |
| Tarefas incompletas                                 | 0           | 1           | conta como derrota | **Derrota na tarefa 8** |

| Tarefa | Achados (sem / com)  | Gasto da execução (sem / com) | Tempo ativo da execução (sem / com) |
| ------ | -------------------- | ----------------------------- | ----------------------------------- |
| 1      | 2 / 2                | 1,88 / 2,17                   | 242 s / 382 s                       |
| 2      | 2 / 2                | 1,82 / 1,89                   | 617 s / 241 s                       |
| 3      | 2 / 2                | 0,97 / 0,95                   | 570 s / 784 s                       |
| 4      | 2 / 2                | 0,89 / 1,00                   | 176 s / 252 s                       |
| 5      | 1 / 1                | 2,96 / 2,51                   | 1.037 s / 628 s                     |
| 6      | 2 / 2                | 1,68 / 1,02                   | 249 s / 209 s                       |
| 7      | 1 / 1                | 1,88 / 1,00                   | 609 s / 296 s                       |
| 8      | sem defeito plantado | 1,81 / 2,19                   | 354 s / 1.201 s                     |

- **Tarefa incompleta:** a 8 com a ferramenta entregou o relatório aos 1.100 s, mas o processo não encerrou e foi cortado no limite de 20 minutos. A causa não foi investigada.
- **Ressalva dos alarmes falsos:** o revisor não conseguiu confirmar nem negar um defeito do lado com a ferramenta (tarefa 3: no WebKit, a página rola sozinha durante a leitura). Se for falso, o lado com a ferramenta também descumpre esse limite.
- **Defeito introduzido:** na tarefa 5 do lado sem a ferramenta, o Tab pode pular os rádios de "Adicionar ao caderno" quando nenhum está marcado. Apontado pela leitura do código, sem reprodução no navegador.
- **Correções:** o verificador não achou nenhum dos 12 defeitos nas cópias entregues pelos dois lados. Os testes de unidade passaram nas 16 cópias. Algumas falhas da primeira rodada, por disputa de processador e por um atalho de pasta que faltava, não se repetiram.
- **Revisão:** 16 sessões do Opus, só com leitura do código, sem saber o lado. Quem conduziu conferiu os relatórios e as contagens.

**Rede:** durante a medição, o servidor da ferramenta não abriu nenhuma conexão e o navegador dela não foi aberto. No teste de isolamento, antes da medição, o próprio Chrome tentou falar com `clients2.google.com`, `www.gstatic.com`, `www.google.com` e `accounts.google.com`, mesmo com as opções de coleta desligadas. O proxy barrou tudo: não houve envio.

### O que o piloto ensinou sobre medir

- **Dizer como a ferramenta entra no trabalho.** Os pedidos eram iguais e não citavam a ferramenta, e o plano não previa o caso de ela ficar sem uso. Um próximo piloto deve fixar antes se mede "disponível" ou "usada", e conferir o uso logo na primeira execução.
- **Calibrar a dificuldade.** O lado sem a ferramenta achou tudo, então não havia espaço para ganho. Convém medir esse lado primeiro, com defeitos que ele não ache sempre.
- **Contar edições pela mudança entregue.** Parte das edições foi feita pelo terminal e escapou da contagem automática.

### Defeitos reais achados no app, fora da conta

Vieram dos relatórios e foram confirmados pelo revisor na leitura do código. Nenhum foi corrigido neste PR; cada correção pede PR `fix/` próprio, depois de reproduzida na `main`. As que faltavam foram feitas no [Prompt 4e (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/b85cceb776efe8c35571fb6d1d21c9e805ea9869/prompts/abertos/04e-correcoes-do-piloto.md) (Decisão 117).

- O anel de foco some nos botões principais e no botão de tema, e é fraco nos outros controles. **Corrigido na 3.57.3**, também na aba selecionada de Texto e no seletor de idioma.
- Com o diálogo de voz aberto durante o estudo, Esc encerra a sessão e as setas trocam a palavra por trás dele. **Corrigido na 3.57.2**, também no leitor de Texto.
- Cancelar o seletor de arquivos fecha o diálogo de acrescentar a um Caderno. **Corrigido na 3.57.2.**
- O foco se perde ao mudar opções do MP3, ao voltar para o card redesenhado e ao responder a "Refazer o Caderno". **Corrigido na 3.57.4.**
- Ao passar de Ouvir para Editar, a tradução, o teste de voz e a frase da lacuna continuam falando; ao sair com a lacuna tocando, aparece um aviso falso de falha de áudio. **Corrigido na 3.57.5**, também quando outra fala interrompe a lacuna.
- A tradução da interface regrava espaços em branco e percorre a tela várias vezes, o que atrasa Cadernos grandes. **Corrigido na 3.57.8**, com as medidas abaixo.
- Em telas de até 400 px, o total do dia e os atrasados se sobrepõem no calendário; em 320 px e em francês, "Aujourd'hui" sai da tela. **Corrigido na 3.57.7.**
- Em telas de até 760 px, a barra de baixo pode cobrir o botão em foco. **Corrigido na 3.57.3**; numa área de texto alta, a base do campo ainda pode ficar sob a barra.
- Até 380 px, o código do idioma aparece cortado. **Corrigido na 3.57.7**; no WebKit, o corte acontecia também em telas maiores.

Medidas da tradução, na parte 5 do Prompt 4e: abertura de um Caderno fictício com 150 conteúdos de 20 palavras, no Chromium, com a mediana de 3 rodadas antes e 4 depois. O tempo varia entre rodadas; as contagens são a prova mais firme.

| Ao abrir o Caderno        | Português, antes | Português, depois | Inglês, antes | Inglês, depois |
| ------------------------- | ---------------- | ----------------- | ------------- | -------------- |
| Regravações de texto      | 157              | 0                 | 220           | 63             |
| Regravações só de espaços | 157              | 0                 | 157           | 0              |
| Percursos de tradução     | 167              | 10                | 232           | 75             |
| Passos pelos nós de texto | 75.838           | 7.812             | 75.968        | 7.942          |
| Tempo de abertura         | 258 ms           | 186 ms            | 414 ms        | 217 ms         |

Achados na parte 3 do Prompt 4e, na tela Texto, e só relatados:

- "Fechar", na lacuna, não para a frase que está tocando, e "Parar" não para a tradução.
- Com a lacuna da frase atual aberta, a frase escondida ainda recebe o foco do teclado (`aria-hidden-focus`, no axe).
