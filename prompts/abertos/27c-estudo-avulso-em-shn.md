# PROMPT 27c — Estudo avulso em `.shn`, com o ponto de parada

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Prompt curto (Decisão 121): o resto é escrito no ciclo 05 que o prepara.

## Objetivo

Quem estuda um material avulso salva o progresso num `.shn` e volta ao ponto em que parou, também quando o material tem imagens.

## Escopo e exclusões

- Entram Palavras, Frases e Texto: salvar e abrir em `.shn`, com o estado que o [Marcador](../../docs/FORMATO-PROGRESSO.md) em JSON já leva (item ou trecho atual, vistos, marcações, tempo e palavras capturadas).
- O JSON continua como a opção sem imagens.
- Ficam fora os nomes "Marcador com imagens" e "Marcador sem imagens" e os ícones (28) e o ponto de parada do Caderno (70).

## Pré-condições e dependências

- Prompt 16a mesclado, porque a imagem da palavra é o que dá vantagem ao `.shn`.
- Vem antes do 28, que tem este prompt como pré-condição.

## Decisões

- Em vigor: 97, 109, 110 e 119 (d, e).
- Aberta, para o quadro: o nome e as regras do campo no lugar [reservado do `.shn`](../../docs/FORMATO-SHN.md#campos-reservados), e o que uma versão anterior do app faz com um arquivo que o traz.

## Aceite

- Salvar, abrir e continuar no mesmo ponto nos três modos, com e sem imagens.
- A ida e volta preserva tudo o que o Marcador em JSON preserva.
- Um estado de sessão inválido é recusado com mensagem, sem abrir pela metade.
- "Verificar arquivo" reconhece o arquivo novo.
- Os `.shn` e os Marcadores já salvos continuam abrindo.

## Rastreabilidade

ID novo da Decisão 119(d). Critério da revisão de qualidade (Decisão 94): o ponto de parada volta igual do `.shn` e do JSON.
