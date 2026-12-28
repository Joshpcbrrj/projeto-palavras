# OT-07 — Encerramento da rodada OT (28/12/2026)

Resultado do [prompt OT-07](https://github.com/Joshpcbrrj/projeto-palavras/blob/b0a63eb765cc92ae914fa4a68dfb13b5b632f483/prompts/abertos/ot-07-validacao-encerramento.md). Compara a [auditoria OT-00](ot-00-auditoria.md) com o que foi entregue. Medições locais sobre a `main` em `47f0afc538df678dd2bf41b4d23f7eaf4e4b9255`, mais os documentos deste PR.

**A rodada melhorou o diagnóstico, a retomada entre sessões e a CI. Ela não acelerou os testes locais de forma comprovada.** A validação final encontrou uma corrida no app, ainda sem correção.

## Etapas

| Etapa | PR                                                              | Entrega                                                                  | Mantido ou descartado                                                          |
| ----- | --------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| OT-00 | [#168](https://github.com/Joshpcbrrj/projeto-palavras/pull/168) | Auditoria, Decisão 104 e sete prompts na fila                            | —                                                                              |
| OT-01 | [#169](https://github.com/Joshpcbrrj/projeto-palavras/pull/169) | `npm run doctor` e `.nvmrc` com Node 24 (Decisão 105)                    | Node 22 continua na validação                                                  |
| OT-02 | [#170](https://github.com/Joshpcbrrj/projeto-palavras/pull/170) | [Medição do Vitest](ot-02-vitest.md), 24 execuções                       | Limite de 3 ou 4 workers descartado: mais lento                                |
| OT-03 | [#171](https://github.com/Joshpcbrrj/projeto-palavras/pull/171) | [Medição do Playwright](ot-03-playwright.md)                             | 5 workers descartados: ganho de 0,77% e mais falhas                            |
| OT-04 | [#172](https://github.com/Joshpcbrrj/projeto-palavras/pull/172) | `check:quick`, `check:pr` e `benchmark`                                  | `check:full` descartado: repetiria o `check`                                   |
| OT-05 | [#173](https://github.com/Joshpcbrrj/projeto-palavras/pull/173) | `npm run status:dev`                                                     | Registro do resultado do `check` local descartado pelo dono                    |
| CI    | [#174](https://github.com/Joshpcbrrj/projeto-palavras/pull/174) | Imagem do Playwright e WebKit em dois jobs                               | PR avulso, fora das sete etapas                                                |
| OT-06 | [#175](https://github.com/Joshpcbrrj/projeto-palavras/pull/175) | [Credencial em cofre cifrado e revisão da CI](ot-06-credenciais-e-ci.md) | Workflow próprio do Pages não proposto; cache do npm retirado do ponta a ponta |

## Ambiente conferido

`npm run doctor -- --full` terminou sem avisos nem falhas.

- **Instalações permanentes:** Chromium 1255, Firefox 1572 e WebKit 2388 em `~/.local/share/ms-playwright`; EPUBCheck 5.4.0 em `~/.local/share/epubcheck`; OpenJDK 21.0.13.
- **Git e Husky:** `main` igual à do GitHub, hook executável e `core.hooksPath` em `.husky/_`.
- **Instruções:** `CLAUDE.md` e `AGENTS.md` iguais.
- **Documentação:** os comandos do CONTRIBUTING existem no `package.json` e correspondem aos scripts.

## Tempos

WSL2, 6 CPUs lógicas, 15,5 GiB de RAM. Tempo de relógio em segundos.

| Medida                        |                    Antes |         Agora |                 Variação | Comparação                                                                                    |
| ----------------------------- | -----------------------: | ------------: | -----------------------: | --------------------------------------------------------------------------------------------- |
| `npm run check`, Node 22      |             93,3 (OT-01) |         108,3 |                   +16,1% | Inválida: 3.111 testes agora, 3.092 antes; uma amostra                                        |
| `npm run check`, Node 24      |             80,6 (OT-00) |          81,8 |                    +1,4% | Inválida: 3.111 testes agora, 3.082 antes; uma amostra                                        |
| Vitest com cobertura, Node 22 |    63,0 (mediana, OT-02) |   79,4 e 67,5 |           +26,1% e +7,1% | Inválida: mais testes; mediana contra uma amostra                                             |
| Vitest com cobertura, Node 24 |    60,8 (mediana, OT-02) |          56,7 |                    −6,7% | Inválida: mais testes; mediana contra uma amostra                                             |
| Ponta a ponta, 3 workers      |          1.074,5 (OT-03) |       1.029,9 |                    −4,1% | Mesmos 330 casos, mas uma amostra, carga inicial diferente (10,13 e 0,07) e uma falha em cada |
| EPUBCheck, com a geração      |               sem medida |         149,1 |                        — | Sem referência; 25 EPUBs válidos nas duas datas                                               |
| CI completa                   | 435 (`main` após o #172) | 375 (PR #175) |                   −13,8% | Indicativa: máquinas compartilhadas, uma amostra                                              |
| CI, WebKit                    |            405 (mediana) |     220 e 205 | −45,7% no job mais lento | Mesmos testes, agora em dois jobs paralelos                                                   |

Os 1.098 s do ponta a ponta antes da mudança de diretório (OT-00) ficam fora da conta, porque o ambiente era outro.

| Recurso                               |      Antes |   Agora | Variação |
| ------------------------------------- | ---------: | ------: | -------: |
| CPU do ponta a ponta (s)              |    3.970,4 | 3.807,2 |    −4,1% |
| Maior processo do ponta a ponta (MiB) |        960 |     919 |    −4,3% |
| CPU do EPUBCheck                      | sem medida |    299% |        — |
| Maior processo do EPUBCheck (MiB)     | sem medida |     300 |        — |

A memória é o pico de um único processo, sem somar os simultâneos. No Vitest com Node 22, a segunda execução usou 507% de CPU e 4.065 MiB, contra 507% e 4.157 MiB na [OT-02](ot-02-vitest.md). No Node 24, CPU e memória não foram medidas de novo.

No Node 22, o Vitest levou 79,4 s dentro do `check:pr` e 67,5 s ao repetir com a máquina em repouso. A diferença entre as duas mostra o tamanho da oscilação, e a causa dos 79,4 s não foi investigada. O tempo do `check` no Node 22 inclui essa execução mais lenta.

## Contagem, cobertura e estabilidade

| Conferência                                    | Antes                          | Agora                 |
| ---------------------------------------------- | ------------------------------ | --------------------- |
| Testes unitários por Node                      | 3.082 em 161 arquivos          | 3.111 em 164 arquivos |
| Cobertura (instruções, ramos, funções, linhas) | 99,63%, 98,73%, 99,37%, 99,79% | Iguais nos dois Nodes |
| Ponta a ponta (aprovados, falhas, ignorados)   | 317, 1, 12 (WebKit)            | 317, 1, 12 (Firefox)  |

Os 12 ignorados são os testes de service worker, que só rodam no Chromium.

## Falha do Firefox na validação

`e2e/files.spec.js:38` parou na configuração do estudo. O trace mostra a sequência:

1. O Playwright mirou o centro de "Iniciar estudo", com o botão entre 558 e 610 px.
2. Antes do clique, a busca por vozes terminou, e o aviso do seletor de voz, em "Mais opções", passou de uma para três linhas.
3. O botão desceu cerca de 59 px. O clique caiu fora dele, e o estudo não começou.

O mesmo teste passou em 10 de 10 repetições no Firefox. A corrida é rara, mas está no app: uma pessoa que toque no botão nesse instante também erra o alvo. A correção muda a tela e fica para um PR próprio, sem aumentar prazo nem tentativas.

**Correção posterior:** este relatório atribuía o movimento ao aviso do alto da tela. A medição da 3.50.2 mostrou que, com "Mais opções" aberto, o navegador compensava esse aviso pela rolagem, e os 58 px vinham do seletor. Com "Mais opções" fechado, o do alto também movia o botão. Os dois foram corrigidos na 3.50.2.

## Pendências

- **Corrida do aviso de voz e seis falhas do WebKit da OT-03:** acompanhadas no item Q7 do [plano de melhorias](../../../PLANO-DE-MELHORIAS.md). As do WebKit não têm causa comprovada e não se repetiram aqui.
- **Teste do Caderno acima de 20 MB:** chegou a 3,9 s de um limite de 5 s e o estourou quando os dois Nodes rodaram juntos. Rodar um Node por vez.
- **Token antigo do GitHub:** backups antigos do WSL podem contê-lo em texto simples. Trocá-lo é decisão do dono.
- **Git local:** um stash do lint-staged e as branches antigas foram preservados.

## Guia diário

| Situação                   | Comando                                                            |
| -------------------------- | ------------------------------------------------------------------ |
| Começar uma sessão         | `npm run status:dev`                                               |
| Suspeita sobre o ambiente  | `npm run doctor`                                                   |
| Durante a edição           | `npm run check:quick`                                              |
| Antes do commit            | `npm run check`                                                    |
| Antes do PR                | `git fetch origin main` e `npm run check:pr`                       |
| Mudou uma tela             | `npm run test:e2e`, mais a repetição no WebKit, um arquivo por vez |
| Mudou Caderno, PDF ou EPUB | `npm run epubcheck`                                                |
| Comparar tempos            | `npm run benchmark -- --history`                                   |

Detalhes no [CONTRIBUTING](../../../CONTRIBUTING.md#verificações-locais).

## Arquivos e configurações

**No repositório, nos PRs #168 a #175:** `.github/workflows/ci.yml`, `.nvmrc`, `package.json`, `scripts/doctor.js`, `scripts/local-checks.js`, `scripts/status-dev.js` e os testes deles, além de instruções, CONTRIBUTING, ARQUITETURA, decisões, planos e fila. Nenhum arquivo do app mudou, e a versão continua 3.50.1.

**Só nesta máquina:** Node 22.24.0 e 24.22.1 no NVM, com o 24 como padrão; `PLAYWRIGHT_BROWSERS_PATH` no `~/.bashrc`, que um shell não interativo pode não carregar; token do `gh` no `gnome-keyring`, que pede a senha depois de reiniciar o WSL; e `.git/ot04-times.json`, histórico descartável do `benchmark`.
