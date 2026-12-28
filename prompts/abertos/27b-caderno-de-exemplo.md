# PROMPT 27b — Caderno de exemplo na tela inicial

- [ ] Feito

Segue o [contrato](../CONTRATO.md).

## Objetivo

Quem chega ao app experimenta um Caderno pronto do idioma que estuda, sem criar nem baixar nada.

## Estado atual

A tela inicial cria, abre e edita Cadernos ([home-screen](../../docs/funcionalidades/home-screen.md)). Um Caderno criado no app já vive só na memória até o download (`registerCreatedNotebook`, em `js/study/open-notebooks.js`). Não há exemplo.

## Pré-condições e dependências

Depende dos Prompts 4c, 18b e 27a. Demo aprovada do botão e do aviso de exemplo. Os textos dos exemplos são aprovados pelo dono antes de entrarem.

## Decisões

Valem 33, 37, 50, 54, 74 e 100(j, o, p). Abertas, para o quadro:

- o idioma das traduções do exemplo;
- o que cada exemplo mostra (tipos de conteúdo, revisões vencidas, Nota) e o tamanho;
- quem confere os textos em cada idioma de estudo;
- se há exemplo para todos os idiomas já ou só para os conferidos.

## Escopo e exclusões

**Entra:** um exemplo por idioma de estudo, o botão, o aviso de temporário e "Guardar como meu Caderno".

**Fora:** detectar a primeira visita, visita guiada, textos de terceiros e exemplos por tipo de Caderno. O visual definitivo é do Prompt 28.

## Requisitos

- **Decidido (100j):** o botão fica sempre visível na tela inicial, porque o app não sabe se é a primeira visita.
- **Decidido (100j, o):** o exemplo abre só na memória. No cache do app fica apenas o arquivo original, nunca uma cópia alterada.
- **Decidido (100p):** ele continua temporário até a pessoa pedir que vire um Caderno próprio, com identidade nova.
- **Decidido:** enquanto é exemplo, um selo diz isso, e fechar não pede para salvar. Se a pessoa mudou algo, o app avisa que a mudança se perde e oferece guardar.
- **Decidido (37):** os textos são do projeto, sem material de terceiros, e nada é baixado de fora da origem do app.
- **Decidido:** as datas das revisões são calculadas ao abrir, para sempre haver algo para hoje.
- **Decidido:** o exemplo não entra no calendário nem na fila do dia junto dos Cadernos da pessoa sem a marca de exemplo.
- **Parar e perguntar:** campo novo no Caderno para marcar o exemplo; peso dos arquivos no cache acima do que o plano fixar.

## Contratos e fluxos

- Abrir o exemplo duas vezes não cria dois. "Guardar como meu Caderno" gera id novo, e abrir o exemplo de novo não entra em conflito com ele.
- Trocar o idioma de estudo troca o exemplo oferecido. Idioma sem exemplo diz isso, sem botão quebrado.
- Falha ao carregar o arquivo mostra o erro com "Tentar de novo".
- Cada exemplo é um Caderno válido do formato vigente. O Prompt 32 os converte para o formato final.

## Privacidade e acessibilidade

Nada guardado no navegador nem enviado. Botão com texto, selo que não depende da cor, aviso de saída por `openDialog`, 320 px, 8 idiomas na interface.

## Testes e aceite

- Cada arquivo passa no validador e contém só tipos que o app abre.
- Datas calculadas em dias diferentes, inclusive na virada do ano; sempre há pelo menos uma revisão para hoje.
- Mudar o exemplo e abrir de novo mostra o original. Guardar dá identidade nova.
- **Ponta a ponta com axe:** abrir, estudar, sair sem guardar, abrir de novo, guardar, baixar e reabrir.
- Os arquivos novos estão em `APP_FILES`, com o peso total medido.
- **Aceite:** da tela inicial ao primeiro cartão do exemplo, no máximo três toques.

## Documentação

[home-screen](../../docs/funcionalidades/home-screen.md), página nova do exemplo, ARQUITETURA, README e CHANGELOG.

## Rastreabilidade

ID novo das Decisões 100(j) e [102](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): exemplo sempre igual ao abrir e nunca confundido com o Caderno da pessoa.

## Encerramento

Branch `feat/example-notebook`; commit `feat: open an example notebook from the home screen`. Depois do merge, o ciclo 05 antes do Bloco D e o Prompt 28.
