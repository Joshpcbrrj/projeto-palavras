# OT-03 — Playwright local em 28/12/2026

Mantido o paralelismo automático. Nesta máquina, 5 workers economizaram 8,27 s (0,77%) na suíte completa, com 6,3% mais CPU e cinco falhas contra uma. Houve uma execução completa por finalista, com falhas em pontos diferentes que podem encurtar cenários ou reiniciar workers. Não há evidência de ganho estável. A CI continua com dois workers por job.

## Reprodução e limites

Base `f7396e7` (PR #170), WSL2, 6 CPUs lógicas, 15 GiB de RAM, Node 24.22.1, Playwright 1.65.2. Na raiz, sem CI nem servidor previamente iniciado, executar em sequência, mudando o destino JSON em cada rodada.

```bash
export PLAYWRIGHT_BROWSERS_PATH="$HOME/.local/share/ms-playwright"
amostra='cria um Caderno, salva|a tela inicial segue|Diário pelo cartão|exporta o PDF|exporta o EPUB|no celular, as abas'
uptime
PLAYWRIGHT_JSON_OUTPUT_FILE=/tmp/ot03.json /usr/bin/time -f '%e %U %S %M' node_modules/.bin/playwright test --reporter=list,json -g "$amostra"
```

Acrescentar `--workers=4` ou `--workers=5` conforme a tabela. O automático já usou 3. Retirar o filtro na suíte completa. A amostra cobre os três arquivos destacados, edição em tela estreita e exportação e reabertura dos dois formatos. Cada rodada teve 36 aprovações, sem falhas ou exclusões. A ordem inversa na segunda passagem ajuda a observar variação. A amplitude foi de 2,73 s com 3 workers, 17,22 s com 4 e 1,47 s com 5. Só 5 superou o padrão nas duas passagens.

Carga inicial de um minuto do `uptime`, tempo de relógio externo, CPU em segundos de usuário mais sistema e RSS máximo em KiB do GNU time. O RSS é o maior pico individual registrado, sem somar processos simultâneos. A carga inclui trabalho anterior e varia entre rodadas.

| Rodada    | Workers | Carga | Relógio (s) | CPU (s) | RSS (KiB) |
| --------- | ------: | ----: | ----------: | ------: | --------: |
| Amostra 1 |       3 |  0,15 |      156,45 |  423,15 |    796828 |
| Amostra 2 |       4 | 10,84 |      154,60 |  472,91 |    784028 |
| Amostra 3 |       5 | 13,75 |      151,35 |  464,96 |    670748 |
| Amostra 4 |       5 | 17,26 |      152,82 |  453,10 |    598476 |
| Amostra 5 |       4 | 15,94 |      171,82 |  535,24 |    778628 |
| Amostra 6 |       3 | 15,65 |      153,72 |  423,71 |    774848 |
| Completa  |       3 | 10,13 |     1074,45 | 3970,44 |    983312 |
| Completa  |       5 | 12,87 |     1066,18 | 4221,48 |    873308 |

## Suítes completas

Soma de `results[].duration` do JSON em segundos, incluindo falhas, agrupada por projeto, arquivo ou título. Testes paralelos se sobrepõem no relógio. As contagens seguem a ordem aprovados / falhas / ignorados. As 12 exclusões correspondem aos três testes de service worker fora do Chromium.

| Projeto          | 3 workers | Soma (s) | 5 workers | Soma (s) |
| ---------------- | --------- | -------: | --------- | -------: |
| Chromium         | 55/0/0    |    399,0 | 55/0/0    |    579,1 |
| Chromium celular | 55/0/0    |    371,1 | 55/0/0    |    590,3 |
| Firefox          | 52/0/3    |    513,0 | 52/0/3    |    843,1 |
| Firefox celular  | 52/0/3    |    501,5 | 52/0/3    |    832,0 |
| WebKit           | 51/1/3    |    787,3 | 47/5/3    |   1312,2 |
| WebKit celular   | 52/0/3    |    598,7 | 52/0/3    |   1009,5 |
| Total            | 317/1/12  |  3170,56 | 313/5/12  |  5166,20 |

Os três primeiros arquivos concentram 54,73% e 53,51% da soma, confirmando a estimativa anterior de 54%. Os seis cenários mais demorados no padrão aparecem a seguir aos arquivos.

| Arquivo ou cenário               | 3 (s) | 5 (s) |
| -------------------------------- | ----: | ----: |
| notebook.spec.js                 | 630,1 | 989,4 |
| home.spec.js                     | 582,6 | 891,9 |
| content.spec.js                  | 522,4 | 883,0 |
| manage.spec.js                   | 277,0 | 436,1 |
| app.spec.js                      | 250,7 | 522,8 |
| files.spec.js                    | 216,9 | 322,0 |
| study.spec.js                    | 172,5 | 293,8 |
| edit-notebook.spec.js            | 152,2 | 213,6 |
| create-notebook.spec.js          | 138,5 | 224,8 |
| conflicts.spec.js                | 115,2 | 199,4 |
| voices.spec.js                   |  67,7 | 114,7 |
| service-worker.spec.js           |  44,7 |  74,7 |
| Receita, Tornar Misto e Desfazer | 152,2 | 213,6 |
| Criar, salvar e editar Caderno   | 143,0 | 224,1 |
| Música e troca de tipo           | 112,1 | 183,0 |
| Criar Caderno Misto e reabrir    | 109,2 | 174,9 |
| Gerenciar EPUB                   | 103,8 | 165,6 |
| Avisos de erro                   | 101,6 | 171,3 |

## Diagnóstico e pendências

O servidor local lê os arquivos a cada pedido e simula a troca de versão do service worker. A fixture intercepta a CDN com bibliotecas locais, inicializa voz e verificações de CSP por página e mantém os contextos isolados. Não há `waitForTimeout` em e2e. Recriar dados fictícios permite testar downloads e reaberturas independentes. O cenário de criar e editar Caderno verifica seis estados distintos com axe. As durações por cenário não isolam o custo do servidor, inicialização, axe ou PDF e EPUB. Nenhuma remoção ou reutilização de estado se justifica pelos dados.

- Com 3 workers, `content.spec.js:419` falhou na primeira medição do diálogo. O aviso vazio tinha altura zero. A diferença na altura do pai ao ocultá-lo foi 0,00006103515625 px. A abertura anima uma translação por 180 ms. A precisão geométrica durante a animação é uma hipótese a verificar.
- Com 5, `edit-notebook.spec.js:26` e `notebook.spec.js:23` e `:360` excederam 60 s. Em `manage.spec.js:24` o console registrou `Invalid page request.` no fluxo de PDF. Em `study.spec.js:49` a interface indicou quatro vozes quando a simulação previa apenas português e o idioma selecionado era inglês.
- Diagnóstico separado com `npx playwright test --project=webkit e2e/content.spec.js:367 e2e/edit-notebook.spec.js:26 e2e/manage.spec.js:24 e2e/notebook.spec.js:23 e2e/notebook.spec.js:360 e2e/study.spec.js:49` no padrão local, seis aprovações em 1,2 min. As falhas originais permanecem contabilizadas. Faltou reproduzir de forma controlada a geometria, a sequência de pedidos do PDF e a disponibilidade de vozes para atribuir causa. Investigar em correção própria antes de mudar app ou testes. Nenhuma mudança em e2e, prazos, tentativas ou app.
