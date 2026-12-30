# PROMPT 11d — Tela de prática musical

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78).

## Objetivo

Com o instrumento nas mãos, a pessoa abre uma música e pratica, com poucos toques e sem ser obrigada a revisar nada.

## Pré-condições e dependências

Depende dos Prompts 11a, 11g, 11b e 11c. Demo aprovada no celular, no tablet e no computador.

## Decisões

Valem 50, 53, 85(i), 114 e 115. A prática é o modo de visualização da Música ([questão 12](../decisoes/12-modo-de-visualizacao.md)).

## Escopo e exclusões

**Entra:** a tela com leitura livre, metrônomo, som do app, acompanhamento silencioso e prática de um trecho.

**Fica para outro prompt:** a gravação da pessoa (11e), as estatísticas (53) e a gravação da própria voz ou do instrumento (71).

## Requisitos

- **Decidido:** a tela abre pronta para ler. Tocar, parar, voltar e o andamento ficam à mão; o resto, num painel.
- **Decidido:** mostra o acorde atual, o próximo e, se a pessoa quiser, o diagrama do instrumento dela.
- **Decidido:** repete um trecho escolhido (A–B) ou uma seção, com a quantidade de vezes. O aumento gradual do andamento é opcional.
- **Decidido:** a rolagem acompanha a música e pode ser desligada. Sem linha do tempo, ela segue uma velocidade escolhida.
- **Decidido:** tamanho da letra, tela cheia, tela sempre acesa quando o navegador permitir e atalhos de teclado. A tela acesa é escolha da pessoa e termina ao sair.
- **Decidido:** praticar não muda o Caderno, a versão nem a etapa de revisão. Se o conteúdo estiver em revisão, a pessoa conclui pelo caminho de sempre, com "Lembrei" e "Preciso rever".
- **Decidido:** as escolhas da prática valem só durante a visita (Decisão 33).
- **Analisar:** a prática de uma Letra sem acordes e a passagem para a próxima música do Caderno.
- **Parar e perguntar:** qualquer registro de prática no arquivo.

## Privacidade e acessibilidade

Alvos grandes, uso a um metro da tela, teclado e pedal que se comporta como teclado, `prefers-reduced-motion`, 320 px, paisagem e 8 idiomas.

## Testes e aceite

- Cada modo com e sem linha do tempo, com o som ligado e silenciado.
- Repetição A–B no começo, no meio e no fim, com pausa e mudança de andamento.
- Praticar e sair: o Caderno baixado é igual ao de antes.
- Tela acesa permitida, negada e indisponível. Sair no meio solta o som e a tela.
- Ponta a ponta com axe, no computador e no celular. Uso real com instrumento no Prompt 30.

## Documentação

Página nova em `docs/funcionalidades/`, ARQUITETURA e CHANGELOG.

## Rastreabilidade

ID novo da Decisão 114. Critério da revisão de qualidade (Decisão 94): sessão de prática separada do progresso, com prova de que o Caderno não muda.

## Encerramento

Branch `feat/music-practice`; commit `feat: add the music practice screen`. Depois do merge, o ciclo 05 e o Prompt 12.
