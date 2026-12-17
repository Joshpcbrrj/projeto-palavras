# PROMPT E20 — "Marcador": o nome do progresso salvo na interface

- [x] Feito (encerrado)

> **Encerrado sem execução própria (Decisão 81 (l), 17/12/2026):** incorporado à etapa base da Decisão 80 ([E21](../abertos/03-fluxo-por-conteudo-etapa-base.md), 1/2, item 3.5), porque o "Abrir marcador" fica em "Continuar". O texto abaixo é o registro do pedido.

```txt
Escopo: a interface passa a chamar de "Marcador" o arquivo do progresso salvo (o JSON que guarda onde a pessoa parou num estudo), em todas as telas, avisos e diálogos, nos 8 idiomas, no README e no guia de uso. Fica de fora: o formato do progresso e a extensão `.json` (não mudam); o JSON do Caderno (continua com o nome de hoje); os destaques da leitura de livros (E18, "Destaques").

Segue o padrão das etapas E (prompts/README.md). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, etapa E20 da série E (Decisão 48). Decisão 77 (pedido do dono do projeto durante a E13, 12/12/2026), em homenagem ao marcador de livro do Chrollo, de Hunter x Hunter (a habilidade da luta contra o Hisoka, no mangá). Hoje a interface diz "Abrir progresso salvo (JSON)", "Salvar progresso" e fala do "JSON" do progresso em vários avisos; o mesmo "JSON" também nomeia o arquivo principal do Caderno, que não muda. Decisões 10 (o modelo de troca de termo: "Sessão" → "Lição"), 37, 50, 77 e a regra "Textos novos da interface" do CLAUDE.md. Ler docs/FORMATO-PROGRESSO.md.
Origem: pedido do dono do projeto, 12/12/2026: "Como referência ao Chrollo de Hunter x Hunter, registre que na tela, onde está escrito: Arquivo JSON, tem de estar escrito: Marcador, lembrando a habilidade dele na luta contra Hisoka no mangá." Na mesma conversa: só o progresso salvo vira Marcador; a troca é no app inteiro, numa etapa própria.

Tarefa: Dar ao progresso salvo um nome que a pessoa entende ("o marcador de onde parei"), sem mudar nenhum arquivo.

## 1. Pré-condições
- Se o dono do projeto quiser antecipar a E20 (ela é pequena e não depende das E18 e E19), mover na lista do prompts/README.md antes de começar.

## 2. Levantamento antes de editar
- Todos os textos da interface que falam do arquivo de progresso: procurar "progresso salvo", "Salvar progresso", "(JSON)" e "JSON" em js/ (fora de js/i18n/), e separar os do progresso dos do Caderno (`readProgressFile`, `PROGRESS_MESSAGES`, os botões das telas de estudo e o painel "Lições e progresso" da tela inicial e da subpágina Idiomas).
- O nome do arquivo baixado (por exemplo, `progresso_…json`): propor no plano se muda (`marcador_…json`) ou não; é nome de arquivo, não formato.
- Os testes e os arquivos de ponta a ponta que procuram esses textos.

## 3. O que muda (Decisão 77)
- **Decidido:** "Marcador" no lugar de "progresso salvo (JSON)" e de "JSON" quando se trata do progresso: por exemplo, "💾 Abrir marcador", "Salvar marcador" e "O marcador guarda onde você parou. Ele é um arquivo .json, que fica com você." O texto exato de cada troca vai para o plano, em tabela (antes → depois), e para antes da tradução.
- **Decidido:** a primeira vez que o nome aparece em cada tela, a ajuda explica que o Marcador é o arquivo `.json` do progresso, para quem já tem arquivos baixados reconhecer.
- **Decidido:** os 8 idiomas usam a palavra de "marcador de livro" de cada língua (por exemplo, "Bookmark", "Marcapáginas", "Marque-page", "Segnalibro", "しおり", "书签", "Закладка"); a tabela vai para o plano.
- **Parar e perguntar:** o nome do arquivo baixado e qualquer texto em que a troca deixe ambíguo se o arquivo é do Caderno ou do progresso.

## 4. Testes
- Nenhum texto da interface chama o progresso de "JSON" (teste que procura nas telas montadas) e o JSON do Caderno continua com o nome de hoje.
- O progresso salvo antes da troca abre igual (o formato não mudou).
- Ponta a ponta: salvar e abrir um Marcador pela tela de estudo e pela tela inicial.

## 5. Critérios de aceitação
- Em todas as telas, avisos e diálogos, nos 8 idiomas, o progresso salvo se chama "Marcador", com a ajuda que diz que ele é o arquivo `.json`.
- O JSON do Caderno continua com o nome de hoje, e nenhum texto deixa ambíguo de qual arquivo se trata.
- O formato do progresso não muda: um arquivo salvo antes da troca abre igual.

## 6. Documentação
README.md, o guia de uso (se já existir), docs/FORMATO-PROGRESSO.md (nota: "Marcador" na interface), CHANGELOG.

## Git
- Branch: `feat/marcador`.
- Commit: `feat: call the saved progress file a bookmark`.
- Versão (difere do padrão): correção de textos sobe o terceiro número; se o nome do arquivo baixado mudar, o segundo.

## Relatório final (além do padrão)
A tabela das trocas (antes → depois, nos 8 idiomas), o nome do arquivo e o que muda para o guia de uso (Prompts 51 e 52) e a E18 (posição no livro no Marcador).
```
