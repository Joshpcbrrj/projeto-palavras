# PROMPT 30 — Validação manual em aparelhos e leitores reais

**Critério da revisão de qualidade (Decisão 94)** — Documentar aparelho, leitor, versão e resultado. Manter itens sem dispositivo real pendentes.

- [ ] Feito

> **Ajuste da Decisão 81 (17/12/2026):** A lista de fluxos inclui: criar um conteúdo de cada cartão, salvar avulso, abrir conteúdo salvo e adicionar ao caderno ([Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)); a Nota no app, no PDF e no EPUB; "CONTEÚDO N" no livro e a recuperação de um PDF leve com "LIÇÃO N"; as etiquetas de cada conteúdo e a tradução ao final ([Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md)); e o "Editar caderno" em dois níveis, nos leitores reais de PDF e de EPUB. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: validar e registrar. Defeitos viram PRs fix/... próprios, antes do rebrand.

Contexto: Projeto "Aprendendo Palavras". Os prompts anteriores a este na fila já estão concluídos: as funcionalidades, o redesign e a revisão final de arquitetura estão na main. O docs/plans/PLANO-DE-MELHORIAS.md tem itens que só um teste real comprova e que continuam [ ]. O rebrand (Prompt 32) e a remoção dos formatos antigos (Prompt 33) vêm depois: eles trocam nomes, marcadores e mensagens, não o comportamento, e o Prompt 32 faz uma conferência rápida no fim.

Tarefa: Preparar e conduzir, com o dono do projeto, a validação manual em aparelhos, navegadores e leitores reais, registrando só o que foi de fato testado. Corrigir o que aparecer em PRs separados.

## 1. Lista de verificação
Criar `docs/VALIDACAO-MANUAL.md` (o Prompt 34 leva para a documentação técnica) com uma tabela por área (aparelho, navegador, versão, passo, resultado, data, quem testou), cobrindo:
- A1b: Safari no iOS (gesto inicial, foco, teclado do celular, alvos de toque, `prefers-reduced-motion`, instruções quando falta voz).
- G2 e H7: navegação por teclado e leitor de tela (NVDA ou Narrador no Windows, VoiceOver no iOS ou macOS, TalkBack no Android), incluindo a repetição A–B de trecho.
- B1 e B2 (e M3, se o Prompt 27 integrou outro motor): tempos do MP3 frio e quente em computador e celular, sem telemetria.
- S3: importação e exportação de PDF e EPUB em Chrome, Edge, Firefox, Safari no macOS e no iOS (incluindo iOS antigo, se houver), com a lista do Prompt 23 (feito).
- P2, P4, P9 e P10: EPUB avulso e do Caderno em leitores reais (Kindle, Kobo, Apple Books, Google Play Livros, Calibre), PDF do Caderno em leitores de PDF, geração de um Caderno grande no celular, ZIP e downloads separados no celular, recuperação do JSON depois de "imprimir como PDF".
- Caderno no celular: criar, incrementar, editar, revisar uma lição pelos modos de estudo (Prompt 22, feito) e gerenciar em PDF e em EPUB (Prompts 25 e 26, feitos).
- Fonética (com as escritas do japonês), escrita da interface em japonês e escolha do trecho no celular (Prompts 15 a 18 e Prompt 5).
- Materiais com origem (Prompts 19 a 21): uma letra de música, um trecho de livro e um trecho de filme (SRT e LRC), com as duas partes, os campos e o link no PDF e no EPUB, a tradução em duas colunas no celular e nos leitores, e completar o texto pelo teclado do celular.
- Coreano com romanização (Prompt 22): uma letra com hangul e romanização linha a linha, as três formas de exibição, o PDF e o EPUB, e o ditado digitando a romanização no celular.
- Idiomas novos e forma latina em cima (Prompts 23 e 24): as vozes de grego, turco, indonésio e malaio, o latim com a voz italiana aceita, as camadas do texto (forma latina em cima em japonês, chinês, coreano, russo e grego; tradução embaixo em sombra; botões e modo escuta; ruby e sombra no EPUB em dois leitores, no claro e no escuro; PDF), e um trecho bíblico e um do Alcorão (em tradução) com as referências dos versículos (Prompt 25).
- Revisão das traduções por falantes nativos (inclusive os catálogos em hiragana e katakana do Prompt 17), quando houver alguém disponível; sem isso, o item continua [ ] com essa razão.

## 2. Execução
- O dono do projeto executa os passos nos aparelhos que tiver. Claude prepara os passos, os arquivos de teste com dados fictícios e registra os resultados informados.
- Onde houver ferramenta (navegador integrado, emulador, os testes de ponta a ponta do Prompt 18 (feito)), usar como apoio, sem marcar como teste em aparelho real.
- Problema encontrado: registrar e abrir um PR `fix/...` próprio, com teste automatizado quando possível.

## 3. Plano de melhorias
- Marcar [x] só o que foi testado e aprovado, com aparelho, navegador e data. O que não puder ser testado continua [ ] com o motivo.
- Atualizar "Validação desta execução" com os resultados.

## Validação
`npm run check` em cada PR de correção.

## Git
- Branch: `docs/validacao-manual`.
- Commit: `docs: record manual validation on real devices`.
- Abrir PR contra a main, com a versão nova (Decisão 15). Não fazer push sem autorização.

## Relatório final
Aparelhos e leitores testados, resultados por área, problemas encontrados e PRs de correção, itens que continuam pendentes e por quê.
```
