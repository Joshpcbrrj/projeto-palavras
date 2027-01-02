# PROMPT 19 — Materiais com origem (1/3): base comum, letras de música, poema e meu texto

**Critério da revisão de qualidade (Decisão 94)** — Reconciliar os metadados de origem com o catálogo já entregue em 3, 11 e 12 antes de adicionar campos.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Revisto depois da etapa E03 (Decisão 55f), para os tipos de material não duplicarem os tipos de lição. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** A origem do material passa a ser o `tipo` e os `campos` da lição criados na etapa E03 (Decisão 55f), sem uma segunda lista de tipos. O ciclo 05 depois da E03 revê este prompt. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** Os tipos de conteúdo da Decisão 80 cobrem parte deste prompt: a Letra com cifra e o editor Música ([Prompt 11](11-musica-pesquisa-e-contrato.md)), o Poema, o Roteiro, o Trecho e o Conteúdo livre ("Mais tipos" e [Prompt 13](13-conteudo-livre.md)), e todo conteúdo nasce avulso, com a Nota ao final ([Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)). Sobra a base comum da origem do material (os campos de origem e as letras com tempo), que a reescrita no ciclo 05 antes do Bloco C confere contra os campos do catálogo e os campos próprios da [Prompt 12](12-campos-personalizados-do-caderno.md). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: a base comum do "material com origem" (tipo, campos da origem e link, estudo com as frases embaralhadas e depois na ordem, arquivo em duas partes) e os tipos letra de música, poema, meu texto e outra origem. Fica para depois: livro, filme, série, vídeo e discurso (Prompt 20); tradução embaixo de cada linha, completar o texto, montar na ordem, estrofes e anotação (Prompt 21); coleções, índice por tema, linha de referência e palavras do material (Prompt 58).

Contexto: Projeto "Aprendendo Palavras". Decisões 37 (filosofia: material único e pessoal; educação, estilo e liberdade) e 38. Os prompts anteriores a este na fila já estão concluídos: a escolha do trecho lê TXT, MD, SRT, VTT, EPUB e PDF (Prompt 5), e o japonês lê rōmaji (Prompt 18). O modo Frases já embaralha as frases por padrão e guarda o texto original na ordem. Muita gente aprende com letras de música, poemas e textos que escolheu: o material fica mais pessoal quando o arquivo lembra de onde ele veio. O Caderno está na v1, que aceita só campos opcionais.

Tarefa: Deixar a pessoa dizer de onde vem o material (letra de música, poema, meu texto ou outra origem), estudar primeiro as frases embaralhadas e depois o texto inteiro na ordem, e guardar a origem e as duas partes no PDF, no EPUB e no Caderno.

## 1. Levantamento antes de editar
- Ler a entrada de material dos modos Frases e Texto, o embaralhamento e o texto na ordem do modo Frases, o PDF e o EPUB das frases (avulsos e do Caderno), os metadados do pacote, o progresso em JSON, o Caderno (docs/FORMATO-*.md) e a recuperação. Conferir os nomes em prompts/nomes.md.
- Propor o campo opcional da origem (por exemplo `source`: tipo, campos e link) e o campo opcional da ordem embaralhada, com os nomes em inglês (Prompt 16, feito). Apresentar o plano e aguardar aprovação.

## 2. Tipo de material e campos
- Na entrada de material, uma escolha "Tipo de material": Texto comum (padrão, como hoje), Letra de música, Poema, Meu texto ou Outra origem.
- Campos, todos opcionais: Letra de música: Artista e Música. Poema: Autor, Poema e Ano. Meu texto: Título e Data. Outra origem: até três pares de nome e valor escritos pela pessoa.
- Link para o original (opcional, em todos os tipos): só http e https, conferido; abre numa aba nova com rel="noopener noreferrer"; nada embutido, sem player e sem mudança na CSP.
- O app não busca letras, textos, capas nem dados em serviço nenhum (Decisão 37, liberdade): a pessoa cola ou abre o que vai estudar, e nada sai do navegador.

## 3. Divisão do texto
- Letra de música e poema: cada linha vira uma frase, e as linhas em branco separam estrofes (guardadas no texto, para o Prompt 21). Uma linha repetida igual (o refrão) aparece uma vez na parte embaralhada.
- Meu texto e Outra origem: a separação de frases que já existe.
- Marcas que não se cantam nem se dizem (Decisão 128): uma linha só com "[Refrão]", "[Verso 2]" ou "[Solo]" continua no texto, no PDF e no EPUB, mas não é falada, não vira frase de estudo e não entra no MP3. A regra é uma função pura, fora das telas, que o Prompt 20 reutiliza, e o texto guardado nunca muda. Para o quadro de decisões: os parênteses no meio do verso, que podem ser a segunda voz e precisam ser cantados, e onde a pessoa desliga a regra.

## 4. Estudo: embaralhado, depois na ordem
- Primeiro as frases embaralhadas, com os exercícios do modo Frases (flashcards, escuta ativa, ditado, quiz).
- No fim, "Ouvir na ordem": o texto inteiro falado na ordem original, com a frase em destaque e os controles do leitor (pausa, velocidade, repetir).
- Nome da lição: "Letra da música: Artista — Música", "Poema: Autor — Poema (Ano)", "Meu texto: Título (Data)" e, em Outra origem, os valores separados por " — ". Campo vazio sai do nome sem traço nem parênteses soltos. A pessoa pode editar o nome.

## 5. Arquivos
- PDF e EPUB, avulsos e do Caderno: no topo, os campos da origem e o link clicável; depois a parte "Frases embaralhadas", na ordem em que foram estudadas; depois a parte "Texto na ordem" ("Letra na ordem" nas músicas, "Poema na ordem" nos poemas). PDF e EPUB juntos, no mesmo PR.
- A ordem embaralhada fica guardada, para o arquivo reabrir igual. Reabrir o PDF ou o EPUB recupera a origem, o link e as duas partes.
- Progresso em JSON e Caderno: só campos opcionais. Um arquivo sem eles abre como hoje (teste com os arquivos de antes). A recuperação do JSON a partir do Caderno traz a origem; se não der, a lista do que se perde é atualizada.
- O Prompt 32 (formato final) leva estes campos para o formato da 4.0.0.

## 6. Textos, documentação e testes
- Textos nos 8 idiomas de IDIOMAS_INTERFACE (tipos, campos, link, nomes da lição, "Ouvir na ordem", títulos das duas partes). Atualizar docs/ARQUITETURA.md, docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/FORMATO-CADERNO.md e docs/FORMATO-PROGRESSO.md, o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Registrar P14 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: cada tipo e seus campos, campos vazios no nome, link inválido recusado, divisão por linha e por estrofe, refrão uma vez, marcas entre colchetes guardadas e não faladas (na narração, no estudo e no MP3), colchete no meio de um verso, linha que só tem marcas, ordem embaralhada guardada e reaberta igual, "Ouvir na ordem", PDF e EPUB com as duas partes e os campos, reabrir PDF e EPUB, JSON e Caderno sem os campos abrindo como antes, recuperação, textos nos 8 idiomas e teste de ponta a ponta (colar uma letra, estudar embaralhado, ouvir na ordem e baixar o PDF e o EPUB).

## Validação
`npm run check` e EPUBCheck sem erros. Abrir o PDF e o EPUB de uma letra num leitor real e conferir as duas partes, os campos e o link.

## Git
- Branch: `feat/material-origem-musica`.
- Commit: `feat: add source-aware materials with lyrics, poems and own texts`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Campos e nomes escolhidos, tipos, divisão do texto, arquivos, testes e limitações.
```
