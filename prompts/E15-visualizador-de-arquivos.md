# PROMPT E15 — Visualizador de arquivos: abrir, ver e usar o trecho

- [ ] Feito

```txt
Escopo: o "Abrir arquivo" da tela inicial (E13) abre o arquivo numa subtela própria, o visualizador, onde a pessoa vê o arquivo, escolhe o trecho (por partes ou por seleção livre) e decide o que fazer com ele: estudar como idioma (Texto, Frases ou Palavras), criar uma lição de qualquer tipo com o trecho (Letra com cifra, Receita, Poema, Trecho, Roteiro, Anotação…) num Caderno aberto ou novo, ou copiar. Vale para todos os formatos que o app já lê: PDF, EPUB, SRT, VTT, TXT e MD. Substitui os Prompts 32 e 33 (escolher o trecho de arquivos externos), que passam a ser executados só para registrar o encerramento. Fica para depois: partitura e tablatura como blocos (E08: o visualizador oferece o destino quando a E08 existir); OCR de PDF escaneado (não entra); formatos novos de arquivo; a origem do material com metadados e LRC (reorganização dos Prompts 34 a 36, Decisão 72); o visual definitivo (Prompt 43).

Contexto: Projeto SkillHNotes, etapa E15 da série E (Decisão 48). Decisão 74 (f) (pedido do dono do projeto durante a E12, 12/12/2026). Hoje o app abre arquivos externos como texto inteiro (Decisão 6): a área PDF da tela Revisar aceita .pdf, .txt, .md, .srt, .vtt e .json; a do EPUB, .epub; as telas Textos e Estudo têm "Abrir arquivo .txt". A escolha do trecho estava nos Prompts 32 (TXT, MD, SRT, VTT) e 33 (EPUB, PDF), da Fase P12 e das Decisões 14 e 16, escritos antes do Caderno ser o foco: eles levavam o trecho só aos modos de idiomas. A E15 aproveita o que eles pediam (módulo puro de partes, seleção por partes e livre, limite para abrir direto, segurança do EPUB externo) e acrescenta o destino "lição de qualquer tipo", porque o app agora guarda cifras, receitas, poemas e trechos (Decisões 50, 69 e 71). Os visualizadores do Gerenciar (js/ui/pdfViewer.js, Prompt 25; js/ui/epubViewer.js, Prompt 26, com o XHTML limpo desenhado na página, sem iframe) já existem. Decisões 6, 14, 16, 22, 41, 53, 69, 71, 72, 73 e a regra "Dados do usuário" do CLAUDE.md. Ler os relatórios dos PRs da E13 e da E14, os Prompts 32 e 33 e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto, 12/12/2026: "Como tenho suporte para abrir arquivos, quero que a opção de abrir arquivos apareça na tela. Essa funcionalidade serve para a pessoa abrir o PDF, o EPUB, o SRT e os demais formatos suportados. Ele abre o arquivo numa subtela para a pessoa escolher o texto, frase ou palavras que vai usar, ou quaisquer outros usos dos documentos que o app aceita, como copiar uma cifra, partitura, tablatura, receita etc. Essa opção de abrir os arquivos deve ficar visível na tela principal, e quero que tenha uma subtela para visualizar o arquivo." Demo: prompts/planejamento/saidas/E15-visualizador-de-arquivos-demo.png (com o HTML ao lado). Depende da E14.

Tarefa: Transformar "abrir um arquivo" em "ver o arquivo e escolher o que levar dele", para o estudo de idiomas e para as lições de qualquer tipo.

## 1. Pré-condições
- A E14 e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Abrir a demo do visualizador e comparar com os visualizadores do Gerenciar. Se o plano mudar a demo, gerar uma nova e parar para a aprovação.
- A E15 é feita em duas partes, cada uma um PR com a própria versão: 1/2 a subtela, o módulo de partes e os formatos de texto (TXT, MD, SRT e VTT), com todos os destinos; 2/2 EPUB e PDF, com os visualizadores do Gerenciar. Se o plano mostrar outra divisão melhor, propor.

## 2. Levantamento antes de editar
- Prompts 32 e 33 (o que eles pediam, item a item) e a Fase P12 do PLANO-DE-MELHORIAS.md.
- js/text/subtitles.js, js/text/extract.js, js/pdf/importer.js (`extrairTextoPdf`, `interpretarTexto` ou os nomes atuais), js/epub/importer.js (sumário e capítulos), js/screens/ReviewScreen.js (como cada arquivo é reconhecido: Caderno, pacote, progresso ou material avulso), js/screens/TextScreen.js e js/screens/StudyScreen.js.
- js/ui/pdfViewer.js e js/ui/epubViewer.js (Gerenciar): o que dá para reaproveitar para um arquivo externo; o EPUB externo pode ter imagens, CSS e fontes próprios, e nada pode executar script nem buscar fora do arquivo.
- js/ui/writtenLesson.js e js/study/written-lesson.js (lição escrita no app: o corpo por tipo, os campos), js/ui/restrictedType.js (E12) e a escolha do Caderno (E13).
- O "Abrir arquivo" da tela inicial (E13) e a rota que ele usa hoje.
- Regra 68(d): o módulo de partes e o texto do trecho em js/study/ (por exemplo, js/study/file-parts.js), a subtela em js/screens/ e as partes em js/ui/.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. O que muda (Decisão 74f)
### 3.1 Entrada
- **Decidido:** o painel "Abrir arquivo" da tela inicial (E13) abre o visualizador. Os arquivos do próprio app (Caderno, pacote, progresso em JSON) continuam abrindo direto onde abrem hoje, sem o visualizador.
- **Decidido:** a área PDF e a área EPUB da tela Revisar e o "Abrir arquivo .txt" das telas de estudo passam a abrir o mesmo visualizador para arquivos externos (um caminho só).
- **Analisar e propor no plano:** o limite para abrir direto, sem escolher (Prompt 32: uma parte só ou poucas centenas de palavras), e se ele vale para todos os destinos ou só para o estudo de idiomas.

### 3.2 A subtela (como na demo)
- **Decidido:** cabeçalho com "← Início", o nome do arquivo e o tamanho (páginas, capítulos ou falas); três colunas no computador (partes, o arquivo, "Usar o trecho") e uma coluna no celular, com o "Usar o trecho" fixo embaixo.
- **Decidido:** partes por formato, como nos Prompts 32 e 33: MD por títulos; TXT por parágrafos; SRT e VTT por falas, com o tempo; EPUB por capítulos do sumário; PDF por páginas e pelos marcadores, se houver. Caixas de seleção, "Selecionar tudo", intervalo e contagem de palavras.
- **Decidido:** seleção livre no texto ("Usar a seleção"), inclusive na camada de texto do PDF; no celular, a seleção por partes é o caminho principal.
- **Decidido:** a vista "Texto" (o texto extraído, sem o desenho da página) ao lado da vista "Páginas", para PDF e EPUB; em TXT, MD, SRT e VTT, só a vista do texto (MD com formatação simples, sem executar HTML do arquivo).
- **Decidido:** espaços e quebras de linha do trecho são preservados quando o destino precisa deles (cifra, tablatura em texto, poema); o estudo de idiomas recebe o texto como hoje.

### 3.3 "Usar o trecho": os destinos
- **Decidido:** "Estudar como idioma" (Texto, Frases ou Palavras): o trecho segue para os modos como hoje, com o título que indica o trecho ("Legenda — falas 10 a 40", "Livro — capítulos 3 a 5").
- **Decidido:** "Nova lição de <tipo>": abre o "Nova lição" (E11) com o trecho no corpo e o tipo escolhido; o Caderno é um dos abertos (escolha da E13) ou um novo ("Criar Caderno" com o tipo sugerido). A regra do que cada tipo aceita, o aviso de tipo restrito e o "Tornar Misto" (E11 e E12) valem como em toda parte.
- **Decidido:** o destino em destaque é sugerido pelo arquivo e pelo trecho, sem decidir pela pessoa: linhas de acordes sobre a letra sugerem "Letra (com cifra)"; SRT e VTT sugerem "Estudar como idioma"; o resto sugere a lição do tipo do Caderno aberto, se houver um. A regra da sugestão fica no módulo puro, com testes.
- **Decidido:** "Copiar o trecho" (área de transferência do navegador), com aviso de sucesso e alternativa quando o navegador recusar.
- **Decidido:** campos da lição que o arquivo já informa entram preenchidos e editáveis (o título do EPUB em "Livro" ou "Obra", o autor do EPUB, a página ou o capítulo em "Páginas" ou "Capítulo"); nada é inventado.
- **Partitura e tablatura:** enquanto a E08 não estiver feita, uma tablatura em texto entra como texto numa lição (Letra ou Anotação), preservando o alinhamento; quando a E08 existir, ela acrescenta aqui o destino "bloco de tablatura ou partitura". Não prometer na tela o que ainda não existe.

### 3.4 Segurança, privacidade e desempenho
- O arquivo não sai do navegador e não é guardado nele; nada do arquivo é executado (scripts, formulários, links externos); imagens e estilos do EPUB externo só de dentro do arquivo.
- Ler o arquivo uma vez e montar só o texto escolhido; livro grande: ler a lista de partes primeiro (Prompt 33). PDF escaneado e EPUB com DRM: recusar com a mensagem atual.

## 4. Estilo e acessibilidade
Tokens de css/base.css (claro e escuro), sem depender só da cor (a parte marcada tem caixa marcada e texto); teclado em toda a subtela (partes, páginas, destinos); a área do arquivo com rótulo; o foco volta ao "Abrir arquivo" quando a pessoa sai. O visual definitivo é do Prompt 43.

## 5. Textos nos 8 idiomas
A subtela, as partes, os destinos, as sugestões, as mensagens de cópia e de recusa, com o teste de paridade.

## 6. Testes (os dois lados de cada condição)
- Módulo de partes: cada formato (MD com e sem títulos, TXT, SRT e VTT por fala e por tempo, EPUB com e sem sumário, PDF com e sem marcadores, por intervalo), arquivo pequeno abrindo direto, texto montado só com o que foi marcado, espaços preservados para cifra e tablatura.
- Sugestão do destino: cifra, legenda, texto comum, com e sem Caderno aberto.
- Destinos: estudo de idiomas com o título do trecho; lição nova num Caderno aberto e num novo; tipo não aceito pede o aviso e o "Tornar Misto"; campos preenchidos pelo arquivo; cópia aceita e recusada.
- Arquivos do app abrindo direto, sem o visualizador; MD e EPUB sem executar HTML nem script; DRM e PDF sem texto recusados.
- Ponta a ponta com o axe, no computador e no celular: abrir pela tela inicial um TXT com cifra e criar uma lição de Letra num Caderno de Música aberto; abrir um SRT e estudar falas como Frases; (2/2) abrir um EPUB, escolher capítulos e criar uma lição de Trecho; abrir um PDF, selecionar livremente e copiar. A cobertura não cai.

## 7. Critérios de aceitação
- O "Abrir arquivo" da tela inicial abre o visualizador para todos os formatos que o app lê.
- A pessoa vê o arquivo, escolhe o trecho e leva para o estudo de idiomas, para uma lição de qualquer tipo ou para a área de transferência.
- Os Prompts 32 e 33 ficam cobertos (ou o que não for coberto fica registrado no relatório e no encerramento deles).

## 8. Parar e perguntar
- Os itens "Analisar e propor no plano" do item 3 e qualquer mudança na demo.
- Qualquer campo novo no Caderno (por exemplo, a origem do trecho: fica para a reorganização dos Prompts 34 a 36).
- Qualquer formato novo, OCR, ou coisa guardada no navegador.
- Ideias novas vão para o relatório.

## 9. Documentação
README.md, docs/ARQUITETURA.md (subtela, módulo de partes, o caminho único dos arquivos externos), PLANO-DE-MELHORIAS.md (os itens de P12 cobertos), o encerramento dos Prompts 32 e 33 (marcar "Feito" com a nota "coberto pela E15", mover para prompts/feitos/ e atualizar os links) e o CHANGELOG.

## Validação
Em cada parte: `npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a parte mexe com `--project=webkit --repeat-each=5`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): um TXT com cifra, um MD com seções, uma legenda longa, um EPUB de livro real e um PDF longo.

## Git
- Branches: `feat/visualizador-de-arquivos-texto` (1/2) e `feat/visualizador-de-arquivos-epub-pdf` (2/2).
- Commits: `feat: open external files in a viewer and use the chosen part in any lesson` e `feat: viewer for external EPUB and PDF files`.
- Versão: funcionalidade, sobe o segundo número em cada parte, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
A subtela (capturas), os formatos e os destinos, a regra da sugestão, o que dos Prompts 32 e 33 foi coberto, testes (com números), cobertura e o que muda para a E08 (destino de tablatura e partitura), a E16 (o visualizador entra no inventário das subtelas) e a reorganização dos Prompts 34 a 36.

Depois do merge da 2/2, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
