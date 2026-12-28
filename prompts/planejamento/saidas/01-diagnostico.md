# 01 — Diagnóstico: auditoria geral do SkillHNotes

Saída do planejamento 01 ([../01-auditoria-e-diagnostico.md](https://github.com/Joshpcbrrj/projeto-palavras/blob/6dd2c881285167c6b5422c569ccbdf30f3bfd561/prompts/planejamento/01-auditoria-e-diagnostico.md)). É o relatório da auditoria geral feita em 10/12/2026, só leitura, a partir do pacote de auditoria (Prompts 00 a 07), na versão 3.24.12. O texto abaixo é o relatório entregue ao dono do projeto, sem mudanças. As decisões tomadas a partir dele estão em [02-decisoes.md](02-decisoes.md) e no [DECISOES.md](../../../DECISOES.md) (Decisões 49 a 63).

**Correções feitas depois da entrega**

- **N7 (tailandês e laosiano):** o relatório supôs que a linha em laosiano do exemplo do Notion fosse a mesma letra escrita no alfabeto laosiano. Não é: ela usa as palavras do laosiano (ຂ້ອຍ, _khoy_, "eu"; ເຈົ້າ, _chao_, "você"), enquanto a romanização usa as do tailandês ("chan" e "ter"). O laosiano é uma **tradução**. Ver a Decisão 59.
- **N10 (discografia):** a seção estava cortada no Notion, e o dono do projeto mandou a imagem depois. Ver a Decisão 56.
- **Notação:** [F] é fato confirmado, [I] é conclusão a partir das evidências e [R] é recomendação.

**Como ler:** **[F]** é fato confirmado (no código, no Git ou numa fonte aberta), **[I]** é conclusão minha a partir das evidências e **[R]** é recomendação.

**Este relatório não está completo em três pontos:**

- **Prompts lidos por inteiro:** li palavra por palavra 8 dos 76 pendentes (14, 15, 16, 43, 46, 47, 54 e 65), os 5 do planejamento, o `prompts/README.md`, o `CLAUDE.md` e o `DECISOES.md`. Dos outros 68, li o escopo, conferi a presença das seções do contrato e procurei no código as funções que eles citam. A classificação deles é sólida quanto à situação no código e mais fraca quanto à redação. Ler o resto cabe na próxima etapa, por faixa.
- **Navegador:** não abri o app. Interface, responsividade e acessibilidade foram avaliadas só pelo código.
- **Extensões:** não existe código de extensão, então não há o que auditar nelas além do plano.

## A. Resumo executivo

**Situação geral**

- **[F]** O app é um PWA estático, na versão 3.24.12.
- **[F]** `npm run check` passa: lint e formatação sem erros, **1213 testes passando em 67 arquivos**, em cerca de 51 s.
- **[F]** O código não muda desde 05/12 (versão 3.24.0, Prompt 13). Desde então saíram 12 versões, todas de documentação, algumas com pequenas correções.
- **[F]** O repositório não tem nenhum código de extensão. Chrome, Edge e Firefox existem só como plano (Prompts 56 a 63). O Prompt 01 do pacote diz que o ecossistema "compreende" as extensões; isso não corresponde ao estado real.

**Principais descobertas**

1. **[F] A fila tem 76 prompts pendentes, não 89.** O 89 é o último número.
2. **[F] A página de novas ideias do Notion foi editada hoje (10/12).** Ela traz ideias que não estão na cópia de 07/12 guardada no repositório:
   - revisão configurável por Caderno;
   - funcionamento sem internet;
   - editor Markdown;
   - Caderno de Matemática, com LaTeX e calculadora;
   - notas pessoais no fim do Caderno;
   - biblioteca de vários Cadernos num único JSON;
   - dois Cadernos abertos lado a lado;
   - tailandês e laosiano;
   - Caderno de discografias. Esta seção está cortada no Notion: só há uma imagem.
3. **[F] Algumas dessas ideias contradizem regras em vigor:**
   - **Compatibilidade:** a página pede para preservar os Cadernos existentes. As Decisões 5 e 24 e o Prompt 47 fazem os Cadernos da versão 3 deixarem de abrir na 4.0.0.
   - **Funcionamento sem internet:** o `CLAUDE.md` proíbe prometer uso offline.
   - **Outra escala de revisão:** o `CLAUDE.md` manda não criar outra escada.
   - **Biblioteca em um JSON:** a Decisão 44 diz que cada Caderno é um arquivo.
   - **Nome da versão:** a página fala em "SkillHNotes V1.0"; o plano lança a 4.0.0.
4. **[F] Este pacote já foi incorporado ao repositório.** A rodada `prompts/planejamento/` (PR #59, versão 3.24.12) já absorveu os Prompts 00 a 07. Esta auditoria cobre o planejamento 01 e vai além dele. Rodar os dois seria trabalho em dobro.
5. **[F] O planejamento está bem documentado, mas a implementação está parada.** Contrato de execução, decisões registradas e critérios de conclusão são fortes. Nos últimos 5 dias, porém, foram 12 PRs de documentação seguidos e nenhuma funcionalidade nova.

**Problemas mais relevantes**

- O Prompt 46 cita o prompt errado como par na branch de lançamento.
- O Prompt 43 (redesign) não usa o documento de identidade visual.
- O contrato dos formatos (Prompt 65) vem depois da extensão publicada (59) e do formato final (46).
- O Notion está desatualizado: a lista de conferência ainda diz "LLBY" e aponta para um arquivo renomeado.
- O comentário do `sw.js` diz "online-first", mas o código serve os arquivos do próprio site primeiro do cache.

**Recomendações prioritárias**

1. **[R]** Usar este relatório como resultado do planejamento 01, gravado em `saidas/01-diagnostico.md` com a sua autorização, em vez de rodar o 01 de novo.
2. **[R]** Antes de qualquer código, rodar o planejamento 02 com a lista ampliada de conflitos (seção D).
3. **[R]** Fazer agora um PR pequeno de correções de documentação (D01) e a mudança do README (D02).
4. **[R]** Antecipar o contrato dos formatos (65) para antes do Prompt 46. Com ele, a conversão do Caderno v1 para v2 fica barata, o que resolve o conflito de compatibilidade.
5. **[R]** Voltar a entregar código logo, começando pela base de qualidade (15) e pelas primeiras etapas E01 a E03.

## B. Inventário técnico

| Área                       | Situação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Arquitetura**            | **[F]** ES modules sem etapa de build. O Vite serve só no desenvolvimento e o Vitest com jsdom roda os testes. Pastas: `js/` (core, screens, study, pdf, epub, audio, text, services, ui), cerca de 28 mil linhas somando js e css. Não há backend nem conta.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Pontos de concentração** | **[F]** `js/services/i18n.js` tem 7532 linhas. `StudyScreen.js` tem 1675, `TextScreen.js` 1439 e `ReviewScreen.js` 1172. O Prompt 15 trata disso.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Persistência**           | **[F]** Nada fica salvo no navegador. `storage.js` só apaga chaves antigas do localStorage. As preferências ficam em memória. O estado do estudo existe só nos arquivos que a pessoa baixa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Formatos**               | **[F]** Pacote embutido no PDF e no EPUB, progresso em JSON e Caderno v1, com marcador `aprendendo-palavras:caderno:v1`. `js/pdf/legacy.js` ainda lê formatos antigos e é usado por `pdf/importer.js`; o Prompt 47 o remove.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Bibliotecas externas**   | **[F]** jsPDF 4.2.1, pdf.js 2.16.105, fflate 0.8.3, kokoro-js 1.2.1 e lamejs 1.2.7, todas com versão fixa no objeto `CDN`. A Content-Security-Policy tem hash, `wasm-unsafe-eval` (para o Kokoro) e `style-src 'unsafe-inline'`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Idiomas**                | **[F]** 12 idiomas de material e 8 de interface. O Kokoro (MP3) funciona só em inglês.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Aplicação Web**          | **[F]** Modos Palavras, Frases e Texto; leitor com shadowing; escuta ativa; ditado e quiz; PDF e EPUB, com exportação e reabertura; progresso em JSON; Caderno (criar, converter, incrementar e editar lições, painel, calendário, cópia embutida com soma de verificação, recuperação); MP3 com Kokoro; tradução nativa opcional. Tudo isso foi lido no código e coberto por testes, mas não visto funcionando no navegador.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **PWA**                    | **[F]** `manifest.json` ainda com o nome "Aprendendo Palavras" e `id: "./"`, sem `shortcuts`, `file_handlers` ou `screenshots`.<br>**[F]** O `sw.js` busca primeiro no cache os arquivos do site e tem um retorno para `index.html` na navegação. As bibliotecas da CDN também vêm primeiro do cache, e jsPDF, pdf.js e fflate são guardadas já na instalação. O `skipWaiting()` roda na instalação, então uma versão nova assume no meio da sessão (o Prompt 54 corrige).<br>**[I]** Depois de instalado, o app já abre e gera PDF e EPUB sem rede. Sem rede não há: as vozes online, o modelo do Kokoro (vem do huggingface) e a tradução, que depende do navegador.<br>**[F] Risco do rebrand:** a ativação só apaga caches que começam com `aprendendo-palavras`. Se o nome do cache mudar sem cuidado, os caches antigos ficam esquecidos no aparelho. O Prompt 46 não cita isso. |
| **Extensões**              | **[F]** Nenhum código, nenhum `manifest_version`, nenhum `js/platform/`. Existem só o plano (`PLANO-EXTENSOES.md`) e os Prompts 56 a 63.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Testes e CI**            | **[F]** 1213 testes. A CI roda em Node 22 e 24, com lint, formatação e cobertura mínima de 95%. O Codecov só recebe a cobertura em push na `main`.<br>**[F]** Faltam testes de ponta a ponta, CodeQL e EPUBCheck na CI (Prompts 17 e 18). `npm run check` não roda a cobertura (Prompt 15). 62% do tempo dos testes vai em criar o jsdom.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Documentação**           | **[F]** `docs/ARQUITETURA.md` e quatro `FORMATO-*.md`, atualizados.<br>**[I]** `docs/ROADMAP.md` parece desatualizado: o trecho que li descreve o app antes do Caderno.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Git**                    | **[F]** Árvore limpa, sem nada guardado no stash. A branch atual, `docs/planejamento-incorpora-auditoria-geral`, já foi mesclada e a remota foi apagada.<br>**[F]** A `main` local está igual à `origin/main` (`9a012b1`) segundo o último fetch. Não fiz fetch, então não comparei com o GitHub de hoje.<br>**[F]** A branch `docs/ideias-e-controle-do-estudo` tem 2 commits que não estão na `main` (README e Prompt 50); parecem versões repetidas de commits já mesclados.<br>**[F]** Fora do Git ficam `RESUMO-DA-CONVERSA.*`, `SKILLHNOTES-GUIA-DO-PLANO.*`, `.amostras/` e `coverage/`.                                                                                                                                                                                                                                                                                        |
| **Dívidas técnicas**       | Concentração no i18n e nas telas; leitura de formatos antigos; troca de versão do service worker; nome antigo em 98 ocorrências do i18n, 13 do restante de js, 7 do index.html, 3 do sw.js, 34 dos testes e 21 dos docs.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

## C. Planejamento × implementação

| Item                                                                                 | Situação                                                                                                                                                         |
| ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caderno: criar, incrementar, editar, painel, calendário, cópia embutida, recuperação | Implementada, não validada no navegador (100% coberta por testes)                                                                                                |
| Repetição espaçada com a escada fixa                                                 | Implementada (`calcularProximaRevisao`, `ETAPAS_REVISAO`)                                                                                                        |
| Escuta ativa, shadowing, ditado, quiz                                                | Implementada                                                                                                                                                     |
| Captura de palavra no leitor, com a frase                                            | Implementada. A captura de expressões de várias palavras (88) é **parcial**                                                                                      |
| Palavras repetidas (14), `novaVersaoCaderno` (20), `renomearCaderno` (24)            | Planejada, nada no código                                                                                                                                        |
| Fonética e kana (27 a 29)                                                            | Planejada (`fonetica` e `leituraKana` não existem)                                                                                                               |
| Letras `.lrc`, materiais com origem, coleções                                        | Planejada                                                                                                                                                        |
| Funcionamento sem internet                                                           | Na prática já funciona para a casca do app, **sem promessa e sem teste**. A documentação diz o contrário                                                         |
| Extensões                                                                            | Planejada (56 a 63)                                                                                                                                              |
| Modalidades, notas, Markdown, LaTeX, biblioteca, lado a lado, tailandês, discografia | Só no Notion (10/12), sem prompt                                                                                                                                 |
| Desatualizado                                                                        | O Notion (página do plano e lista de conferência); a Decisão 34(c) cita números antigos ("Prompt 50/51", hoje 57/59); o comentário do `sw.js`; `docs/ROADMAP.md` |

## D. Conflitos e decisões pendentes

Os itens C2 a C10 vêm de `CONFLITOS-E-SOBREPOSICOES.md` e ainda não foram decididos. Os itens N são novos, todos da página do Notion de 10/12.

| #           | Conflito e evidência                                                                                                                                                               | Alternativas                                                                                                                     | Impacto                                                   | Recomendação                                                                                                                                                            |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **C2**      | Caderno para qualquer finalidade (gastos, diário) × Decisão 37 ("cada funcionalidade precisa ajudar a aprender")                                                                   | (a) só estudo; (b) meio-termo: modalidades que servem ao estudo; (c) caderno geral                                               | Define tudo o que vem depois                              | **(b)**. Matemática, música para praticar e poesia para decorar entram. "Gastos" fica de fora                                                                           |
| **C3**      | Notion: preservar os Cadernos existentes × Decisões 5 e 24 e Prompt 47: os v1 deixam de abrir                                                                                      | (a) manter a regra; (b) uma conversão pura de v1 para v2 na 4.0.0, usando o registro de migrações do Prompt 65                   | Quem criou Cadernos desde a 3.23.0 perde a reabertura     | **(b)**, com o 65 antes do 46. Custa uma função pura e os arquivos de referência. O material avulso continua sem migração                                               |
| **C9 e N0** | "SkillHNotes V1.0" × 4.0.0 (Decisões 21 e 34)                                                                                                                                      | (a) número técnico 4.0.0, apresentado como "SkillHNotes 1.0"; (b) voltar para 1.0.0                                              | (b) quebra a ordem do CHANGELOG e do aviso de versão nova | **(a)**: a entrada do CHANGELOG fica "4.0.0 — SkillHNotes 1.0"                                                                                                          |
| **C10**     | Quem acompanha quem: Notion × repositório                                                                                                                                          | O Notion vira espelho do repositório, ou continua sendo onde a visão nasce                                                       | A cópia de 07/12 já está velha                            | O repositório decide. O Notion recebe uma atualização a cada ciclo, só com sua autorização                                                                              |
| **N1**      | Revisão configurável por Caderno (escada automática, intervalo fixo de 1 a 360 dias, ou sem revisão) × `CLAUDE.md` ("não criar outra escada") e FSRS (Decisão A5, Prompts 69 e 70) | Juntar tudo num campo opcional de modo de revisão por Caderno                                                                    | Atinge os Prompts 20, 22, 67, 70, 74 e 83                 | Aprovar como **uma** decisão. A escada continua o padrão e intacta. O FSRS vira um modo a mais, se a prova de conceito aprovar                                          |
| **N2**      | App instalado sem internet × `CLAUDE.md` ("não prometer offline")                                                                                                                  | (a) manter; (b) prometer "funciona sem rede depois de instalado", com os limites escritos e um teste de ponta a ponta sem rede   | Atinge os Prompts 18 e 54 e a documentação                | **(b)**. O código já faz quase tudo; falta testar e dizer claramente os limites                                                                                         |
| **N3**      | Biblioteca com até 5 Cadernos num JSON × Decisão 44 (um arquivo por Caderno) e D5                                                                                                  | (a) JSON-contêiner; (b) "Biblioteca" como ZIP com os Cadernos individuais dentro, abertos juntos                                 | (a) se o arquivo quebra, perdem-se cinco Cadernos         | **(b)**: reaproveita o ZIP que já existe e mantém um arquivo por Caderno                                                                                                |
| **N4**      | Editor Markdown, blocos e subpáginas × regra do HTML seguro (`dom.js`) e PDF desenhado pelo jsPDF                                                                                  | Começar por um pedaço pequeno de Markdown, renderizado por uma função própria; ou usar uma biblioteca da CDN mais um sanitizador | Mostrar Markdown no PDF dá trabalho; no EPUB é simples    | Primeiro as **notas** (N5), com Markdown simples. O editor completo e os blocos ficam no horizonte                                                                      |
| **N5**      | Notas no fim do Caderno, com contador de edições e data da última edição                                                                                                           | Campo opcional `notas` (o v1 aceita campo opcional)                                                                              | Baixo                                                     | **Aprovar.** Combina com o formato atual. A edição de uma nota conta como dia de estudo? Decisão sua                                                                    |
| **N6**      | Matemática (LaTeX e calculadora)                                                                                                                                                   | Precisa do KaTeX pela CDN e da CSP atualizada. No PDF, a fórmula vira imagem (`raster.js` já faz isso com texto)                 | Médio a alto                                              | Horizonte, depois das modalidades                                                                                                                                       |
| **N7**      | Tailandês e laosiano × Decisão 41 (forma latina em cima)                                                                                                                           | A forma latina viria só da pessoa (romanização calculada não é confiável: o tailandês não separa palavras)                       | Baixo, se entrar no Prompt 38                             | Entrar no 38 só com a romanização trazida pela pessoa. No exemplo do Notion, o laosiano é a mesma letra escrita no alfabeto laosiano, não uma tradução; vale esclarecer |
| **N8**      | Novas referências para o README × Decisão 46 ("lista fechada", sem trechos de letras)                                                                                              | Reabrir a lista, ou guardar para depois                                                                                          | Prompt 50                                                 | Decisão sua. A página traz trechos de letras, o que a Decisão 46 proíbe                                                                                                 |
| **N9**      | Prompt 16 (renomear todos os identificadores) × visão 02, §2 ("não renomear indiscriminadamente os elementos internos")                                                            | Confirmar ou rever a Decisão 34(d)                                                                                               | Prompt 16                                                 | Confirmar o 16. Ele é uma convenção do código, não uma consequência do rebrand                                                                                          |
| **N10**     | Discografia                                                                                                                                                                        | —                                                                                                                                | —                                                         | A seção está cortada no Notion: só há a imagem `Screenshot_4.png`, que não li. **Não deu para avaliar**                                                                 |
| **C4 a C8** | Imagens por URL, histórico de atividade, mídias dentro do Caderno, música (partituras e metrônomo), marcação "Difícil"                                                             | Como está em `CONFLITOS-E-SOBREPOSICOES.md`                                                                                      | —                                                         | Imagens só do aparelho; nada de histórico salvo; mídias no horizonte; música depois das modalidades; trocar "Difícil" por "Revisar" ou uma etiqueta livre               |

**Mais duas contradições no próprio pacote 00 a 07:**

- O Prompt 05 pede, na seção 4, para atualizar o Notion e, na seção 7, proíbe alterá-lo. Segui a proibição: o Notion não foi alterado.
- O Prompt 07 manda usar "as classificações definidas no Prompt 04", mas o Prompt 04 não traz essa lista. Ela só aparece no Prompt 07, e o Prompt 04 acaba cortado na seção 6.

## E. Auditoria dos prompts

**Contagem**

| Medida                                      | Valor                                                                                                         |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Quantidade dita na documentação e no pacote | "89"                                                                                                          |
| Itens na lista de conferência do Notion     | 76 (14 a 89)                                                                                                  |
| Arquivos pendentes em `prompts/`            | **76**, sem lacunas e sem números repetidos                                                                   |
| Feitos (`prompts/feitos/`)                  | 14 (00 a 13). Total numerado: 90                                                                              |
| Planejamento                                | 5, mais 3 originais do Notion guardados como contexto, mais `nomes.md` (só o cabeçalho da tabela)             |
| Série E                                     | 0 (nasce no planejamento 04)                                                                                  |
| Completos                                   | 76                                                                                                            |
| Inacessíveis                                | 0                                                                                                             |
| Formato incompleto                          | 51 e 70, sem a linha "Tarefa:"                                                                                |
| Identificação inconsistente                 | O item 46 da lista do Notion ainda diz "LLBY" e aponta para `46-rebrand-para-llby-...md`, que não existe mais |

**Conclusão:** "89" é o último número. Há **76 pendentes**. A lista do `prompts/README.md`, os arquivos e a lista do Notion batem em quantidade.

**Qualidade geral [F]:** todos os 76 têm Escopo, Contexto, as decisões citadas, Validação, Git e Relatório final. Os 8 que li por inteiro são muito bons: citam arquivos e funções reais, cobrem os dois lados de cada condição, têm paradas para aprovação e um "Fica para depois". O ponto fraco é que todos foram escritos **antes** da nova visão e antes das ideias de 10/12.

**Avaliação individual.** Na coluna "Código": "Nada" significa que a funcionalidade não existe; "Parcial", que existe em parte.

| Nº      | Código                                                                | Classificação                                              | Justificativa                                                                                                                                                         |
| ------- | --------------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 14      | Nada (`palavrasRepetidas` não existe; `chaveItem` existe)             | Manter (pode ir para depois do 16)                         | Cria código novo em português que o 16 vai renomear                                                                                                                   |
| 15      | —                                                                     | **Dividir e aguardar decisão (§7)**                        | Mistura i18n, diálogos, lógica das telas, testes e Husky, além de um aviso visível (vai contra a Decisão 16). O aviso "Cadernos não reabrem na 4.0.0" depende do C3   |
| 16      | —                                                                     | Manter (confirmar o N9)                                    | Troca mecânica que evita renomear tudo de novo depois                                                                                                                 |
| 17      | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 18      | Nada                                                                  | Manter. Incluir o teste sem rede, se o N2 for aprovado     | —                                                                                                                                                                     |
| 19      | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 20      | Nada (`novaVersaoCaderno` não existe)                                 | **Revisar, depois do N1**                                  | As funções puras já devem prever o modo de revisão por Caderno                                                                                                        |
| 21      | —                                                                     | Manter (rever se o N3 for aprovado)                        | —                                                                                                                                                                     |
| 22      | —                                                                     | Manter                                                     | —                                                                                                                                                                     |
| 23      | pdf.js 2.16 confirmado                                                | Manter                                                     | —                                                                                                                                                                     |
| 24      | Nada (`renomearCaderno` não existe)                                   | Manter. Prever notas e modalidade na lista única de campos | —                                                                                                                                                                     |
| 25, 26  | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 27 a 29 | Nada                                                                  | Manter                                                     | Atenção ao peso dos dicionários no cache e no pacote da extensão                                                                                                      |
| 30      | Nada                                                                  | Manter, prioridade baixa                                   | Complementar                                                                                                                                                          |
| 31      | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 32, 33  | Legendas já são limpas (`subtitles.js`); escolher o trecho não existe | Manter                                                     | O 33 depende do 25 e do 26                                                                                                                                            |
| 34 a 36 | Nada                                                                  | **Aguardar decisão (C2/N1), depois revisar**               | Uma lista fechada de "origens" pode duplicar o futuro sistema de modalidades e campos por tipo                                                                        |
| 37      | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 38      | Nada                                                                  | **Revisar**                                                | Juntar o tailandês e o laosiano (N7)                                                                                                                                  |
| 39      | Nada                                                                  | **Revisar**                                                | Generalizar as camadas (original, forma latina e N traduções), como no exemplo tailandês do Notion                                                                    |
| 40      | Nada                                                                  | Manter                                                     | Complementar                                                                                                                                                          |
| 41, 42  | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 43      | —                                                                     | **Revisar**                                                | Não cita `04-identidade-visual.md` nem a direção do planejamento 03; precisa também das telas de modalidade e de notas                                                |
| 44, 45  | —                                                                     | Manter                                                     | —                                                                                                                                                                     |
| 46      | —                                                                     | **Revisar e aguardar decisão (C3/C9)**                     | Corrigir "Este prompt e o 43" para "o 47"; incluir a limpeza dos caches antigos `aprendendo-palavras-*` do `sw.js`; depende do modelo de dados do `PLANO-EVOLUCAO.md` |
| 47      | `legacy.js` em uso                                                    | **Aguardar decisão (C3)**                                  | Se a recomendação (b) for aprovada, o Caderno v1 passa a ser convertido em vez de recusado                                                                            |
| 48, 49  | —                                                                     | Manter                                                     | —                                                                                                                                                                     |
| 50      | —                                                                     | **Revisar e aguardar decisão (N8)**                        | Mais a D02: o README só leva o link para a seção de filosofia                                                                                                         |
| 51 a 53 | —                                                                     | Manter                                                     | —                                                                                                                                                                     |
| 54      | `skipWaiting` na instalação confirmado                                | **Revisar (N2)**                                           | É aqui que entra o "funciona sem rede", se aprovado                                                                                                                   |
| 55      | —                                                                     | Manter                                                     | Incluir a forma "SkillHNotes 1.0" (C9)                                                                                                                                |
| 56 a 63 | Nada (nenhuma extensão)                                               | Manter                                                     | O 61 se relaciona com as notificações do Notion (1.4)                                                                                                                 |
| 64      | —                                                                     | Manter                                                     | —                                                                                                                                                                     |
| 65      | Nada                                                                  | **Reordenar: antes do 46**                                 | O esquema deve congelar o formato final, e a migração resolve o C3. O próprio 65 diz que a extensão pode ficar uma versão atrás, mas hoje ele roda depois do 59       |
| 66      | —                                                                     | Manter (pode subir para logo depois do 16)                 | —                                                                                                                                                                     |
| 67, 68  | Nada                                                                  | Manter                                                     | Com o N1, o histórico precisa registrar o modo de revisão                                                                                                             |
| 69, 70  | Nada                                                                  | **Juntar ao N1**                                           | Uma decisão só para "modo de revisão por Caderno"                                                                                                                     |
| 71, 72  | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 73      | Nada                                                                  | **Revisar, junto com etiquetas e o sumário inteligente**   | —                                                                                                                                                                     |
| 74      | Nada                                                                  | Manter                                                     | Precisa de uma regra para Cadernos sem revisão                                                                                                                        |
| 75      | Nada                                                                  | Manter                                                     | Relaciona-se com os temas de exportação                                                                                                                               |
| 76      | Nada                                                                  | Manter                                                     | É a ideia 18 do Notion                                                                                                                                                |
| 77      | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 78      | Nada                                                                  | Manter                                                     | Fica perto da modalidade Música                                                                                                                                       |
| 79, 80  | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 81      | Nada                                                                  | Manter (rever se o N3 for aprovado)                        | —                                                                                                                                                                     |
| 82      | Nada                                                                  | **Revisar**                                                | Juntar com "duplicar lição" e com a biblioteca (N3)                                                                                                                   |
| 83      | Nada                                                                  | Manter                                                     | Precisa de regra para o intervalo fixo                                                                                                                                |
| 84      | Nada                                                                  | Manter. Incluir as notas                                   | —                                                                                                                                                                     |
| 85, 86  | Nada                                                                  | Manter                                                     | —                                                                                                                                                                     |
| 87      | **Parcial**: a escuta ativa existe                                    | **Juntar, provável encerramento**                          | O próprio prompt prevê só registrar o encerramento                                                                                                                    |
| 88      | **Parcial**: a captura de uma palavra existe                          | Manter                                                     | Amplia para expressões                                                                                                                                                |
| 89      | —                                                                     | Manter                                                     | —                                                                                                                                                                     |

**Resumo:** Manter 54; Revisar 11; Aguardar decisão 5; Reordenar 1; Juntar 3 (69, 70 e 87); Dividir 1 (15); Descartar 0.

## F. Auditoria do fluxo de desenvolvimento

| Fase            | Onde está coberta                                                                      | Lacuna e risco                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Descoberta   | `contexto/` e o Notion                                                                 | A visão mudou depois da cópia (10/12 × 07/12). Não há regra de sincronização (C10)                                                               |
| 2. Auditoria    | Planejamento 01 e este relatório                                                       | Risco de fazer a auditoria duas vezes                                                                                                            |
| 3. Decisões     | `DECISOES.md` (48 decisões, com as alterações registradas) e planejamento 02           | Muitas renumerações (Decisões 34, 38, 40, 41, 43 e 45) e notas de alteração em cadeia dificultam a leitura. Falta um índice de decisões em vigor |
| 4. Planejamento | Fila 14 a 89 mais a Decisão 48                                                         | A fila foi escrita inteira com antecedência e já perdeu validade em parte. A Decisão 48 corrige isso daqui para a frente                         |
| 5. Execução     | Contrato de execução (plano antes de editar, parar e perguntar, escopo, versão por PR) | Bem coberta                                                                                                                                      |
| 6. Validação    | `npm run check`, cobertura de 95% e os Prompts 45, 63 e 89                             | Sem testes de ponta a ponta até o 18. A validação manual se concentra no fim de cada rodada, o que descobre problemas tarde                      |
| 7. Documentação | Regras fortes no `CLAUDE.md`                                                           | Desvio observado: Notion, lista de conferência, `ROADMAP.md`, comentário do `sw.js`, Decisão 34(c)                                               |

**Maturidade [I]:** alta em contrato, registro de decisões e rastreabilidade; média no ciclo de retorno.

**Exemplo concreto [F]:** cada PR só de documentação sobe a versão do `sw.js`. Isso obriga quem tem o app instalado a baixar tudo de novo, embora nenhum arquivo do app tenha mudado. Aconteceu 12 vezes desde 05/12.

**Melhorias recomendadas [R]**

1. Subir a versão do service worker só quando mudar um arquivo de `ARQUIVOS_APP`. Isso muda a Decisão 15 e precisa de decisão sua.
2. Criar um índice "decisões em vigor" no topo do `DECISOES.md`.
3. Fazer uma validação manual curta a cada etapa E, além das grandes no fim das rodadas.
4. Juntar os PRs de documentação em lotes.
5. Não ter mais de uma rodada de planejamento aberta ao mesmo tempo.

## G. Nova sequência de desenvolvimento

Os prompts antigos mantêm o número, para manter a rastreabilidade. Pela Decisão 48, a ordem é a posição na lista, não o número.

**Bloco 0: correções e decisões** (fases 2, 3 e 7)

| ID      | Título                          | Objetivo e escopo                                                                                                                                                                                                                                                                                                                         | Depende de                    | Critério de conclusão                                                          | Origem                                     |
| ------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------ |
| **D01** | Correções de documentação       | Corrigir "o 43" para "o 47" no Prompt 46; incluir a limpeza dos caches antigos no 46; corrigir o comentário "online-first" do `sw.js` para "cache primeiro, sem promessa"; atualizar `ROADMAP.md`; acrescentar uma nota de numeração na Decisão 34(c); dizer o que fazer com a branch `docs/ideias-e-controle-do-estudo`. Só documentação | —                             | `npm run check`; nenhuma referência cruzada errada (conferida com busca)       | Esta auditoria                             |
| **D02** | Filosofia do app fora do README | Mover "De onde vieram as ideias" e "Referências e easter eggs" (com "Na playlist", "Na estante e na tela", "Na fé e nos antigos" e "O seu caderno") para `docs/`, sem mudar o texto. O README fica com um parágrafo curto e o link                                                                                                        | Fazer **antes** do 48 e do 50 | Texto igual ao original (conferir com diff); link funcionando; `npm run check` | Seu pedido de 10/12, Decisão 46, Prompt 50 |
| P01     | Diagnóstico                     | Gravar este relatório em `prompts/planejamento/saidas/01-diagnostico.md`                                                                                                                                                                                                                                                                  | Sua autorização               | Arquivo gravado                                                                | Planejamento 01                            |
| P02     | Decisões                        | C2 a C10 e N1 a N10, uma por vez                                                                                                                                                                                                                                                                                                          | P01                           | Toda linha decidida ou adiada com motivo, em `DECISOES.md`                     | Planejamento 02                            |
| P03     | Arquitetura e modelo de dados   | Modalidade, tipo de lição, notas, modo de revisão, camadas, biblioteca; criar o `PLANO-EVOLUCAO.md`                                                                                                                                                                                                                                       | P02                           | Cada proposta cita a decisão em que se apoia                                   | Planejamento 03                            |
| P04     | Primeiras etapas                | Escrever E01 a E03 e ajustar 15, 20, 43 e 46                                                                                                                                                                                                                                                                                              | P03                           | Grep confirma os caminhos                                                      | Planejamento 04                            |

**Duas escolhas suas na D02:**

- **Nome do arquivo:** recomendo `docs/FILOSOFIA-DO-APP.md`, no padrão dos `FORMATO-*.md`. "Filosofia do app.md", com espaços, funciona, mas o link fica `Filosofia%20do%20app.md`.
- **Idioma:** o Prompt 48 vai mover os docs para `docs/pt-BR/` e criar versões em inglês e espanhol. A tradução dessa seção já está prevista no Prompt 50, que cuida das falas originais e dubladas.

**Bloco A: base técnica** (fase 5)

| Ordem | ID       | Mudança                                         |
| ----- | -------- | ----------------------------------------------- |
| 1     | 15 (1/2) | i18n e diálogos                                 |
| 2     | 15 (2/2) | Lógica fora das telas, cobertura, check e Husky |
| 3     | 17       | —                                               |
| 4     | 18       | Mais o teste sem rede, se o N2 for aprovado     |
| 5     | 16       | —                                               |
| 6     | 66       | Opcional, antecipado                            |

A divisão do 15 usa o padrão "(1/2)" dos títulos, sem letras (Decisão 16). O aviso da Decisão 24 sai do 15 e vai para a decisão do C3.

**Bloco B: Caderno e etapas da nova visão** (fases 4 e 5)

14 → 20 (com o modo de revisão) → **E01** → 21 → 22 → 23 → 24 → 25 → 26 → **E02** → **E03**

| ID      | Objetivo                                                                                        | Origem                  |
| ------- | ----------------------------------------------------------------------------------------------- | ----------------------- |
| **E01** | Modo de revisão por Caderno: escada, intervalo fixo ou nenhum. Campo opcional, só funções puras | N1, Prompts 20, 69 e 70 |
| **E02** | Notas pessoais no fim do Caderno: campo opcional, Markdown simples, app, PDF e EPUB             | N5, N4                  |
| **E03** | Modalidade do Caderno e tipo da lição: campo opcional e a tela de criação                       | C2, visão 02 §3         |

Os três exigem: os dois lados de cada condição testados; PDF e EPUB juntos; ida e volta do JSON idêntica; 8 idiomas. Cada um termina pedindo o ciclo 05.

**Bloco C: idiomas e materiais** (fase 5)

27 → 28 → 29 → 30 → 31 → 32 → 33 → 34 a 36 (revistos depois do E03) → 37 → 38 (com o tailandês, se aprovado) → 39 (camadas generalizadas) → 40 → 41 → 42

**Bloco D: lançamento 4.0.0, apresentado como "SkillHNotes 1.0"** (fases 5 e 6)

43 (com a identidade visual) → 44 → 45 → **65 (antecipado: esquema mais a conversão v1→v2)** → 46 → 47 (ajustado ao C3)

**Bloco E: documentação, guia e instalação** (fase 7)

48 → 49 → 50 → 51 → 52 → 53 → 54 (com o N2) → 55

**Bloco F: extensões**

56 a 63, sem mudança.

**Bloco G: aprendizagem**

64 → 67 → 68 → 70 (junto com o E01) → 71 → 72 → 73 a 86 → 88 → 89. O 69 entra antes do 70, se o FSRS continuar. O 87 é encerrado.

**Horizonte** (sem prompt até o ciclo 05): editor Markdown completo e blocos; subpáginas e links internos; Matemática; biblioteca (N3); dois Cadernos lado a lado; música (cifras, tablaturas, metrônomo); discografia; imagens.

## H. Decisões arquiteturais e funcionais

- **Consolidadas e que continuam valendo:**
  - Decisão 1: o JSON é a fonte dos dados.
  - Decisão 2: a escada de revisão continua como padrão.
  - Decisão 4: PDF e EPUB andam juntos.
  - Decisão 15: versão nova por PR, com o ajuste sugerido.
  - Decisões 22, 23, 29, 32, 37, 41 e 47.
- **A rever:**
  - Decisões 5 e 24 e Prompt 47 (por causa do C3).
  - Decisão 33-A3: a migração começaria já na 4.0.0.
  - Decisão 44 (por causa do N3).
  - Regra de "não prometer offline" (por causa do N2).
  - Regra "não criar outra escada" (por causa do N1).
  - Decisão 46: lista de referências fechada (por causa do N8).
- **Dependem da sua aprovação:** C2 a C10, N1 a N10, o nome do arquivo da D02 e a mudança na regra de versão do service worker.

## I. Documentação a atualizar (depois das suas decisões)

| Arquivo                                                      | O que mudar                                                                             |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `prompts/46-*.md`                                            | Par de prompts correto ("o 47"); limpeza dos caches antigos do `sw.js`; nota sobre o C3 |
| `prompts/43-*.md`                                            | Ler `04-identidade-visual.md` e a direção do planejamento 03                            |
| `prompts/15-*.md`                                            | Dividir em duas partes                                                                  |
| `prompts/20`, `65`, `69`, `70`, `38`, `39`, `54`, `82`, `87` | Conforme a seção E                                                                      |
| `README.md` e `docs/`                                        | D02                                                                                     |
| `sw.js` (só o comentário) e `docs/ROADMAP.md`                | D01                                                                                     |
| `DECISOES.md`                                                | Decisões novas e um índice das decisões em vigor                                        |
| `CLAUDE.md`                                                  | Regras de offline, escada e formatos, se as decisões mudarem                            |
| `prompts/README.md`                                          | Nova ordem e série E                                                                    |
| `CONFLITOS-E-SOBREPOSICOES.md`                               | Incluir N1 a N10                                                                        |
| Cópia do Notion em `contexto/`                               | Atualizar com a página de 10/12                                                         |
| Notion: lista de conferência                                 | Título e link do 46; versão                                                             |
| Notion: página do plano                                      | Aviso de que é arquivo histórico ainda cita "14 a 69" e "Decisões 1 a 36"               |

As alterações no Notion só com a sua autorização, no fim, como você pediu.

## J. Riscos e prioridades

- **Técnicos**
  - Troca de versão do service worker no meio da sessão.
  - Caches antigos esquecidos no aparelho depois do rebrand.
  - Pouca folga de cobertura em ramificações.
- **Arquitetura**
  - Fechar o formato final (46) antes de desenhar modalidades, notas e modo de revisão obrigaria a fazer migração logo depois.
  - Os materiais com origem (34 a 36) podem duplicar as modalidades.
- **Execução**
  - Refatorar a base (15 e 16) sem testes de ponta a ponta.
  - A extensão publicada antes do contrato dos formatos.
- **Método**
  - Planejamento sem entregas há 5 dias.
  - A visão continua mudando no Notion sem regra de sincronização.
  - Duas rodadas de auditoria sobrepostas.
- **Prioridades:** D01 e D02 → P01 a P04 → Bloco A → E01 a E03.

## K. Próxima etapa

1. Você avalia este relatório e a sequência da seção G.
2. Com a sua aprovação:
   - gravo o P01;
   - faço D01 e D02 num PR de documentação;
   - conduzo o P02, uma pergunta por vez.
3. Na reescrita dos prompts, leio por inteiro os 68 que só li pelo escopo, por faixa, e ajusto só os da seção E marcados como Revisar, Dividir, Juntar ou Reordenar.
4. Depois disso vem a implementação, pelos Blocos A e B, com o ciclo 05 a cada etapa. O Notion e o PR final ficam para o fim, com a sua autorização, como você pediu.

**Situação das 10 condições de conclusão (Prompt 07, seção 9)**

- **Concluídas:** 1, com a ressalva de que o app não foi visto no navegador; 2; 3; 4; 5; 7; 8; 9; 10.
- **Parcial:** a 6. Os 76 prompts foram avaliados individualmente, mas só 8 foram lidos por inteiro.

**Limitações de acesso:**

- A seção de discografia do Notion está cortada; li só o texto, não a imagem.
- Não fiz fetch nem comparei com o GitHub de hoje.
- As subpáginas históricas do plano no Notion ("Consulta 0 a 8" e as de prompts) não foram abertas, porque a própria página diz que são arquivo histórico.
