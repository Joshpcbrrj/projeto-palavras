# PROMPT 11 — Música: pesquisa, escolha das ferramentas e contrato

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Só documentação e protótipos fora do app: nenhum código entra nele. As etapas que usam este resultado são a [11a](11a-cifras-visuais.md), a [11g](11g-instrumentos-e-diagramas.md), a [11b](11b-tablaturas-e-partituras.md), a [11c](11c-som-linha-do-tempo-e-metronomo.md), a [11d](11d-tela-de-pratica-musical.md), a [11i](11i-instrumentos-de-sopro.md), a [11j](11j-bateria-e-percussao.md), a [11h](11h-teoria-musical-e-desenhos-de-estudo.md), a [11e](11e-tocar-junto-com-a-gravacao.md) e a [11f](11f-reconhecimento-musical-pesquisa.md).

## Objetivo

Escolher, com medidas e com o dono, as ferramentas de música do app, e fechar um contrato de dados que sirva à cifra, à tablatura, à partitura, ao som e à prática, sem prender o Caderno a uma biblioteca.

## Estado atual

- A Letra é texto simples, com a cifra alinhada por espaços. O tipo `cifra` está reservado e é recusado (`RESERVED_LESSON_TYPES`, em `js/config.js`).
- O cartão Música abre o editor geral com "Letra e cifra" (`js/study/home-actions.js`).
- O app já usa `AudioContext`, só na prévia do MP3 das vozes (`js/audio/export/preview.js`).

## Pré-condições e dependências

Depende do Prompt 10, com o ciclo 05 dele e a [comparação por linhas](../estabilizacao/abertos/comparacao-por-linhas.md) mesclados.

## Decisões

Valem 37, 41, 50, 54, 61(b), 69(c), 80(e), 81(b), 97, 114 e 115. As abertas estão na [questão 14](../decisoes/14-musica.md) e são respondidas aqui, uma por vez, antes dos Prompts 11a a 11j.

## Requisitos

### Referências de experiência

Usar para entender o fluxo, sem copiar código, visual, base de acordes nem música, e sem importar nada desses sites: [AkorLab](https://akorlab.com/) (acorde que toca, progressão), [Songsterr](https://www.songsterr.com/) (cursor, rolagem, tocar junto), [Cifra Club](https://www.cifraclub.com.br/) (acordes sobre a letra, diagramas no fim), [ChordPic](https://chordpic.com/pt) (desenhar o acorde) e o Notion (blocos). Se um site não abrir, registrar.

### Comparação

Fonte oficial e data da consulta em cada linha. Critérios: licença, peso baixado de verdade, carregamento só quando usada, CDN com versão fixa e hash, Content-Security-Policy, uso sem rede no app instalado, saída no PDF e no EPUB, acessibilidade, celular e manutenção.

Ponto de partida, conferido no registro do npm em 30/12/2026. A licença decide antes do resto:

| Uso                    | Candidatas                                                                    | Atenção                                                                  |
| ---------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Partitura e tablatura  | abcjs (MIT), VexFlow (MIT), alphaTab (MPL-2.0), OpenSheetMusicDisplay (BSD-3) | alphaTab é a maior; medir o que ela baixa, inclusive fontes e sons       |
| Cifra                  | Leitor próprio de um texto no estilo ChordPro                                 | ChordSheetJS é GPL-2.0, e o projeto é MIT: fora, salvo parecer contrário |
| Diagrama de acorde     | SVG próprio, SVGuitar (MIT); teclado em SVG próprio                           | O desenho é simples; comparar o ganho com o peso                         |
| Som, metrônomo e tempo | Web Audio API, Tone.js (MIT), o som da biblioteca de partitura                | Bancos de sons têm licença própria                                       |
| Forma de onda          | Canvas próprio, wavesurfer.js (BSD-3)                                         | Só para o 11e                                                            |

Incluir sempre a opção sem biblioteca. Preferir uma combinação pequena, em que cada peça possa ser trocada.

### Contrato de dados

- **Decidido (114):** separar o conteúdo musical, o desenho, os eventos no tempo, o som, a sincronização com uma gravação e o estado da prática. Os dois últimos nunca são obrigatórios.
- **Propor:** a fonte em texto de cada bloco (cifra, acorde, tablatura, partitura), legível sem o app, no contrato de blocos do Prompt 10.
- **Propor:** uma linha do tempo só para os três formatos, em compassos e batidas. A relação com os segundos de uma gravação é uma lista de pontos à parte, que aguenta mudança de andamento.
- **Propor:** o que vai no Caderno, no `.shn`, no PDF, no EPUB e na recuperação, com a matriz de preservação e o tamanho medido de uma música completa.
- **Propor (115):** o instrumento como dado à parte, com famílias: cordas com trastes e teclado antes do 1.0, sopro e percussão logo depois. As notas têm um valor comum, com a oitava, para a mesma música servir a qualquer instrumento. A percussão usa peças, e não notas.
- **Decidido (115):** uma música tem uma ou mais trilhas. A letra, a cifra e a linha do tempo são da música; o resto é da trilha. Uma trilha de família desconhecida é guardada intacta.
- **Decidido (115):** o registro do treino é opcional e separado do progresso da revisão.
- **Decidido:** uma cifra simples não pede linha do tempo, tom, andamento nem instrumento.

### Protótipos e demos

- Um protótipo por ferramenta finalista, fora do repositório, com o mesmo exemplo original: oito compassos, letra, quatro acordes, uma tablatura e os mesmos acordes no violão, no baixo, no ukulele e no teclado.
- Demos em imagem da cifra, do diagrama, da linha do tempo e da prática, em tela larga e em 320 px. Cada uma é aprovada antes do código do prompt dela.

### Parar e perguntar

Sempre no fim da comparação. Também diante de licença incompatível, serviço externo, rede obrigatória ou mudança incompatível no Caderno v1.

## Testes e aceite

- A tabela completa, com fontes, datas e medidas, e a recomendação.
- As questões da 14 respondidas e registradas no DECISOES.
- O contrato proposto passa pelo exemplo: a mesma música em cifra, tablatura e partitura usa a mesma linha do tempo.
- Os Prompts 11a a 11j ajustados ao que foi escolhido. `npm run check` passa.

## Documentação

Relatório em `prompts/planejamento/saidas/`, DECISOES, PLANO-EVOLUCAO e CHANGELOG em "Não lançado". Os `FORMATO-*` só mudam no prompt que grava os dados.

## Rastreabilidade

ID 11 da matriz. Critério da revisão de qualidade (Decisão 94): comparação por linhas mesclada antes e contrato de blocos do 10 reaproveitado. O exemplo estreito, a quebra de página e a representação textual passam para o 11a e o 11b. A segunda fase do prompt original virou o 11b (Decisão 114).

## Encerramento

Branch `docs/music-research`; commit `docs: compare music tools and define the music contract`. Depois do merge, o ciclo 05 e o Prompt 11a.
