# PROMPT E19 — Quadrinhos e mangás: ler CBZ (e CBR, se aprovado), com menu de páginas e destaques

- [ ] Feito

```txt
Escopo: abrir quadrinhos e mangás no visualizador da E15, página a página, com um menu para trocar de página, e levar ao Caderno o que a pessoa destacar (o "print" de uma página ou de um recorte, com uma anotação por cima), como lição Leitura com a etiqueta "Destaque", a mesma configuração dos destaques do livro (E18). CBZ (um ZIP de imagens) com o fflate que o app já usa; CBR (RAR) só se o dono do projeto aprovar a biblioteca escolhida. Fica para depois: texto ou OCR das páginas, CB7 e CBT, guardar o arquivo ou a página no navegador (não é permitido), o visual definitivo (Prompt 43).

Contexto: Projeto SkillHNotes, etapa E19 da série E (Decisão 48). Decisão 76 (d) (pedido do dono do projeto durante a E13, 12/12/2026). O visualizador da E15 mostra PDF, EPUB, SRT, VTT, TXT e MD; o painel "Abrir arquivo" da tela inicial (E13) tem um botão por formato, e o destino de cada um fica num lugar só (js/study/home-actions.js). O fflate já é uma dependência fixa (js/config.js, `CDN`). A escrita da direita para a esquerda continua fora do projeto (Decisão 41); a ordem das páginas de um mangá é só a ordem de virar as páginas. Decisões 41, 50, 74f, 76 e as regras de bibliotecas externas e "Dados do usuário" do CLAUDE.md. Ler os relatórios dos PRs da E15 e da E18.
Origem: pedido do dono do projeto, 12/12/2026: "Além dos suportes atuais, daria para pôr um suporte adicional para abrir CBR, CBZ para quadrinhos e mangás? Esses eu só queria suporte para visualizar mesmo, já que sei que alguns aí são formatos só de imagem." Na mesma conversa: "CBZ primeiro, CBR condicional". E depois: "Para o CBR e CBZ, leitura de mangás, eu quero um menu para trocar a página. Também quero função de print, para salvar com anotações em lições do livro com a tag de: Destaque, assim como no caso do livro. Aqui quero a mesma configuração. A ideia é ter como o usuário interagir bem com leituras de arquivos de imagem digitais também." Depende da E18 (destaques e a lição Leitura).

Tarefa: Deixar a pessoa ler os próprios quadrinhos e mangás no app, sem nada sair do navegador.

## 1. Pré-condições
- A E18 e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Demo em imagem da vista de páginas aprovada pelo dono do projeto antes do código (Decisão 74).

## 2. Levantamento antes de editar
- O visualizador da E15 e o painel "Abrir arquivo" (E13): onde entra o botão "CBZ" e a ajuda dele.
- js/epub/libs.js (como o fflate é carregado) e a Content-Security-Policy do index.html (`img-src` já aceita `blob:`).
- Regra 68(d): a leitura do arquivo (lista das imagens em ordem natural, "2.jpg" antes de "10.jpg"; tipos de imagem aceitos; limites) em js/study/ ou num módulo de leitura próprio, testável sem DOM.
- Usar superpowers:test-driven-development.

## 3. O que muda (Decisão 76d)
- **Decidido:** botão "CBZ" no painel "Abrir arquivo" ("Quadrinhos e mangás"), que abre o arquivo no visualizador: uma página por vez, "próxima" e "anterior" (teclado, toque e botões), zoom para caber na largura ou na altura, número da página.
- **Decidido (menu de páginas):** um menu para trocar de página: ir para um número, primeira e última, e a lista das páginas em miniatura, acessível pelo teclado e no celular.
- **Decidido (destaques de imagem):** "Destacar" faz o "print" da página inteira ou de um recorte escolhido pela pessoa, com uma anotação por cima; os destaques ficam numa lista, na ordem das páginas, só na visita (nada guardado no navegador), como os do livro (E18). "Adicionar ao Caderno" leva um ou vários destaques a uma lição Leitura, com a etiqueta "Destaque" (campo `etiquetas`, que já existe), a página e a anotação; título e autor vêm do `ComicInfo.xml`, se houver, editáveis.
- **Parar e perguntar (a imagem no Caderno):** hoje o Caderno não guarda imagens. Mostrar ao dono do projeto as opções antes de codificar: (a) a imagem do recorte entra na lição como campo opcional novo do Caderno v1 (imagem reduzida, com limite de tamanho por destaque e por Caderno, desenhada no PDF e no EPUB, com a regra dos formatos e o que a recuperação pelas páginas lê de volta); (b) a lição guarda só a página, a posição do recorte, a anotação e o nome do arquivo, sem a imagem (o Caderno continua leve, e a pessoa reabre o CBZ para ver); (c) a imagem fica num arquivo ao lado, no ZIP do Caderno. Medir o tamanho do JSON com 50 destaques em cada opção (limite atual de 20 MB).
- **Decidido:** opção "Ordem do mangá (da direita para a esquerda)", que só inverte a ordem de virar as páginas; a escolha não é guardada no navegador.
- **Decidido:** as imagens ficam em memória (URLs `blob:` liberadas ao sair); nada executa e nada é buscado fora do arquivo. Arquivo sem imagens, corrompido ou acima do limite: recusa com mensagem clara.
- **Parar e perguntar (CBR):** escolher a biblioteca do RAR (por exemplo, libarchive.js em WebAssembly), com a versão fixa, o hash em `CDN_INTEGRITY`, as origens na CSP, o tamanho e a licença (a do descompactador do RAR tem restrições), e mostrar ao dono do projeto antes de adicionar. Sem a aprovação, o CBR é recusado com a mensagem "Arquivos CBR ainda não são aceitos. Converta para CBZ."
- **Analisar e propor no plano:** o limite de tamanho do arquivo e de cada imagem; formatos de imagem aceitos (JPEG, PNG, WebP, GIF e AVIF conforme o navegador); se a pasta `ComicInfo.xml` pode dar o título e a ordem.

## 4. Textos nos 8 idiomas
O botão e a ajuda, os controles e o menu de páginas, a ordem do mangá, "Destacar", o recorte, a anotação, "Adicionar ao Caderno" e as mensagens de recusa, com o teste de paridade.

## 5. Testes (os dois lados de cada condição)
- Leitura do CBZ: ordem natural, pastas dentro do ZIP, arquivos que não são imagem ignorados, ZIP sem imagens, corrompido e grande demais.
- Vista: próxima e anterior nas duas ordens, primeira e última página, teclado, URLs liberadas ao sair.
- Menu de páginas: ir para um número (válido, zero, acima do total), primeira e última, miniaturas pelo teclado.
- Destaques: página inteira e recorte, anotação, ordem das páginas, lição Leitura com a etiqueta "Destaque" no Caderno aberto e num novo, e a opção escolhida para a imagem (ida e volta pelo JSON, pelo PDF e pelo EPUB).
- CBR recusado com a mensagem (ou, se aprovado, aberto pela biblioteca, com o hash conferido).
- Ponta a ponta com o axe, no computador e no celular: abrir um CBZ pela tela inicial, virar páginas nas duas ordens, ir a uma página pelo menu, destacar um recorte com anotação e levá-lo a um Caderno como lição Leitura com a etiqueta "Destaque". A cobertura não cai.

## 6. Documentação
README.md, docs/ARQUITETURA.md, CHANGELOG e, se o CBR entrar, a lista de bibliotecas e a CSP.

## Validação
`npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a etapa mexe com `--project=webkit --repeat-each=5`, um arquivo por vez. No navegador (claro, escuro e celular): um CBZ real grande e um mangá na ordem da direita para a esquerda.

## Git
- Branch: `feat/quadrinhos-cbz`.
- Commit: `feat: read comics and manga from CBZ files with page menu and highlights`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
A vista de páginas (capturas), os limites escolhidos, a decisão sobre o CBR, testes (com números), cobertura e o que muda para a E16 (a subtela nova no inventário) e o Prompt 43.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
