# PROMPT 8 — Painel De Estudo Do Caderno (Metadados E Sequência)

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Nova fase P9 do PLANO-DE-MELHORIAS.md (Painel de estudo do Caderno), já registrada no plano. Os Prompts 4 a 7 já estão concluídos (modelo, PDF e EPUB do Caderno e a troca para "Lição"). Ideias aprovadas pelo dono do projeto em 03/12/2026 (Decisão 9).

Tarefa: Acrescentar ao Caderno o histórico de dias de estudo e uma área de metadados padronizada no topo do PDF e do EPUB, antes do sumário, também mostrada no app ao abrir o Caderno. O sumário com datas e o calendário ficam para o Prompt 9.

## 1. Levantamento antes de editar
- Ler js/study/caderno.js, js/study/caderno-conteudo.js, js/pdf/caderno.js, js/epub/caderno.js, js/screens/ReviewScreen.js (lista "Cadernos abertos"), js/services/i18n.js e docs/FORMATO-CADERNO.md.
- Formato: os campos novos entram na v1 (Decisão 13). Conferir antes que o app no ar ainda não permite criar um Caderno (Prompt 12 não mesclado); se já permitir, parar e perguntar.

## 2. Dados (js/study/caderno.js)
- Campo novo `diasEstudo`: lista ordenada e sem repetição de datas `YYYY-MM-DD`. Validar formato, ordem, duplicatas e um limite (por exemplo, 3650 entradas).
- `criarNovoCaderno` registra o dia da criação. `incrementarSessao` registra o dia de hoje.
- `registrarDiaEstudo(caderno, {hoje})`: acrescenta o dia sem duplicar. Usado pela lição nova (Prompt 12), pela edição de uma lição (Prompt 13) e pela revisão (Prompt 15).
- Contam como dia de estudo (Decisão 9): revisão concluída de ao menos uma lição, lição nova acrescentada e conteúdo de uma lição editado. As operações do Gerenciar (Prompts 17 a 19) não contam.
- Campo novo `ultimaRevisao` (`YYYY-MM-DD` ou `null`): data da última revisão concluída no app, atualizada pela revisão (Prompt 15). Não dá para derivar do histórico: `diasEstudo` mistura dias de revisão, de lição nova e de edição, e a lição só guarda a próxima data (Decisão 21). Aberturas do arquivo fora do app não são rastreadas, e o Caderno avisa isso.
- Campo novo `horaCriacao` em cada lição (`HH:MM`, hora local), preenchido por `criarNovoCaderno` e `incrementarSessao`. Com a `dataCriacao`, decide qual lição é a mais antiga (Decisão 19, Prompt 14).

## 3. Cálculos puros (módulo novo, por exemplo js/study/caderno-estudo.js)
Todos recebem `hoje`, para serem testáveis:
- `sequenciaAtual`: dias consecutivos terminando hoje ou ontem (um dia inteiro sem estudo zera).
- `recordeSequencia` e `totalDiasEstudo`.
- `estudoInterrompidoEm`: com a sequência zerada, a data do último dia de estudo, para o aviso "Estudo interrompido em <data>".
- `situacaoRevisoes`: compara a `dataRevisao` de cada lição com `hoje` e separa atrasadas (antes), para hoje (igual) e futuras (depois), com a próxima revisão. É a única classificação do app: o sumário (Prompt 9), a revisão (Prompt 15) e o Gerenciar (Prompts 17 a 19) a reutilizam.
- `statusCaderno`: "Dia de estudo adicionado, mas revisões em atraso" (estudou hoje e ainda há atrasadas ou de hoje), "Dia de estudo adicionado e zero lições para revisar" (estudou hoje e não sobrou nada) e os estados sem estudo no dia (propor os textos).
- `revisoesPendentes`: número de lições atrasadas ou de hoje no momento em que o dia é registrado, para os avisos "Lição nova adicionada, mas falta revisar X lições" (Prompt 12) e "Lição editada, mas falta revisar X lições" (Prompt 13).
- Datas por extenso com o dia da semana, no idioma da interface (`Intl.DateTimeFormat`).

## 4. Metadados no topo do PDF e do EPUB
Padronizar em todos os Cadernos uma área de metadados antes do sumário, fácil de ver:
- "Situação em <data de geração>": os arquivos são estáticos, então tudo vale para essa data.
- Criado em, atualizado em, versão do conteúdo, criador, idioma e número de lições (podem continuar também na capa).
- Última revisão no app, com a nota "Aberturas do arquivo fora do app não são registradas".
- Sequência atual, recorde, total de dias de estudo e "Estudo interrompido em <data>", quando for o caso.
- Status do caderno, próxima revisão e, se houver, o aviso de revisões pendentes (lição nova ou editada).
- PDF e EPUB com as mesmas informações na mesma ordem (montagem única em caderno-conteudo.js).
- Deixar espaço previsto para o calendário (Prompt 9) e para a identificação e os avisos dos arquivos (Prompt 10).

## 5. Ao abrir o Caderno no app
- Na lista "Cadernos abertos" da tela Revisar (e onde mais o Caderno for aberto): "Hoje você precisa revisar X lições", com as atrasadas incluídas (por exemplo, "3 lições para revisar hoje, 1 delas atrasada"), ou "Hoje não tem nada para revisar".
- Sequência ao vivo, calculada com a data de hoje (não com a data de geração do arquivo), recorde e status.

## 6. Textos e documentação
- Textos nos 8 idiomas de IDIOMAS_INTERFACE. Contagens de lições com as chaves do Prompt 7 ('{n} lições' e '1 lição'); texto novo com número usa marcador e traduzirModelo.
- Marcar no PLANO-DE-MELHORIAS.md os itens de P9 desta etapa.
- Atualizar docs/FORMATO-CADERNO.md (campos, cálculos e metadados), docs/FORMATO-EPUB.md, docs/ARQUITETURA.md e o CHANGELOG com a versão nova.

## 7. Testes
`diasEstudo`, `ultimaRevisao` e `horaCriacao` válidos e inválidos, criação registrando o dia, sem duplicar, sequência (hoje, ontem, interrompida, virada de mês e de ano), recorde, total, "interrompido em", status nos textos definidos, situação (data de revisão anterior, igual e posterior a hoje), pendentes ao acrescentar e ao editar, datas por extenso nos 8 idiomas, metadados antes do sumário no PDF e no EPUB com as mesmas informações, mensagem ao abrir (sem revisões, com revisões, com atrasadas), ida e volta JSON → PDF/EPUB → reabrir com o Caderno idêntico, EPUBCheck sem erros.

## Validação
`npm run check`. Conferir o PDF e o EPUB no navegador e num leitor de EPUB.

## Git
- Branch: `feat/caderno-painel-estudo`. Se o diff ficar grande, entregar em dois PRs: dados e cálculos (seções 2 e 3), depois metadados no PDF, no EPUB e no app (seções 4 e 5), cada um com a versão nova.
- Commit: `feat: add study streak and status panel to notebooks`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Campos novos, cálculos, metadados, mensagens, arquivos, testes e limitações.
```
