# PROMPT 5 — Visualizador de arquivos: abrir, ver e usar o trecho

**Critério da revisão de qualidade (Decisão 94)** — Separar abertura e navegação das ações de aproveitar o arquivo. Testar cancelamento e troca rápida de arquivo.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** O `.shn` já existe ([Prompt 4c, feito](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md)): levar ao plano o que o cartão Ler faz quando a pessoa escolhe um `.shn`, que é um Caderno ou conteúdo salvo, e não um arquivo de leitura. A abertura e a rolagem de arquivos grandes são medidas; o DevTools só entra se o [piloto 4d](04d-piloto-chrome-devtools.md) foi adotado. As demos dos Prompts 8 e 9 esperam este (Decisão 102n). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

```txt
Escopo: o cartão Ler da tela inicial (Decisão 80c; até aqui, ele abria o arquivo como o antigo "Abrir arquivo", Prompt 3) abre o arquivo numa subtela própria, o visualizador, onde a pessoa vê o arquivo, escolhe o trecho (por partes ou por seleção livre) e decide o que fazer com ele: estudar como idioma (Texto, Frases ou Palavras), criar um conteúdo de qualquer tipo com o trecho (Letra com cifra, Receita, Poema, Trecho, Roteiro, Documentação, Conteúdo livre…) no editor geral (Prompt 3), que nasce avulso e pode ir para um Caderno, ou copiar. Vale para todos os formatos que o app já lê: PDF, EPUB, SRT, VTT, TXT e MD. Substitui os Prompts 32 e 33 (encerrados) (escolher o trecho de arquivos externos), encerrados pela Decisão 81 (l) e lidos pelo commit: [32](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/32-escolher-o-trecho-de-arquivos-externos-txt.md) e [33](https://github.com/Joshpcbrrj/projeto-palavras/blob/4c69f0c8ec84a700ec410d2f880ce792d7e42c4e/prompts/feitos/33-escolher-o-trecho-de-arquivos-externos-epub.md). Fica para depois: partitura e tablatura como blocos (Prompt 11: o visualizador oferece o destino quando o Prompt 11 existir); OCR de PDF escaneado (não entra); formatos novos de arquivo; a origem do material com metadados e LRC (reorganização dos Prompts 19 a 21, Decisão 72); o visual definitivo (Prompt 28).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 5 (a antiga etapa E15 da série E, Decisão 48). Decisão 74 (f) (pedido do dono do projeto durante a E12, 12/12/2026). Hoje o app abre arquivos externos como texto inteiro (Decisão 6): a área PDF da tela Revisar aceita .pdf, .txt, .md, .srt, .vtt e .json; a do EPUB, .epub; as telas Textos e Estudo têm "Abrir arquivo .txt". A escolha do trecho estava nos Prompts 32 (encerrado) (TXT, MD, SRT, VTT) e 33 (EPUB, PDF), da Fase P12 e das Decisões 14 e 16, escritos antes do Caderno ser o foco: eles levavam o trecho só aos modos de idiomas. O Prompt 5 aproveita o que eles pediam (módulo puro de partes, seleção por partes e livre, limite para abrir direto, segurança do EPUB externo) e acrescenta o destino "lição de qualquer tipo", porque o app agora guarda cifras, receitas, poemas e trechos (Decisões 50, 69 e 71). Os visualizadores do Gerenciar (js/ui/pdfViewer.js, Prompt 25 (feito); js/ui/epubViewer.js, Prompt 26 (feito), com o XHTML limpo desenhado na página, sem iframe) já existem. Decisões 6, 14, 16, 22, 41, 53, 69, 71, 72, 73, 80 (c) e (d), 81 (a) e (b) e a regra "Dados do usuário" do CLAUDE.md. Ler também os Prompts 32 e 33 (encerrados) (pelos links do Escopo) e a descrição do PR do Prompt 3 (editor geral, avulso e "Adicionar ao caderno").
Origem: pedido do dono do projeto, 12/12/2026: "Como tenho suporte para abrir arquivos, quero que a opção de abrir arquivos apareça na tela. Essa funcionalidade serve para a pessoa abrir o PDF, o EPUB, o SRT e os demais formatos suportados. Ele abre o arquivo numa subtela para a pessoa escolher o texto, frase ou palavras que vai usar, ou quaisquer outros usos dos documentos que o app aceita, como copiar uma cifra, partitura, tablatura, receita etc. Essa opção de abrir os arquivos deve ficar visível na tela principal, e quero que tenha uma subtela para visualizar o arquivo." Demo: prompts/planejamento/saidas/Prompt 5-visualizador-de-arquivos-demo.png (com o HTML ao lado). Depende dos Prompts 4 e 4c (o `.shn`, Decisão 97c).

Tarefa: Transformar "abrir um arquivo" em "ver o arquivo e escolher o que levar dele", para o estudo de idiomas e para as lições de qualquer tipo.

## 1. Pré-condições e divisão
- Abrir a demo do visualizador e comparar com os visualizadores do Gerenciar. Se o plano mudar a demo, gerar uma nova e parar para a aprovação.
- Parte 1 — abrir e navegar em TXT, MD, SRT, VTT, PDF e EPUB, com partes e seleção. Testar troca e saída sem integrar destinos novos. Parte 2 — usar o trecho, copiar, estudar e integrar ao editor e ao Caderno em todos os formatos. Cada parte tem PR e versão próprios.

## 2. Levantamento antes de editar
- Prompts 32 e 33 (encerrados) (o que eles pediam, item a item) e a Fase P12 do PLANO-DE-MELHORIAS.md.
- js/text/subtitles.js, js/text/extract.js, js/pdf/importer.js (a extração do texto do PDF: conferir os nomes atuais das funções), js/epub/importer.js (sumário e capítulos), js/screens/ReviewScreen.js (como cada arquivo é reconhecido: Caderno, pacote, progresso ou material avulso), js/screens/TextScreen.js e js/screens/StudyScreen.js.
- js/ui/pdfViewer.js e js/ui/epubViewer.js (Gerenciar): o que dá para reaproveitar para um arquivo externo; o EPUB externo pode ter imagens, CSS e fontes próprios, e nada pode executar script nem buscar fora do arquivo.
- O editor geral, o conteúdo avulso e o "Adicionar ao caderno" (Prompt 3), js/study/written-lesson.js (o corpo por tipo, os campos) e js/ui/restrictedType.js (E12).
- O cartão Ler da tela inicial (Prompt 3): o destino de cada formato e a ajuda do cartão ficam num lugar só, em js/study/home-actions.js (Decisão 81b).
- O módulo de partes e o texto do trecho vão em js/study/ (por exemplo, js/study/file-parts.js).

## 3. O que muda (Decisão 74f)
### 3.1 Entrada
- **Decidido:** o cartão Ler da tela inicial abre o visualizador, e a ajuda do cartão passa a citá-lo (Decisão 81b). Os arquivos do próprio app (Caderno, pacote, progresso em JSON) continuam abrindo direto onde abrem hoje, sem o visualizador.
- **Decidido:** a área PDF e a área EPUB da tela Revisar e o "Abrir arquivo .txt" das telas de estudo passam a abrir o mesmo visualizador para arquivos externos (um caminho só).
- **Analisar e propor no plano:** o limite para abrir direto, sem escolher (Prompt 32 (encerrado): uma parte só ou poucas centenas de palavras), e se ele vale para todos os destinos ou só para o estudo de idiomas.

### 3.2 A subtela (como na demo)
- **Decidido:** cabeçalho com "← Início", o nome do arquivo e o tamanho (páginas, capítulos ou falas); três colunas no computador (partes, o arquivo, "Usar o trecho") e uma coluna no celular, com o "Usar o trecho" fixo embaixo.
- **Decidido:** partes por formato, como nos Prompts 32 e 33 (encerrados): MD por títulos; TXT por parágrafos; SRT e VTT por falas, com o tempo; EPUB por capítulos do sumário; PDF por páginas e pelos marcadores, se houver. Caixas de seleção, "Selecionar tudo", intervalo e contagem de palavras.
- **Decidido:** seleção livre no texto ("Usar a seleção"), inclusive na camada de texto do PDF; no celular, a seleção por partes é o caminho principal.
- **Decidido:** a vista "Texto" (o texto extraído, sem o desenho da página) ao lado da vista "Páginas", para PDF e EPUB; em TXT, MD, SRT e VTT, só a vista do texto (MD com formatação simples, sem executar HTML do arquivo).
- **Decidido:** espaços e quebras de linha do trecho são preservados quando o destino precisa deles (cifra, tablatura em texto, poema); o estudo de idiomas recebe o texto como hoje.

### 3.3 "Usar o trecho": os destinos
- **Decidido:** "Estudar como idioma" (Texto, Frases ou Palavras): o trecho segue para os modos como hoje, com o título que indica o trecho ("Legenda — falas 10 a 40", "Livro — capítulos 3 a 5").
- **Decidido:** "Novo conteúdo de <tipo>": abre o editor geral (Prompt 3) com o trecho no corpo e o tipo escolhido; o conteúdo nasce avulso, com "Salvar avulso" e "Adicionar ao caderno" (um Caderno aberto, outro ou um novo, com o tipo sugerido). A regra do que cada tipo aceita, o aviso de tipo restrito e o "Tornar Misto" (E11 e E12) valem como em toda parte.
- **Decidido:** o destino em destaque é sugerido pelo arquivo e pelo trecho, sem decidir pela pessoa: linhas de acordes sobre a letra sugerem "Letra (com cifra)"; SRT e VTT sugerem "Estudar como idioma"; o resto sugere o conteúdo do tipo do Caderno aberto, se houver um. A regra da sugestão fica no módulo puro, com testes.
- **Decidido:** "Copiar o trecho" (área de transferência do navegador), com aviso de sucesso e alternativa quando o navegador recusar.
- **Decidido:** campos do conteúdo que o arquivo já informa entram preenchidos e editáveis (o título do EPUB em "Livro" ou "Obra", o autor do EPUB, a página ou o capítulo em "Páginas" ou "Capítulo"); nada é inventado.
- **Partitura e tablatura:** enquanto o Prompt 11 não estiver feita, uma tablatura em texto entra como texto num conteúdo (Letra ou Conteúdo livre), preservando o alinhamento; quando o Prompt 11 existir, ela acrescenta aqui o destino "bloco de tablatura ou partitura". Não prometer na tela o que ainda não existe.

### 3.4 Segurança, privacidade e desempenho
- O arquivo não sai do navegador e não é guardado nele; nada do arquivo é executado (scripts, formulários, links externos); imagens e estilos do EPUB externo só de dentro do arquivo.
- Ler o arquivo uma vez e montar só o texto escolhido; livro grande: ler a lista de partes primeiro (Prompt 33, encerrado). PDF escaneado e EPUB com DRM: recusar com a mensagem atual.

## 4. Acessibilidade (além do padrão)
A parte marcada tem caixa marcada e texto; teclado em toda a subtela (partes, páginas, destinos); a área do arquivo com rótulo; o foco volta ao cartão Ler quando a pessoa sai.

## 5. Textos
A subtela, as partes, os destinos, as sugestões, as mensagens de cópia e de recusa.

## 6. Testes
- Módulo de partes: cada formato (MD com e sem títulos, TXT, SRT e VTT por fala e por tempo, EPUB com e sem sumário, PDF com e sem marcadores, por intervalo), arquivo pequeno abrindo direto, texto montado só com o que foi marcado, espaços preservados para cifra e tablatura.
- Sugestão do destino: cifra, legenda, texto comum, com e sem Caderno aberto.
- Destinos: estudo de idiomas com o título do trecho; conteúdo novo no editor, salvo avulso e adicionado a um Caderno aberto e a um novo; tipo não aceito pede o aviso e o "Tornar Misto"; campos preenchidos pelo arquivo; cópia aceita e recusada.
- Arquivos do app abrindo direto, sem o visualizador; MD e EPUB sem executar HTML nem script; DRM e PDF sem texto recusados.
- Ponta a ponta (2/2): abrir pelo cartão Ler um TXT com cifra, criar um conteúdo de Letra e adicioná-lo a um Caderno de Música aberto; abrir um SRT e estudar falas como Frases; (2/2) abrir um EPUB, escolher capítulos e criar um conteúdo de Trecho; abrir um PDF, selecionar livremente e copiar.

## 7. Critérios de aceitação
- O cartão Ler da tela inicial abre o visualizador para todos os formatos que o app lê.
- A pessoa vê o arquivo, escolhe o trecho e leva para o estudo de idiomas, para um conteúdo de qualquer tipo ou para a área de transferência.
- O que os Prompts 32 e 33 (encerrados) pediam fica coberto, ou o que não for coberto fica registrado no relatório.

## 8. Parar e perguntar (além do padrão)
- Qualquer mudança na demo.
- A origem do trecho como campo do Caderno: fica para a reorganização dos Prompts 19 a 21.
- Formato novo ou OCR.

## 9. Documentação
README.md, docs/ARQUITETURA.md (subtela, módulo de partes, o caminho único dos arquivos externos), PLANO-DE-MELHORIAS.md (os itens de P12 cobertos) e o CHANGELOG.

## Validação (roteiro manual)
Em cada parte, no navegador: um TXT com cifra, um MD com seções, uma legenda longa, um EPUB de livro real e um PDF longo.

## Git
- Branches: `feat/visualizador-navegacao` (1/2) e `feat/visualizador-integracao` (2/2).
- Commits: `feat: open and navigate external files` e `feat: use selected excerpts in study and content`.

## Relatório final (além do padrão)
A subtela, os formatos e os destinos, a regra da sugestão, o que dos Prompts 32 e 33 (encerrados) foi coberto e o que muda para o Prompt 11 (destino de tablatura e partitura), o Prompt 6 (o visualizador entra no inventário das subtelas) e a reorganização dos Prompts 19 a 21.
```
