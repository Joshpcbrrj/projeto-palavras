# Modelo dos prompts

Esqueleto comum dos prompts da fila, publicado na Estabilização 13c conforme o [plano da Decisão 96](planejamento/otimizacao-desenvolvimento-ia.md#modelo-comum-e-revisão-individual). O [contrato](CONTRATO.md) diz como executar qualquer prompt; este modelo diz como escrever um. A adoção é progressiva (Decisões 94 e 96): o prompt passa a seguir o modelo quando é reescrito no ciclo 05 que o prepara ou no plano do próprio prompt, com aprovação do dono. Nenhum prompt é reescrito só para isso.

## Ao reescrever

- Partir da linha do prompt na [rastreabilidade dos 74 IDs](planejamento/saidas/estabilizacao-13c-rastreabilidade.md): foco da matriz, decisões posteriores, ajustes no topo, partes e marco.
- Levar ao corpo o "Critério da revisão de qualidade (Decisão 94)" e os blocos "Ajuste…" do topo, e apagar os dois (contrato, item 3). O foco da matriz vira requisito ou caso de teste com aceite verificável.
- Manter ID, número, título, posição na fila, dependências e partes já aprovadas. Mudar qualquer um deles é decisão do dono.
- Não repetir o contrato nem o padrão das etapas E: apontar para eles e escrever só o que é deste prompt. Omitir a seção que não se aplica.
- Usar os nomes atuais ([nomes.md](nomes.md)), "Conteúdo" e "Texto" na parte que a pessoa vê e as decisões em vigor.
- Escrever em Markdown comum, sem o bloco `txt` dos prompts antigos, para os links funcionarem e serem conferidos.
- Faixas flexíveis em palavras (Decisão 94): até 400 para correções, 400–900 para trabalho comum e 900–1.500 para vários contratos. Acima de 1.500, avaliar a divisão; acima de 2.000, rever o escopo.
- Prompt novo e distante, fora dos 2 ou 3 próximos (Decisão 121): só Objetivo, Escopo e exclusões, Pré-condições e dependências, Decisões e aceite, em até 300 palavras. O resto é escrito no ciclo 05 que o prepara.
- No mesmo PR, atualizar o estado da linha do ID na rastreabilidade.

## Esqueleto

```md
# PROMPT NN — Título

- [ ] Feito

Segue o [contrato](../CONTRATO.md) [e o padrão das etapas E, no Bloco B]. Abaixo, só o que é deste prompt.

## Objetivo

O que a pessoa ganha, numa ou duas frases.

## Estado atual

O que já existe, com módulos, telas e PRs, e o que falta.

## Pré-condições e dependências

Prompts, partes e ciclos mesclados; demo aprovada; decisões tomadas.

## Decisões

As que valem para este prompt e as abertas, com o marco de cada uma.

## Leitura específica

Só o que o contrato não manda ler: arquivos, páginas de docs/funcionalidades/, FORMATO-*.

## Escopo e exclusões

O que entra e o que fica para outro prompt (com o número).

## Partes

As partes aprovadas, cada uma num PR com a própria versão e aceite.

## Requisitos

Decidido / Analisar e propor no plano / Parar e perguntar.

## Contratos e fluxos

Dados, formatos e funções; fluxo normal, alternativas, falhas, cancelamento e descarte.

## Privacidade e acessibilidade

Nada guardado no navegador, vozes (Decisão 89), teclado, foco, leitor de tela, oito idiomas.

## Testes e aceite

Os dois lados de cada condição, ponta a ponta, paridade PDF/EPUB, roteiro manual.

## Documentação

Páginas de docs/funcionalidades/, ARQUITETURA, FORMATO-*, CHANGELOG.

## Rastreabilidade

ID e foco da matriz, decisões e ajustes incorporados, linha da rastreabilidade atualizada.

## Pendências e retomada

O que fica aberto, com o marco e o comando de retomada.

## Encerramento

Branch, commit, relatório além do contrato e o próximo passo da fila.
```
