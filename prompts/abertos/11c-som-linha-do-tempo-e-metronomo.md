# PROMPT 11c — Som, linha do tempo e metrônomo

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em duas partes, uma por PR.

## Objetivo

A pessoa toca num acorde e o ouve, usa um metrônomo e dá tempo à própria música, sem precisar de nenhuma gravação.

## Pré-condições e dependências

Depende dos Prompts 11, 11a, 11g e 11b. O tipo de som foi escolhido na [questão 14](../decisoes/14-musica.md). Demo da linha do tempo aprovada antes da parte 2.

## Decisões

Valem 37, 54, 89, 114 e 115. O metrônomo sai do horizonte (revê 49d, 55c e 61b).

## Partes

1. **Som e metrônomo.** Ouvir um acorde, uma corda, uma nota ou uma sequência; o metrônomo sozinho.
2. **Linha do tempo.** A duração dos acordes e das notas, as repetições e a reprodução com destaque.

## Requisitos

### Som

- **Decidido:** o som sai do próprio navegador. O som musical é separado das vozes de leitura e não usa o consentimento delas, porque nada é enviado.
- **Decidido:** o diagrama toca as notas que a pessoa desenhou, com a afinação e o capotraste.
- **Decidido:** a nota vem do instrumento do 11g. No teclado, as teclas marcadas.
- **Analisar:** um timbre por família (corda dedilhada, baixo e teclado), pela resposta da M5.
- **Decidido:** o som começa só depois de um toque da pessoa, com volume e silenciar.

### Metrônomo

- **Decidido:** andamento, marcação por toques, compasso, acento no primeiro tempo, subdivisões, contagem inicial, volume próprio e pulsação visual.
- **Decidido:** funciona sozinho e com a reprodução silenciada. As batidas são agendadas no relógio do áudio, e não por temporizador da tela.

### Linha do tempo

- **Decidido:** mede em compassos e batidas e é uma só para cifra, tablatura e partitura. Guarda duração, pausas, seções, repetições, marcadores e mudanças de andamento.
- **Decidido:** é opcional e pertence à música, com ou sem gravação. Todas as trilhas usam a mesma.
- **Decidido:** cada trilha tem volume e silenciar, para a pessoa ouvir a banda sem a parte dela.
- **Decidido:** o jeito simples vem primeiro: quantas batidas dura cada acorde. O resto fica em "Mais opções".
- **Decidido:** ao tocar, o trecho atual é destacado, com início, pausa e volta ao começo. Os outros controles de estudo são do 11d.
- **Analisar:** o que acontece com os tempos quando a pessoa muda a letra ou apaga um acorde. Nada pode apontar para o acorde errado.

### Parar e perguntar

Banco de sons, biblioteca nova e qualquer dado que não caiba como opcional no Caderno v1.

## Contratos e fluxos

- Os tempos vão no `.shn` e no JSON. O PDF e o EPUB mostram andamento, compasso, seções e repetições, sem prometer som.
- Sair da tela, trocar de conteúdo ou esconder a página para o som e solta os recursos.

## Privacidade e acessibilidade

A pulsação visual respeita `prefers-reduced-motion` e não pisca mais de três vezes por segundo. O destaque não depende só da cor, e o leitor de tela não anuncia cada batida. 320 px e 8 idiomas.

## Testes e aceite

- As frequências de um acorde desenhado no violão, no baixo, no ukulele e no teclado, com e sem capotraste, na lógica pura.
- Metrônomo a 40, 120 e 240 por dez minutos: atraso acumulado medido, com o limite fixado no plano.
- Mudança de andamento, repetição, pausa e retomada no ponto certo.
- Conteúdo sem linha do tempo igual ao de antes; editar a cifra não troca os tempos.
- Navegador sem áudio: o destaque visual continua.
- Ponta a ponta com axe nos três navegadores, com o relógio simulado.

## Documentação

A página de música em `docs/funcionalidades/`, os `FORMATO-*` com a linha do tempo, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 114. Critério da revisão de qualidade (Decisão 94): regra do tempo pura e testada sem áudio, com o som como adaptador.

## Encerramento

Branches `feat/music-sound-and-metronome` e `feat/music-timeline`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 11d.
