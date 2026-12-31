# Funcionalidades

Índice das funcionalidades do app, com uma página por funcionalidade em [`docs/funcionalidades/`](funcionalidades/) (Decisão 93, Estabilização 12). Cada página diz o que a funcionalidade faz hoje, por onde se chega a ela, as regras e os limites, o que acontece quando algo falha, e onde estão o código, os testes, os formatos e as decisões. A linha "Origem" da ficha leva aos prompts concluídos que criaram ou mudaram a funcionalidade, por links fixados no commit (Estabilização 12d), que continuam valendo mesmo se o arquivo sair da pasta. O futuro aparece só em "Evolução", com o link do prompt.

Leia junto: [ARQUITETURA](ARQUITETURA.md) (módulos e camadas), os formatos ([Caderno](FORMATO-CADERNO.md), [PDF](FORMATO-PDF.md), [EPUB](FORMATO-EPUB.md), [`.shn`](FORMATO-SHN.md) e [progresso](FORMATO-PROGRESSO.md)), cada um com a sua matriz de preservação no fim, e o [índice das decisões por tema](../DECISOES.md#decisões-em-vigor-por-tema).

## Como usar

- **Para entender ou mudar um comportamento:** ache a funcionalidade abaixo, leia a página e siga os links para os módulos e os testes.
- **Ao mudar um comportamento:** atualize a página no mesmo PR (regra do CONTRIBUTING). Uma funcionalidade nova ganha página e linha neste índice.
- **Estado:** _Disponível_ (funciona como descrito), _Disponível, com limites_ (funciona, com restrições escritas na página) ou _Oculta_ (o código existe, mas a tela não mostra até o prompt indicado).

## Cadernos

| Página                                                                       | O que faz                                                                  | Estado                  | Acesso                                                              |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------- |
| [Criar Caderno](funcionalidades/notebook-create.md)                          | Começa um Caderno do zero: tipo, modo de revisão e o primeiro conteúdo     | Disponível              | Tela inicial e Idiomas, "Criar Caderno"                             |
| [Caderno a partir de um material](funcionalidades/notebook-from-material.md) | Cria, converte ou incrementa um Caderno com o material estudado            | Disponível              | Exportação das telas de estudo; tela Revisar                        |
| [Abrir Caderno](funcionalidades/notebook-open.md)                            | Abre o `.shn`, o JSON, o PDF ou o EPUB no card "Cadernos abertos"          | Disponível              | Tela inicial, "Abrir Caderno"; tela Revisar                         |
| [Editar Caderno](funcionalidades/notebook-edit.md)                           | Troca título, criador e tipo; "Tornar Misto" e "Desfazer"                  | Disponível              | Tela inicial, card e Gerenciar                                      |
| [Tipos de Caderno e de conteúdo](funcionalidades/notebook-types.md)          | O catálogo de tipos, os campos e o que cada Caderno aceita                 | Disponível              | Criar Caderno, editor e "Novo conteúdo"                             |
| [Salvar meu Caderno](funcionalidades/notebook-save.md)                       | Baixa o `.shn`, o JSON, o PDF, o EPUB e o ZIP, e diz o que vai em cada um  | Disponível              | Painel de download do card e do Gerenciar                           |
| [Gerenciar Caderno](funcionalidades/notebook-manage.md)                      | Vê as páginas do PDF ou do EPUB e muda conteúdos, ordem, datas e itens     | Disponível              | `#/gerenciar-pdf` e `#/gerenciar-epub`                              |
| [Cópias do mesmo Caderno](funcionalidades/notebook-conflicts.md)             | Compara duas cópias e monta a versão combinada                             | Disponível              | Card "Cadernos abertos"                                             |
| [Refazer o Caderno](funcionalidades/notebook-recovery.md)                    | Recupera o Caderno pelas páginas do PDF ou do EPUB, com a lista das perdas | Disponível, com limites | Card "Cadernos abertos"; "Verificar arquivo"                        |
| [Notas pessoais](funcionalidades/notebook-notes.md)                          | Notas do Caderno em Markdown simples, com links internos                   | Disponível              | Botão "Notas" do card                                               |
| [Palavras repetidas](funcionalidades/notebook-repeated-words.md)             | Marca a palavra ou a frase que já está num conteúdo anterior               | Disponível              | Card, estudo, PDF e EPUB                                            |
| [Painel e calendário](funcionalidades/notebook-dashboard.md)                 | Sequência, total de dias, revisões do dia e o calendário de 12 semanas     | Disponível              | Card "Cadernos abertos"; PDF e EPUB                                 |
| [Calendário de revisões](funcionalidades/review-calendar.md)                 | O que revisar hoje e nos próximos dias, em todos os Cadernos abertos       | Disponível              | Tela inicial, "Continuar"; card "Cadernos abertos" (`#/calendario`) |

## Conteúdos

| Página                                                             | O que faz                                                                  | Estado     | Acesso                             |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------- | ---------- | ---------------------------------- |
| [Criar conteúdo](funcionalidades/content-create.md)                | Os cartões por tipo e o editor geral, com a prévia "Como aparece no livro" | Disponível | Tela inicial, "Criar conteúdo"     |
| [Salvar avulso](funcionalidades/content-save-standalone.md)        | Baixa o conteúdo em `.shn`, JSON, PDF ou EPUB, sem Caderno                 | Disponível | Editor geral                       |
| [Abrir conteúdo salvo](funcionalidades/content-open-saved.md)      | Reabre um conteúdo avulso para editar, estudar ou adicionar a um Caderno   | Disponível | Tela inicial, "Continuar"          |
| [Adicionar ao caderno](funcionalidades/content-add-to-notebook.md) | Põe o conteúdo num Caderno aberto, em outro arquivo ou num Caderno novo    | Disponível | Editor geral                       |
| [Editar um conteúdo](funcionalidades/content-edit.md)              | Edita um conteúdo do Caderno e acrescenta outros ("Novo conteúdo")         | Disponível | Card, "Editar Caderno" e Gerenciar |
| [Estado do salvamento](funcionalidades/save-status.md)             | A linha que diz o que já está num arquivo e o que está só na página        | Disponível | Editor, card e Gerenciar           |

## Estudo e revisão

| Página                                                               | O que faz                                                                         | Estado                  | Acesso                             |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------- | ---------------------------------- |
| [Textos](funcionalidades/study-text.md)                              | Leitura frase a frase, shadowing, captura de vocabulário e cloze                  | Disponível              | Idiomas, "Textos" (`#/texto`)      |
| [Frases](funcionalidades/study-sentences.md)                         | Flashcards de frases, escuta ativa, shadowing e ditado                            | Disponível              | Idiomas, "Frases" (`#/frases`)     |
| [Palavras](funcionalidades/study-words.md)                           | Flashcards de palavras e quiz de reconhecimento                                   | Disponível              | Idiomas, "Palavras" (`#/palavras`) |
| [Marcador](funcionalidades/bookmark.md)                              | Baixa o progresso da sessão e continua em outra visita                            | Disponível              | Telas de estudo; "Abrir marcador"  |
| [Revisar um conteúdo do Caderno](funcionalidades/notebook-review.md) | Fila de revisões, estudo do conteúdo e "Lembrei" ou "Preciso rever"               | Disponível              | Card "Cadernos abertos"            |
| [Sessão de erros](funcionalidades/error-session.md)                  | Prática curta de itens marcados "Revisar", vencidos e já sabidos, sem mudar datas | Disponível              | Fila do dia; `#/erros`             |
| [Fila do dia](funcionalidades/daily-queue.md)                        | O que revisar agora, em todos os Cadernos abertos, até um limite                  | Disponível              | Tela inicial, calendário; `#/fila` |
| [Modo de revisão](funcionalidades/review-mode.md)                    | Escada, intervalo fixo ou nenhum; "Estudar este conteúdo"                         | Disponível              | Criar Caderno e Gerenciar          |
| [Idiomas de estudo e escritas](funcionalidades/study-languages.md)   | Os 12 idiomas e variantes, a detecção e a divisão de palavras                     | Disponível, com limites | Todas as telas de estudo           |

## Arquivos

| Página                                                        | O que faz                                                                           | Estado                  | Acesso                                   |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------- |
| [Abrir arquivo (Ler)](funcionalidades/open-file.md)           | Abre PDF, EPUB, SRT, VTT, TXT e MD para ler ou estudar                              | Disponível, com limites | Cartão "Ler"; tela Revisar; `#/arquivo`  |
| [Verificar arquivo](funcionalidades/file-check.md)            | Diz o que há num arquivo do app, se está inteiro e o que dá para refazer, sem abrir | Disponível              | Tela inicial, "Continuar"                |
| [Exportar material](funcionalidades/material-export.md)       | PDF, EPUB e os kits com MP3 do material estudado                                    | Disponível              | Cartão de exportação das telas de estudo |
| [Reabrir material avulso](funcionalidades/material-reopen.md) | Retoma a revisão de um PDF ou EPUB exportado e combina listas                       | Disponível              | Tela Revisar (`#/revisar`)               |
| [Tradução opcional](funcionalidades/translation.md)           | Tradução para o português pelo tradutor do navegador                                | Disponível, com limites | Exportação do PDF e do EPUB              |
| [Exportar para o Anki](funcionalidades/anki-export.md)        | Lista de frases ou palavras em TSV                                                  | Disponível              | Resultado do estudo                      |

## Áudio

| Página                                                          | O que faz                                               | Estado                  | Acesso                     |
| --------------------------------------------------------------- | ------------------------------------------------------- | ----------------------- | -------------------------- |
| [Leitura em voz](funcionalidades/speech.md)                     | Fala com as vozes do navegador, com velocidade e pausas | Disponível, com limites | Todas as telas de estudo   |
| [Autorização de vozes online](funcionalidades/voice-consent.md) | Pede permissão antes de usar uma voz online ou incerta  | Disponível              | Primeira fala com essa voz |
| [Aviso de voz ausente](funcionalidades/voice-status.md)         | Avisa quando falta a voz e ensina a instalar            | Disponível              | Telas de estudo            |
| [MP3](funcionalidades/mp3-export.md)                            | Gera o áudio com a voz Kokoro no navegador              | Disponível, com limites | Cartão de exportação       |

## Interface

| Página                                                         | O que faz                                                 | Estado                               | Acesso               |
| -------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------ | -------------------- |
| [Tela inicial](funcionalidades/home-screen.md)                 | Caderno no alto, "Criar conteúdo", "Continuar" e o rodapé | Disponível (faixa do manual: Oculta) | `#/`                 |
| [Idiomas da interface](funcionalidades/interface-languages.md) | Os 8 idiomas, carregados sob demanda                      | Disponível                           | Seletor do cabeçalho |
| [Tema claro e escuro](funcionalidades/theme.md)                | Segue o sistema ou a escolha da visita                    | Disponível                           | Botão do cabeçalho   |
| [Apoie o projeto](funcionalidades/support-page.md)             | QR codes, links e o endereço de Bitcoin                   | Disponível                           | Rodapé (`#/apoie`)   |

## Instalação e privacidade

| Página                                                    | O que faz                                                                  | Estado                  | Acesso                  |
| --------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------- | ----------------------- |
| [App instalado e atualização](funcionalidades/install.md) | PWA com cache dos arquivos do app e aviso de versão nova                   | Disponível, com limites | Instalar pelo navegador |
| [Privacidade e dados](funcionalidades/privacy.md)         | Nada guardado no navegador; aviso antes de sair; limpeza de chaves antigas | Disponível              | Todo o app              |

## Rotas e telas

Cada rota de `js/main.js` e as páginas que a descrevem. Uma rota sem página seria uma funcionalidade sem documento.

| Rota                                                                                  | Tela (`js/screens/`)     | Páginas                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#/`                                                                                  | `MenuScreen.js`          | [Tela inicial](funcionalidades/home-screen.md), [Criar Caderno](funcionalidades/notebook-create.md), [Abrir conteúdo salvo](funcionalidades/content-open-saved.md), [Marcador](funcionalidades/bookmark.md), [Verificar arquivo](funcionalidades/file-check.md) |
| `#/idiomas`                                                                           | `LanguagesScreen.js`     | [Tela inicial](funcionalidades/home-screen.md), [Textos](funcionalidades/study-text.md), [Frases](funcionalidades/study-sentences.md), [Palavras](funcionalidades/study-words.md)                                                                               |
| `#/texto`                                                                             | `TextScreen.js`          | [Textos](funcionalidades/study-text.md), [Exportar material](funcionalidades/material-export.md), [Revisar um conteúdo](funcionalidades/notebook-review.md)                                                                                                     |
| `#/frases`, `#/palavras`                                                              | `StudyScreen.js`         | [Frases](funcionalidades/study-sentences.md), [Palavras](funcionalidades/study-words.md), [Exportar material](funcionalidades/material-export.md), [Anki](funcionalidades/anki-export.md)                                                                       |
| `#/revisar` (áreas `?area=pdf`, `epub`, `cadernos`, `cadernos-pdf` e `cadernos-epub`) | `ReviewScreen.js`        | [Abrir Caderno](funcionalidades/notebook-open.md), [Abrir arquivo](funcionalidades/open-file.md), [Reabrir material avulso](funcionalidades/material-reopen.md), [Refazer o Caderno](funcionalidades/notebook-recovery.md)                                      |
| `#/gerenciar-pdf`                                                                     | `ManagePdfScreen.js`     | [Gerenciar Caderno](funcionalidades/notebook-manage.md)                                                                                                                                                                                                         |
| `#/gerenciar-epub`                                                                    | `ManageEpubScreen.js`    | [Gerenciar Caderno](funcionalidades/notebook-manage.md)                                                                                                                                                                                                         |
| `#/calendario`                                                                        | `CalendarScreen.js`      | [Calendário de revisões](funcionalidades/review-calendar.md)                                                                                                                                                                                                    |
| `#/erros`                                                                             | `ErrorSessionScreen.js`  | [Sessão de erros](funcionalidades/error-session.md)                                                                                                                                                                                                             |
| `#/fila`                                                                              | `DailyQueueScreen.js`    | [Fila do dia](funcionalidades/daily-queue.md)                                                                                                                                                                                                                   |
| `#/arquivo`                                                                           | `FileViewerScreen.js`    | [Abrir arquivo](funcionalidades/open-file.md)                                                                                                                                                                                                                   |
| `#/conteudo/<tipo>`                                                                   | `ContentEditorScreen.js` | [Criar conteúdo](funcionalidades/content-create.md), [Salvar avulso](funcionalidades/content-save-standalone.md), [Adicionar ao caderno](funcionalidades/content-add-to-notebook.md), [Editar um conteúdo](funcionalidades/content-edit.md)                     |
| `#/apoie`                                                                             | `SupportScreen.js`       | [Apoie o projeto](funcionalidades/support-page.md)                                                                                                                                                                                                              |

## Testes de ponta a ponta

Cada arquivo de `e2e/` e as páginas cujo fluxo ele percorre.

| Arquivo                       | Páginas                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `e2e/app.spec.js`             | [Idiomas da interface](funcionalidades/interface-languages.md), [Tema](funcionalidades/theme.md), [Privacidade](funcionalidades/privacy.md)                                                                                                                                                                                                                                                                  |
| `e2e/home.spec.js`            | [Tela inicial](funcionalidades/home-screen.md), [Abrir Caderno](funcionalidades/notebook-open.md), [Abrir arquivo](funcionalidades/open-file.md), [Editar Caderno](funcionalidades/notebook-edit.md), [Apoie](funcionalidades/support-page.md)                                                                                                                                                               |
| `e2e/content.spec.js`         | [Criar conteúdo](funcionalidades/content-create.md), [Salvar avulso](funcionalidades/content-save-standalone.md), [Abrir conteúdo salvo](funcionalidades/content-open-saved.md), [Adicionar ao caderno](funcionalidades/content-add-to-notebook.md), [Editar um conteúdo](funcionalidades/content-edit.md)                                                                                                   |
| `e2e/create-notebook.spec.js` | [Criar Caderno](funcionalidades/notebook-create.md), [Tipos](funcionalidades/notebook-types.md)                                                                                                                                                                                                                                                                                                              |
| `e2e/edit-notebook.spec.js`   | [Editar Caderno](funcionalidades/notebook-edit.md)                                                                                                                                                                                                                                                                                                                                                           |
| `e2e/notebook.spec.js`        | [Caderno a partir de um material](funcionalidades/notebook-from-material.md), [Revisar um conteúdo](funcionalidades/notebook-review.md), [Modo de revisão](funcionalidades/review-mode.md), [Notas](funcionalidades/notebook-notes.md), [Palavras repetidas](funcionalidades/notebook-repeated-words.md), [Salvar meu Caderno](funcionalidades/notebook-save.md), [Tipos](funcionalidades/notebook-types.md) |
| `e2e/calendar.spec.js`        | [Calendário de revisões](funcionalidades/review-calendar.md), [Tela inicial](funcionalidades/home-screen.md)                                                                                                                                                                                                                                                                                                 |
| `e2e/error-session.spec.js`   | [Sessão de erros](funcionalidades/error-session.md), [Fila do dia](funcionalidades/daily-queue.md), [Salvar meu Caderno](funcionalidades/notebook-save.md)                                                                                                                                                                                                                                                   |
| `e2e/daily-queue.spec.js`     | [Fila do dia](funcionalidades/daily-queue.md), [Tela inicial](funcionalidades/home-screen.md), [Revisar um conteúdo](funcionalidades/notebook-review.md), [Salvar meu Caderno](funcionalidades/notebook-save.md)                                                                                                                                                                                             |
| `e2e/file-viewer.spec.js`     | [Abrir arquivo](funcionalidades/open-file.md), [Estudar um texto](funcionalidades/study-text.md), [Estudar frases](funcionalidades/study-sentences.md)                                                                                                                                                                                                                                                       |
| `e2e/manage.spec.js`          | [Gerenciar Caderno](funcionalidades/notebook-manage.md)                                                                                                                                                                                                                                                                                                                                                      |
| `e2e/conflicts.spec.js`       | [Cópias do mesmo Caderno](funcionalidades/notebook-conflicts.md)                                                                                                                                                                                                                                                                                                                                             |
| `e2e/shn.spec.js`             | [Salvar meu Caderno](funcionalidades/notebook-save.md), [Abrir Caderno](funcionalidades/notebook-open.md), [Revisar um conteúdo](funcionalidades/notebook-review.md)                                                                                                                                                                                                                                         |
| `e2e/file-check.spec.js`      | [Verificar arquivo](funcionalidades/file-check.md), [Refazer o Caderno](funcionalidades/notebook-recovery.md)                                                                                                                                                                                                                                                                                                |
| `e2e/files.spec.js`           | [Exportar material](funcionalidades/material-export.md), [Reabrir material avulso](funcionalidades/material-reopen.md), [Marcador](funcionalidades/bookmark.md)                                                                                                                                                                                                                                              |
| `e2e/study.spec.js`           | [Frases](funcionalidades/study-sentences.md), [Palavras](funcionalidades/study-words.md), [Aviso de voz ausente](funcionalidades/voice-status.md)                                                                                                                                                                                                                                                            |
| `e2e/voices.spec.js`          | [Autorização de vozes online](funcionalidades/voice-consent.md)                                                                                                                                                                                                                                                                                                                                              |
| `e2e/service-worker.spec.js`  | [App instalado e atualização](funcionalidades/install.md)                                                                                                                                                                                                                                                                                                                                                    |

Os testes unitários de `tests/` aparecem nas fichas das páginas. Ficam fora delas só os de infraestrutura, sem funcionalidade própria: `dialog.test.js` e `toast.test.js` (componentes comuns de todas as telas), `instructions.test.js`, `patch-coverage.test.js` e `vitest-config.test.js` (ferramentas do projeto).

## Glossário

| Termo                   | Sentido no app                                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Caderno                 | Um arquivo da pessoa que reúne conteúdos do mesmo assunto. O `.shn` é o arquivo principal, e o JSON também guarda o Caderno; o PDF e o EPUB são para ler.                                               |
| Conteúdo                | Cada entrada de um Caderno ou cada material avulso. Substitui "Lição" na interface e nos livros desde a 3.46.0 (Decisões 80 e 81). No código e no JSON, `lesson` e `sessoes` continuam até o Prompt 32. |
| Texto                   | O corpo de um conteúdo.                                                                                                                                                                                 |
| Avulso                  | Conteúdo ou material fora de um Caderno, num arquivo próprio (pacote v3).                                                                                                                               |
| Caderno leve            | PDF ou EPUB do Caderno sem a cópia dos dados; para revisar no app, pede o `.shn` ou o JSON.                                                                                                             |
| Caderno completo        | PDF ou EPUB gerado até a 3.55.0, com a cópia do JSON embutida e soma de verificação. Abre até a 4.0.0.                                                                                                  |
| Marcador                | O progresso de uma sessão de estudo salvo em JSON (Decisão 77).                                                                                                                                         |
| Entendi / Revisar       | Marca de cada item no estudo.                                                                                                                                                                           |
| Lembrei / Preciso rever | Resposta para o conteúdo inteiro ao concluir a revisão.                                                                                                                                                 |
| Tornar Misto            | Muda o tipo do Caderno para Misto, que aceita todos os tipos de conteúdo.                                                                                                                               |

## Modelo de página

Cada página começa pelo link de volta a este índice e por uma ficha (estado, acesso, módulos, testes, formatos e decisões). Depois vêm só os tópicos que se aplicam: objetivo; comportamento e fluxo normal; alternativas e cancelamento; regras e limites; erros e recuperação; privacidade; acessibilidade e idiomas; formatos; origem e evolução.

## Migração (Prompts 34 e 35)

Os nomes das páginas já estão em inglês (escolha da Estabilização 12b) e são os mesmos que o Prompt 34 usa nas três pastas de idioma. A migração prevista:

- `docs/FUNCIONALIDADES.md` → `docs/en/features.md` (e `docs/pt-BR/features.md`, `docs/es/features.md` no Prompt 35);
- `docs/funcionalidades/<nome>.md` → `docs/en/features/<nome>.md`, com `git mv` e o mesmo nome;
- a estrutura se mantém: grupos, ficha, tópicos, as tabelas "Rotas e telas" e "Testes de ponta a ponta" e o glossário (Decisão 93);
- os links relativos para `js/`, `tests/`, `e2e/` e os formatos ganham um nível a mais (`../../../`).
