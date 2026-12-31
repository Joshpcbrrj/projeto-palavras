# PROMPT 70 — Estudo rápido de 5 minutos e continuar de onde parei

- [ ] Feito

Segue o [contrato](../CONTRATO.md).

## Objetivo

Com cinco minutos livres, a pessoa faz uma rodada curta. Quem parou no meio de um conteúdo volta ao mesmo ponto ao abrir o arquivo.

## Estado atual

- A fila do dia (4b e 66) junta os vencidos dos Cadernos abertos e tem a [sessão de erros](../../docs/funcionalidades/error-session.md) (`errorSession`, em `js/study/error-session.js`, Decisão 108), com 5, 10 ou 20 itens. Ela grava as marcas e não muda datas.
- "Continuar", na tela inicial, abre o conteúdo salvo, o Marcador e o calendário.
- O Marcador guarda o progresso de um estudo avulso. O Caderno não guarda a posição. Pela Decisão 119, o estudo avulso passa a salvar a posição em `.shn` antes do Prompt 28; aqui, o Caderno usa o mesmo campo.

## Pré-condições e dependências

Depende dos Prompts 4b, 7, 31 e 66. Demo aprovada do botão, da rodada e da oferta de continuar.

## Decisões

Valem 9, 23, 33, 37, 45, 53, 80(c), 81, 100(k, o, p) e 119. Abertas, para o quadro:

- se a rodada curta é uma opção da sessão de erros ou uma sessão própria (recomendação: a mesma base, com o tempo como limite);
- o que acontece quando o tempo acaba no meio de um item;
- o campo da posição e o que ela guarda em cada tipo de conteúdo.

## Escopo e exclusões

**Entra:** a rodada de 3, 5 ou 10 minutos e a posição salva no arquivo baixado.

**Fora:** guardar a posição no navegador, mudar etapa ou data pela rodada e cronômetro de pressão.

## Requisitos

### Estudo rápido

- **Decidido:** botão "5 minutos", com 3 e 10 como opções, na fila do dia e no painel do Caderno.
- **Decidido:** entram itens dos conteúdos atrasados e de hoje, primeiro os marcados "Revisar", com voz e as camadas do texto. A elegibilidade é a mesma da fila (100p).
- **Decidido (23, 9):** os itens podem ser marcados "Entendi" ou "Revisar", e o dia conta como dia de estudo. A etapa e a data não mudam: a revisão inteira continua com "Lembrei" e "Preciso rever".
- **Decidido:** a rodada tem fim, mostra o que foi visto e oferece parar ou seguir. O tempo é um limite, e não uma cobrança.

### Continuar de onde parei

- **Decidido:** ao baixar, o último conteúdo e a posição (item ou parágrafo) vão num campo opcional. Ao abrir, "Continuar de onde parei" leva ao mesmo ponto, em "Continuar", junto do Marcador.
- **Decidido:** a pessoa é avisada de quando baixar para não perder a posição. Fechar sem baixar perde o que não foi salvo, e o app diz isso (100o).
- **Parar e perguntar:** campo além da posição; qualquer dado no navegador; mudança no Marcador.

## Contratos e fluxos

- Interrupção: trocar de aba mantém a rodada na visita; sair pede confirmação só se houver marcação não baixada.
- Conteúdo apagado, movido ou editado: a posição leva ao ponto mais próximo que existe ou some, com explicação.
- Mudar só a posição não conta como mudança do conteúdo nem gera versão nova sozinha. Confirmar no plano com a regra de versão.
- O resumo de exportação (4c) diz que a posição vai no arquivo, e o compartilhamento (61) não a leva.

## Privacidade e acessibilidade

Nada guardado no navegador. Tempo restante disponível sem anúncio a cada segundo, pausa, foco no resumo ao terminar, `prefers-reduced-motion`, 320 px, 8 idiomas. Autorização antes da voz online, com a escolha valendo só durante a visita (89).

## Testes e aceite

- Rodada de 3, 5 e 10 minutos com o relógio do teste; "Revisar" primeiro; vários Cadernos; nada vencido; menos itens que o tempo.
- Marcações por item, dia de estudo registrado, etapas e datas iguais antes e depois.
- Posição em Palavras, Frases e Texto; conteúdo apagado e editado; arquivo sem o campo; ida e volta do `.shn` e do JSON; schema.
- **Ponta a ponta com axe, no celular:** rodada de cinco minutos, baixar, reabrir e continuar.
- **Aceite:** ao reabrir o arquivo, o mesmo item ou parágrafo está na tela.
- **Pendência registrada no Prompt 49:** o mesmo arquivo continuado na extensão.

## Documentação

As páginas da fila do dia e da [tela inicial](../../docs/funcionalidades/home-screen.md), ou os destinos delas depois do 34, os formatos, a arquitetura, o guia de uso (fonte) e o CHANGELOG.

## Rastreabilidade

ID 70 da matriz. Critério da revisão de qualidade (Decisão 94): interrupção e retomada sem armazenamento permanente, com o momento de baixar explícito. Incorporado: o ajuste da Decisão 81.

## Encerramento

Branch `feat/quick-study-resume`; commit `feat: add a short study round and resume where you left off`. Depois do merge, o ciclo 05 antes do Bloco F e o Prompt 42.
