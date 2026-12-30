# PROMPT 4c — O arquivo `.shn`: Caderno, imagens e progresso num arquivo só

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em três partes, uma por PR.

## Objetivo

A pessoa salva o Caderno com as imagens e o progresso num arquivo próprio, confere o que há nele antes de abrir e sabe o que vai em cada formato antes de baixar.

## Estado atual

- O Caderno v1 é um JSON com teto de 20 MB (`MAX_NOTEBOOK_SIZE`), e a única imagem que guarda é a de capa, em `data:`.
- O PDF e o EPUB "completos" levam a cópia do JSON com a soma SHA-256 (`js/study/notebook-copy.js`). O painel de download está em `js/ui/notebookDownload.js`.
- O progresso avulso é o Marcador, em `.json` (`js/study/progress.js`).
- O `fflate` já gera e lê o EPUB. Os leitores e validadores ficam em `js/contracts/`, `js/files/` e `js/study/`. A recuperação do EPUB já recusa, pelo tamanho declarado, uma entrada grande demais ou repetida, antes de descompactar (`recoveryReader`, em `js/epub/notebook-recovery.js`).
- As marcas de cada item, as etapas e as datas já estão dentro do Caderno (`conteudo.progresso` e cada conteúdo). A posição da sessão de estudo só existe no Marcador.
- Nenhuma tela permite escolher a capa: ela só chega por um arquivo que já a tem.
- Um PDF ou EPUB leve abre à espera do JSON do mesmo Caderno, e o calendário e a fila do dia avisam que ele está fora (`js/study/open-notebooks.js`).
- "Este arquivo guarda o Caderno" está escrito duas vezes: `KEEPS_NOTEBOOK` (`js/ui/notebookDownload.js`) e `savesChanges` (`js/study/manage-download.js`). A lista de formatos aceitos ao abrir um Caderno se repete em `MenuScreen.js`, `homeActions.js`, `notebookActions/append.js` e `content/add.js`.
- O [desenho do contêiner](../decisoes/13-formato-shn.md#avaliação-18122026) foi avaliado, e as questões S1 a S7 estão respondidas.

## Pré-condições e dependências

Depende dos Prompts 4 e 4b. Demo aprovada do painel de salvar, do resumo e da conferência do arquivo antes do código das partes 2 e 3.

## Decisões

Valem 13, 33, 61(b), 70, 81(a), 97, 100(a, b, l, o) e 102:

- o `.shn` e o JSON convivem, inclusive o Marcador em `.json`; o app recomenda o `.shn` quando há imagens (102);
- o JSON é recusado para um Caderno com imagens além da capa, com a oferta do `.shn`, do PDF e do EPUB (97d e 110a). Hoje não há outras imagens: a recusa, o aviso e o ponta a ponta dela entram no primeiro prompt que as guardar;
- o PDF e o EPUB passam a levar só o conteúdo (97e), e os completos já baixados abrem até a 4.0.0;
- o `.shn` criado na versão 3 só abre na 4.0.0 se já estiver no formato final; senão, o app avisa antes (97c).

Decididas no quadro da parte 1 (Decisão 109): os limites, os nomes do manifesto, o progresso junto de cada item, a posição da sessão só no Marcador e os campos da 100(l) só reservados. Ver o [formato](../../docs/FORMATO-SHN.md).

Decididas no quadro da parte 2 (Decisão 110), com a [demo](../planejamento/saidas/telas/shn-salvar-e-abrir-demo.png) aprovada: o JSON guarda só a imagem da capa; os completos deixam de ser gerados; o `.shn` em destaque, com o JSON logo abaixo; o ZIP com o `.shn`, o PDF e o EPUB; o avulso também em `.shn`.

## Partes

1. **Contrato e contêiner, sem tela (feita, 3.54.0).** `js/contracts/shn.js` e `js/files/shn.js`, com os limites medidos.
2. **Salvar e abrir**, em dois PRs:
   - **2a. O Caderno (feita, 3.55.0).** O painel de download, o resumo de exportação (12.4), o ZIP e a abertura nos mesmos lugares do JSON.
   - **2b. O avulso e o fim dos completos.** O `.shn` em "Salvar avulso" e em "Abrir conteúdo salvo". Saem os botões "PDF completo" e "EPUB completo" e o modo completo dos geradores; a leitura dos completos já baixados fica, com um auxiliar de teste que os cria.
3. **Conferir e recriar.** "Verificar arquivo" (12.2) e a recriação de um `.shn` a partir do PDF e do EPUB, com a lista das perdas.

## Requisitos

### Contêiner

- **Decidido:** ZIP com a extensão `.shn` e, dentro:
  - `mimetype` primeiro e sem compressão, conferido antes de ler o resto (97g);
  - `manifest.json`, com formato, versão, id e `versaoConteudo` do Caderno e a lista dos arquivos com tamanho e SHA-256;
  - `caderno.json`, com o mesmo Caderno e as imagens trocadas por referência;
  - `imagens/`, com cada imagem uma vez só, com o nome pela soma;
  - o progresso de cada item, no lugar decidido no quadro da parte 1.
- **Decidido:** um conteúdo avulso também pode ser `.shn`, com o pacote no lugar do Caderno.
- **Decidido (100a):** nome interno neutro. O nome original da imagem não vai para nenhum arquivo que o app gera.
- **Decidido (100l):** entram no plano do contrato o id estável de cada item estudável, a imagem com descrição, pista e resposta, as respostas alternativas, a dica de memória, os pares que a pessoa confunde, os resultados separados de significado e escrita, a unidade da revisão e o estado de agendamento de cada item. Ficam fora os parâmetros do FSRS, as estatísticas calculadas e os dados de diagramas e mapas.
- **Decidido:** a validação recusa, com o motivo e sem abrir nada pela metade: `mimetype` errado, manifesto ausente, arquivo a mais ou a menos, soma diferente, caminho fora da pasta, nome repetido, tipo não permitido e tamanho descompactado acima do limite, este último antes de descompactar tudo. Partir da conferência que a recuperação do EPUB já faz, numa função comum, sem mudar o que ela recusa.

### Salvar e resumo de exportação

- **Decidido (102):** com imagens, o `.shn` vem em destaque e o JSON diz por que não serve. Sem imagens, os dois são oferecidos.
- **Decidido (12.4):** antes de baixar, cada formato mostra o que vai e o que fica de fora (progresso, imagens, Notas e notas) e se o arquivo pode voltar a ser Caderno. O texto sai de uma função pura, a mesma para todos os formatos.
- **Decidido:** salvar em `.shn` conta como download do Caderno para a versão nova (`newNotebookVersion`, uma vez) e para a linha de estado, também no Gerenciar e depois da fila do dia e da sessão de erros. A regra de quais arquivos guardam o Caderno passa a ser uma só.
- **Decidido:** o `.shn` abre em todo lugar que abre o JSON do Caderno, por uma lista única de formatos aceitos. Ele também completa um PDF ou EPUB leve à espera do JSON, e os textos desse aviso passam a citar os dois.
- **Da parte 1:** traduzir as mensagens de `SHN_MESSAGES`, mostrar que o app está trabalhando enquanto salva (até 9 s num processador lento) e avisar que o `.shn` da versão 3 não abre na 4.0.0 (97a, c).
- **Analisar e propor no plano:** o que "Baixar tudo (ZIP)" leva quando o Caderno tem imagens.

### Verificar arquivo e recriar

- **Decidido (12.2):** a conferência mostra tipo, versão, integridade, contagens, o que dá para recuperar e os limites, para `.shn`, JSON, PDF e EPUB, sem incorporar nada. Reaproveita os leitores e validadores que já existem.
- **Decidido (97f):** recriar a partir do EPUB traz as imagens iguais; do PDF, o texto e as imagens possivelmente recomprimidas. A lista exata das perdas aparece antes de abrir.

### Parar e perguntar

Qualquer mudança incompatível no Caderno v1; biblioteca nova; um limite medido que não atenda a um Caderno com imagens realista.

## Contratos e fluxos

- Ida e volta: um Caderno com imagens e progresso, salvo e reaberto, é igual em dados, imagens e progresso, campo a campo.
- O JSON de um Caderno sem imagens continua igual ao de hoje.
- Cancelar, arquivo grande demais e falta de memória não mudam o Caderno aberto.
- No iPhone e no iPad, o seletor não filtra extensão desconhecida: o `accept` leva também o tipo genérico, e o app decide pelo conteúdo.
- Uma versão mais nova do formato é recusada com a orientação de atualizar.

## Privacidade e acessibilidade

Tudo acontece no navegador, sem envio. O resumo diz quando o arquivo leva progresso, notas ou imagens. Erros anunciados e com foco, tabela do resumo legível pelo leitor de tela, 320 px, 8 idiomas.

## Testes e aceite

- **Contêiner:** cada recusa da lista acima com um arquivo criado de propósito; imagem repetida guardada uma vez; imagem sem uso não vai; limites no valor exato e um acima.
- **Ida e volta:** todos os tipos de Caderno, com e sem imagem de capa, com Nota, notas, etiquetas, campos e progresso. Apagar ou alterar cada tipo de dado faz a comparação falhar.
- **Compatibilidade:** JSON, PDF e EPUB atuais, completos e leves, continuam abrindo. Um PDF leve à espera é completado pelo `.shn` do mesmo Caderno, e um `.shn` de outra versão entra na comparação de cópias, como o JSON.
- **Ponta a ponta com axe:** salvar em `.shn`, conferir, reabrir e continuar a revisão.
- **Desempenho:** tempo e memória com o maior Caderno permitido, no computador e com o perfil de celular do navegador.
- `npm run epubcheck` na parte 2 e na 3.

## Documentação

`docs/FORMATO-SHN.md` novo, com a matriz de preservação, os outros `FORMATO-*` afetados, as páginas de [salvar](../../docs/funcionalidades/notebook-save.md), [abrir](../../docs/funcionalidades/notebook-open.md), [recuperar](../../docs/funcionalidades/notebook-recovery.md) e [Marcador](../../docs/funcionalidades/bookmark.md), ARQUITETURA e CHANGELOG. O roteiro de leitura das instruções ganha o formato novo.

## Rastreabilidade

ID novo das Decisões 97, 100(l) e [102](../../DECISOES.md); fecha 12.2, 12.4 e a [questão 13](../decisoes/13-formato-shn.md). O formato final é do Prompt 31. Critério da revisão de qualidade (Decisão 94): separar contrato, telas e recuperação, com recusa provada de arquivo alterado. Ajustado no ciclo 05 do Prompt 4b (29/12/2026).

## Encerramento

- Branches `feat/shn-container`, `feat/shn-save-and-open`, `feat/shn-content-and-light-files` e `feat/shn-verify-and-rebuild`; commits `feat: …` com o mesmo assunto.
- Agente de documentação: medido na parte 2a ([resultado](../planejamento/saidas/04a-agente-de-documentacao.md#prompt-4c-parte-2)). O dono decidiu retirar (Decisão 111), e nada falta medir. Depois do merge da parte 3, o ciclo 05 e o Prompt 4d.
