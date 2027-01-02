# PROMPT 18b — Distratores em degraus e pares que a pessoa confunde

- [ ] Feito

Segue o [contrato](../CONTRATO.md).

## Objetivo

O quiz fica fácil quando a palavra é nova e exigente quando ela já está firme, e a pessoa treina de propósito as palavras que costuma trocar.

## Estado atual

`quizOptions` (`js/study/quiz-options.js`) junta a resposta certa a até três opções sorteadas entre as palavras do material. `hasQuizMeanings` pede pelo menos dois significados diferentes. O sorteio não olha a etapa da palavra nem a semelhança.

## Pré-condições e dependências

Depende dos Prompts 4c e 18a. Demo aprovada da marcação dos pares. A definição de "parecida" é aprovada no quadro, com exemplos, antes do código.

## Decisões

Valem 23, 53, 75, 100(i, l, o, p), 102(g) e 128(a). Abertas, para o quadro:

- o que é "parecida" (escrita, som, significado) e como medir em cada escrita, inclusive japonês, chinês e coreano;
- a partir de qual etapa de `REVIEW_STEPS` a palavra conta como firme;
- onde a pessoa marca e desfaz um par;
- se "Mostrar as opções" vale para todas as palavras ou só para as firmes, como desligar e se ver as opções muda o resultado (proposta: não muda).

## Escopo e exclusões

**Entra:** a escolha das opções por degrau, a marcação manual dos pares e o uso deles no quiz.

**Fica para depois:** achar os pares sozinho, que espera o histórico (Prompt 52). **Fora:** gerar palavras ou traduções que a pessoa não escreveu.

## Requisitos

- **Decidido (100i):** as opções saem só das palavras que a pessoa já escreveu.
- **Decidido (100i):** com a palavra nova, as opções são bem diferentes da certa. As parecidas só entram com a palavra firme ou depois de uma confusão.
- **Decidido (100p):** nova e firme saem da etapa que a revisão já tem, sem contador nem escada nova. No intervalo fixo e no modo "nenhum", a palavra conta como nova, e as parecidas só entram para os pares marcados.
- **Decidido (100i):** uma opção que também é tradução certa, entre as que o Caderno conhece, fica de fora.
- **Decidido (100i, p):** sem opções boas, o quiz mostra menos de quatro. Com menos de duas válidas, a palavra vai para outro modo, com o motivo.
- **Decidido (100i):** a resposta certa aparece sempre depois da tentativa.
- **Decidido (100i, l):** a pessoa marca à mão os pares que confunde. O par vale nos dois sentidos e fica no arquivo do Caderno.
- **Decidido (128a):** o quiz pode mostrar primeiro só a pergunta, com o botão "Mostrar as opções", para a pessoa tentar lembrar antes de reconhecer.
- **Parar e perguntar:** campo que o contrato do 4c não previu; semelhança que exija biblioteca ou dicionário.

## Contratos e fluxos

- A escolha é uma função pura: recebe o item, os itens disponíveis, os significados, o degrau, os pares e o sorteio, e devolve as opções.
- Remover ou renomear uma palavra remove ou atualiza os pares dela.
- Um Caderno sem pares funciona como hoje, com as opções diferentes primeiro.
- O estudo avulso não tem etapa: a palavra conta como nova.

## Privacidade e acessibilidade

Nada guardado no navegador. A marcação do par funciona pelo teclado, tem rótulo com as duas palavras e é anunciada. Opções em lista, sem depender da cor. 8 idiomas.

## Testes e aceite

- **Escolha:** palavra nova, firme e com par marcado; empate de semelhança; sinônimo fora; três, duas, uma e nenhuma opção válida; sorteio trocado no teste.
- **Tentar antes:** as opções escondidas até o pedido, também no leitor de tela; com a escolha desligada, o quiz abre como hoje.
- **Modos:** escada, intervalo fixo, "nenhum" e estudo avulso.
- **Pares:** marcar, desfazer, renomear, remover, mover de Caderno, ida e volta do arquivo.
- **Ponta a ponta com axe:** marcar um par e vê-lo no quiz; palavra sem opções indo para outro modo.
- **Aceite:** em todos os casos, a certa aparece uma vez e nenhuma outra opção também está certa.

## Documentação

[study-words](../../docs/funcionalidades/study-words.md), os `FORMATO-*` afetados, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo das Decisões 100(i), 102(g) e [128(a)](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): opções escolhidas por regra testável, sem gerar conteúdo.

## Encerramento

Branch `feat/graded-distractors`; commit `feat: pick quiz options by learning stage and confused pairs`. Depois do merge, o Prompt 19.
