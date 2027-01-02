# PROMPT 18a — Digitar a resposta em Palavras e dica de memória

- [ ] Feito

Segue o [contrato](../CONTRATO.md).

## Objetivo

A pessoa escreve a palavra de memória, vê em texto o que acertou e o que faltou, e pode guardar uma dica própria para lembrar.

## Estado atual

- Palavras tem cartão, quiz de reconhecimento (`js/study/quiz-options.js`) e os níveis "Entendi" e "Revisar".
- O ditado de Frases compara palavra a palavra, sem diferenciar maiúsculas, acentos e pontuação (`js/study/dictation-compare.js`).
- O Prompt 18 aceita rōmaji no ditado e no quiz. O 16a guarda a imagem, a pista e a resposta de cada palavra.

## Pré-condições e dependências

Depende dos Prompts 4c, 16a e 18. Demo aprovada antes do código. O contrato da função de comparação (entrada, saída e exemplos) é aprovado no quadro.

## Decisões

Valem 23, 33, 53, 100(a, j, l, o, p), 102(l) e 128(a). Abertas, para o quadro, cada uma com exemplo de entrada, estado antes e resultado:

- acentos, maiúsculas, espaços, largura dos caracteres e kana no lugar de kanji;
- os níveis de tolerância oferecidos e o inicial;
- a regra fixa que transforma a tentativa no resultado único mandado à revisão;
- o limite de tamanho da dica e das respostas alternativas;
- se o cartão de Palavras também pede uma tentativa antes de mostrar a resposta, e como desligar isso;
- se errar uma palavra que a pessoa ainda não estudou conta na revisão (proposta: não, é treino).

## Escopo e exclusões

**Entra:** significado → digitar a palavra; imagem → digitar a palavra (100a); a comparação; as respostas alternativas; "aceitar mesmo assim"; a dica de memória.

**Fica para o 18b:** as opções erradas do quiz e os pares confundidos. **Fora:** correção por serviço externo, dica gerada pelo app e digitação em Texto.

## Requisitos

### Comparar

- **Decidido (100j):** Unicode normalizado e comparação por letra composta, numa função pura.
- **Decidido (100j):** nada é comparado durante a composição do teclado de japonês, chinês e coreano.
- **Decidido (100j):** contam como certas as respostas alternativas que a pessoa escreveu. A tolerância é escolhida por ela.
- **Decidido (100j):** a diferença é dita em texto ("faltou o acento em é"), e não só em cor.
- **Decidido (100j, p):** "Aceitar mesmo assim" guarda o resultado automático e, à parte, a aceitação da pessoa.

### Tentar antes de ver

- **Decidido (128a):** ao digitar, a resposta só aparece depois de uma tentativa ou de "Não sei". Nada na tela a entrega antes: nem a imagem, nem o texto alternativo, nem o áudio da palavra, nem o título do cartão.

### Registrar

- **Decidido (100j, p):** "Lembrei o significado" e "Escrevi certo" ficam guardados separados. O modo manda à revisão um único resultado, pela regra fixa.
- **Decidido (53b, 100p):** a prática livre de um conteúdo fora da revisão não muda datas, histórico nem agendamento.
- **Decidido (23):** os termos continuam "Entendi" e "Revisar", "Lembrei" e "Preciso rever".

### Dica de memória

- **Decidido (102l):** um texto opcional por palavra, escrito pela pessoa, com o campo previsto no contrato do `.shn` e fechado no 31. Aparece a pedido, antes ou depois da tentativa, e o uso dela não conta como erro.

### Imagem

- **Decidido (100a):** em "ver a imagem e digitar a palavra", a pista ajuda sem entregar a resposta. Sem descrição nem pista, o leitor de tela recebe o equivalente em texto.

### Parar e perguntar

Campo que o contrato do 4c não previu; mudança na comparação do ditado; biblioteca nova.

## Contratos e fluxos

- Resposta vazia pede confirmação e não vira erro sozinha. "Não sei" mostra a resposta e segue.
- A resposta certa aparece sempre depois da tentativa.
- Trocar de palavra, de modo ou sair no meio não registra a tentativa aberta.
- Um Caderno sem os campos novos abre e estuda como antes.

## Privacidade e acessibilidade

O que foi digitado fica na visita; só o resultado e o que a pessoa mandou guardar vão ao arquivo. Campo com rótulo, `lang` do idioma estudado, correção automática e sugestões do teclado desligadas, resultado anunciado uma vez, foco previsível, 320 px com o teclado virtual aberto, 8 idiomas.

## Testes e aceite

- **Comparação:** a tabela aprovada no quadro, com pelo menos um caso por idioma de estudo; formas composta e decomposta do mesmo texto; alternativas; cada tolerância nos dois lados.
- **Registro:** as quatro combinações de significado e escrita; aceitação guardada à parte; prática livre sem mudar datas.
- **Antes de ver:** nenhuma pista visível, no áudio ou no leitor de tela entrega a resposta; "Não sei"; palavra nova errada, com o efeito aprovado no quadro.
- **Dica:** com e sem texto, no limite e um acima, ida e volta do arquivo.
- **Ponta a ponta com axe:** errar, ver a diferença, aceitar mesmo assim, concluir e reabrir; entrada composta em japonês; imagem → digitar.
- **Aceite:** nenhuma tentativa conta duas vezes na revisão.

## Documentação

[study-words](../../docs/funcionalidades/study-words.md), [notebook-review](../../docs/funcionalidades/notebook-review.md), os `FORMATO-*` afetados, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo das Decisões 100(j), 102(l) e [128(a)](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): comparação provada por tabela de exemplos aprovada antes do código.

## Encerramento

Branch `feat/typed-answers`; commit `feat: type the answer and keep a memory hint`. Depois do merge, o Prompt 18b.
