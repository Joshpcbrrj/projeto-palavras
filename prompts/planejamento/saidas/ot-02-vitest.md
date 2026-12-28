# OT-02 — Vitest no WSL2 (28/12/2026)

**Manter o padrão automático.** Reduzir os workers diminuiu o consumo mediano de CPU e memória, mas aumentou o tempo mediano nos dois Nodes. No Node 24 os intervalos de quatro e cinco workers se sobrepõem. Três amostras por combinação não sustentam impor um limite à CI ou a outras máquinas.

## Medições

Base `66d74870a4d77305a6d65dc5a2447bed3b3316b1` (PR #169), seis CPUs lógicas disponíveis, 15 GiB de RAM, Node 22.24.0 com npm 10.9.9 e Node 24.22.1 com npm 11.19.1. Vitest 5.1.2 em modo run usa o paralelismo disponível menos um, com mínimo de um. Aqui o padrão já cobre cinco workers. Mantidos isolamento por arquivo, vmThreads e threads para imports diretos de jsdom, inclusive no Node 22.

Uma suíte por vez, sem carga artificial. A média de carga de um minuto no início das execuções variou de 3,77 a 7,73, incluindo efeito das rodadas anteriores. A carga externa do WSL não foi controlada. Primeiro um aquecimento por configuração, depois três rodadas com ordem rotativa. Tempos em segundos. Vitest mostra mediana e extremos de Duration. As demais colunas após Vitest são medianas do tempo externo de test:coverage, CPU (100% por núcleo), pico de RSS do GNU time em MiB e duração do teste de recusa em ms.

| Node | Workers    | Aquecimento | Vitest (mín–máx)    | npm   | CPU  | RSS  | Recusa |
| ---- | ---------- | ----------- | ------------------- | ----- | ---- | ---- | ------ |
| 22   | padrão (5) | 64,92       | 62,98 (62,82–63,45) | 64,21 | 507% | 4157 | 3694   |
| 22   | 4          | 72,47       | 69,14 (68,21–70,77) | 70,34 | 455% | 3994 | 3249   |
| 22   | 3          | 80,14       | 79,99 (79,89–80,57) | 81,33 | 367% | 3285 | 2812   |
| 24   | padrão (5) | 56,92       | 60,76 (58,62–63,74) | 62,19 | 492% | 4886 | 3824   |
| 24   | 4          | 62,37       | 63,10 (62,37–64,50) | 64,45 | 428% | 4279 | 3267   |
| 24   | 3          | 77,97       | 79,30 (77,85–79,32) | 80,66 | 333% | 4322 | 3014   |

24 de 24 execuções passaram, cada uma com 162 arquivos e 3.092 testes. Cobertura V8 constante em instruções (99,63%), ramos (98,73%), funções (99,37%) e linhas (99,79%). Os limites por área passaram.

Separadamente, o `npm run check` inicial no Node 24 levou 92,61 s, dos quais 67,46 s no Vitest, com patch aprovado. Uma tentativa anterior no isolamento falhou por `spawnSync git EPERM` em instructions.test.js. A validação e toda a matriz usaram um ambiente que permite Git temporário.

## Reabertura acima de 20 MB

Em [notebook-copy.test.js](../../../tests/notebook-copy.test.js), o caso “marcadores inválidos” comprime 21 MiB de zeros, codifica em base64 e chama [openNotebookCopy](../../../js/study/notebook-copy.js). A descompressão usa um buffer de limite mais um byte para detectar excesso antes da soma. O teste inclui tanto a geração da entrada quanto a recusa.

As medianas subiram com o paralelismo. O máximo observado foi 3.916 ms. A disputa por CPU é uma hipótese para a falha anterior de cinco segundos. Ela não se repetiu e a medição não identifica sua causa com certeza. Em processo separado sem cobertura, após um aquecimento, as medianas de preparação e recusa foram 306 e 173 ms no Node 22 e 229 e 180 ms no 24. Preparar a entrada tem custo relevante. Esses tempos isolados não estimam a divisão sob carga. Mantidos teste, prazo e tentativas.

## Reprodução

Na raiz da revisão indicada, com dependências instaladas, Bash, GNU time e as duas versões no NVM padrão, execute primeiro `/usr/bin/time -f '%e %P %M' npm run check` no Node 24. Para a matriz, p indica o padrão. Cada log contém Duration e cobertura. No JSON, procure “marcadores inválidos” em testResults[].assertionResults[] e leia duration em ms. O arquivo time registra segundos, CPU, RSS em KiB e código de saída.

```bash
set -e
dir=$(mktemp -d /tmp/ot02.XXXXXX)
echo "$dir"
base=$PATH
for version in 22.24.0 24.22.1; do
  export PATH="$HOME/.nvm/versions/node/v$version/bin:$base"
  node -p '[process.version,require("os").availableParallelism()]'
  npm -v
  for group in p34 p34 34p 4p3; do
    for w in ${group:0:1} ${group:1:1} ${group:2:1}; do
      args=()
      if [[ $w != p ]]; then args+=(--maxWorkers=$w); fi
      file=$dir/$version-$w-${i:=0}
      cat /proc/loadavg > "$file.load"
      /usr/bin/time -f '%e %P %M %x' -o "$file.time" npm run test:coverage -- --reporter=default --reporter=json --outputFile.json="$file.json" "${args[@]}" >"$file.log" 2>&1 || { tail -20 "$file.log"; exit 1; }
      echo "$file $(cat "$file.time")"
      i=$((i+1))
    done
  done
done
```

Para separar as etapas em processo isolado, descarte a primeira linha de cada Node e tome a mediana por coluna em ms.

```bash
for v in 22.24.0 24.22.1; do
  "$HOME/.nvm/versions/node/v$v/bin/node" --input-type=module <<'JS'
import { deflateSync, inflateSync } from 'fflate'
import { openNotebookCopy } from './js/study/notebook-copy.js'
import { rejects } from 'node:assert/strict'
for (let i = 0; i < 4; i++) {
  const start = performance.now()
  const bytes = deflateSync(new Uint8Array(21 * 1024 * 1024))
  const data = btoa(String.fromCharCode(...bytes))
  const ready = performance.now()
  await rejects(openNotebookCopy({ modo: 'completo', checksum: '0'.repeat(64), data }, { inflateSync }), /grande demais/)
  console.log(process.version, ready - start, performance.now() - ready)
}
JS
done
```
