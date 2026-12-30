# PROMPT 9 — Quadrinhos e mangás: ler CBZ (e CBR, se aprovado), com menu de páginas e destaques

**Critério da revisão de qualidade (Decisão 94)** — Manter CBZ como primeiro caminho e condicionar CBR à viabilidade. Medir memória ao avançar páginas.

- [ ] Feito

```txt
Escopo: abrir quadrinhos e mangás no visualizador do Prompt 5, página a página, com um menu para trocar de página, e levar ao Caderno o que a pessoa destacar (o "print" de uma página ou de um recorte, com a Nota), como conteúdo Destaque, a mesma configuração dos destaques do livro (Prompt 8). CBZ (um ZIP de imagens) com o fflate que o app já usa; CBR (RAR) só se o dono do projeto aprovar a biblioteca escolhida. Fica para depois: texto ou OCR das páginas, CB7 e CBT, guardar o arquivo ou a página no navegador (não é permitido), o visual definitivo (Prompt 28).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 9 (a antiga etapa E19 da série E, Decisão 48). Decisão 76 (d) (pedido do dono do projeto durante a E13, 12/12/2026). O visualizador do Prompt 5 mostra PDF, EPUB, SRT, VTT, TXT e MD; o cartão Ler da tela inicial (Prompt 3) leva ao visualizador, e o destino de cada formato e a ajuda do cartão ficam num lugar só (js/study/home-actions.js). O fflate já é uma dependência fixa (js/config.js, `CDN`). A escrita da direita para a esquerda continua fora do projeto (Decisão 41); a ordem das páginas de um mangá é só a ordem de virar as páginas. Decisões 41, 50, 74f, 76, 80, 81 e as regras de bibliotecas externas e "Dados do usuário" do CLAUDE.md. Ler as descrições dos PRs do Prompt 5 e do Prompt 8 (as duas partes).
Origem: pedido do dono do projeto, 12/12/2026: "Além dos suportes atuais, daria para pôr um suporte adicional para abrir CBR, CBZ para quadrinhos e mangás? Esses eu só queria suporte para visualizar mesmo, já que sei que alguns aí são formatos só de imagem." Na mesma conversa: "CBZ primeiro, CBR condicional". E depois: "Para o CBR e CBZ, leitura de mangás, eu quero um menu para trocar a página. Também quero função de print, para salvar com anotações em lições do livro com a tag de: Destaque, assim como no caso do livro. Aqui quero a mesma configuração. A ideia é ter como o usuário interagir bem com leituras de arquivos de imagem digitais também." Depende do Prompt 8 completo e do respectivo ciclo 05 (conteúdo Destaque).

Tarefa: Deixar a pessoa ler os próprios quadrinhos e mangás no app, sem nada sair do navegador.

## 1. Pré-condições e divisão
- Duas partes, cada uma um PR com a própria versão (Decisão 78):
  - **1/2 Ler CBZ:** o CBZ no cartão Ler, a vista de páginas, o menu de páginas, a ordem do mangá e a decisão sobre o CBR (itens 3.1, 3.2 e 3.4). Sem formato novo.
  - **2/2 Destaques de imagem:** o "print" da página ou do recorte, a Nota e o conteúdo Destaque (item 3.3), com validação de tamanho e posição.
- Demo em imagem antes do código de cada parte: na 1/2, a vista de páginas com o menu; na 2/2, o recorte e a lista de destaques.

## 2. Levantamento antes de editar
- O visualizador do Prompt 5 e o cartão Ler (Prompt 3): onde entra o CBZ e como a ajuda do cartão passa a citá-lo (Decisão 81b).
- js/files/compression.js (como o fflate é carregado) e a Content-Security-Policy do index.html (`img-src` já aceita `blob:`).
- A leitura do arquivo (lista das imagens em ordem natural, "2.jpg" antes de "10.jpg"; tipos de imagem aceitos; limites) vai em js/study/ ou num módulo de leitura próprio, testável sem DOM.
- 2/2: os destaques e o conteúdo Destaque do Prompt 8 (2/2), para reaproveitar sem copiar.

## 3. O que muda (Decisão 76d)
### 3.1 Vista de páginas (1/2)
- **Decidido:** o cartão Ler aceita o CBZ ("Quadrinhos e mangás", na ajuda do cartão) e o abre no visualizador: uma página por vez, "próxima" e "anterior" (teclado, toque e botões), zoom para caber na largura ou na altura, número da página.
- **Decidido:** opção "Ordem do mangá (da direita para a esquerda)", que só inverte a ordem de virar as páginas; a escolha não é guardada no navegador.
- **Decidido:** as imagens ficam em memória (URLs `blob:` liberadas ao sair); nada executa e nada é buscado fora do arquivo. Arquivo sem imagens, corrompido ou acima do limite: recusa com mensagem clara.
- **Analisar e propor no plano:** o limite de tamanho do arquivo e de cada imagem; formatos de imagem aceitos (JPEG, PNG, WebP, GIF e AVIF conforme o navegador); se a pasta `ComicInfo.xml` pode dar o título e a ordem.

### 3.2 Menu de páginas (1/2)
- **Decidido:** um menu para trocar de página: ir para um número, primeira e última, e a lista das páginas em miniatura, acessível pelo teclado e no celular.

### 3.3 Destaques de imagem (2/2)
- **Decisões 79 e 81d, parte 2/2.** Um conteúdo Destaque por seleção. A anotação pessoal vai na Nota do conteúdo, um campo só, em Markdown (a Decisão 81d revê a 79-07). Não duplicar como nota geral nem remover as notas gerais. Antes de adicionar, calcular vagas e informar quanto aumentar para caberem todos. Oferecer seleção parcial, novo Caderno ou aumento se possível, respeitando o máximo de 500 e o tamanho do arquivo. Testar lote exato, excesso, cancelamento sem alteração e ordem dos destaques. Validar ida e volta e recuperação pelas páginas. Se uma versão incompatível puder perder dados, bloquear a operação e orientar a atualização.
- **Decidido:** "Destacar" faz o "print" da página inteira ou de um recorte escolhido pela pessoa, com a Nota; os destaques ficam numa lista, na ordem das páginas, só na visita (nada guardado no navegador), como os do livro (Prompt 8). "Adicionar ao caderno" (Prompt 3) cria um conteúdo Destaque por recorte, com a página e a Nota; título e autor vêm do `ComicInfo.xml`, se houver, editáveis.
- **Imagem incorporada:** reduzir e limitar por destaque e Caderno. Antes de implementar, medir o JSON com 50 imagens e o limite de 20 MB, validar posição em layouts fluidos e demonstrar a mesma posição na tela, no arquivo, no PDF e no EPUB. Testar recuperação e recusa segura se não couber. Considerar o uso direto de imagens para documentação.
- **Primeiro prompt a guardar outras imagens além da capa (Decisões 97d e 110a):** com elas, o Caderno é salvo em `.shn`, e o JSON é recusado com o motivo e a oferta do `.shn`, do PDF e do EPUB, com ponta a ponta. Onde este prompt pede ida e volta das imagens pelo JSON, vale o `.shn`.

### 3.4 CBR (1/2)
- **Parar e perguntar:** depois do CBZ, avaliar a segurança e escolher a biblioteca do RAR (por exemplo, libarchive.js em WebAssembly), com a versão fixa, o hash em `CDN_INTEGRITY`, as origens na CSP, o tamanho e a licença (a do descompactador do RAR tem restrições), e mostrar ao dono do projeto antes de adicionar. Sem a aprovação, o CBR é recusado com a mensagem "Arquivos CBR ainda não são aceitos. Converta para CBZ."

## 4. Textos
1/2: o botão e a ajuda, os controles e o menu de páginas, a ordem do mangá e as mensagens de recusa. 2/2: "Destacar", o recorte e a Nota no destaque.

## 5. Testes
- 1/2, leitura do CBZ: ordem natural, pastas dentro do ZIP, arquivos que não são imagem ignorados, ZIP sem imagens, corrompido e grande demais.
- 1/2, vista: próxima e anterior nas duas ordens, primeira e última página, teclado, URLs liberadas ao sair.
- 1/2, menu de páginas: ir para um número (válido, zero, acima do total), primeira e última, miniaturas pelo teclado.
- 1/2, CBR recusado com a mensagem (ou, se aprovado, aberto pela biblioteca, com o hash conferido).
- 2/2, destaques: página inteira e recorte, anotação, ordem das páginas, conteúdo Destaque no Caderno aberto e num novo, e a imagem reduzida incorporada (ida e volta pelo JSON, pelo PDF e pelo EPUB).
- Ponta a ponta: (1/2) abrir um CBZ pelo cartão Ler, virar páginas nas duas ordens e ir a uma página pelo menu; (2/2) destacar um recorte com a Nota e levá-lo a um Caderno como conteúdo Destaque.

## 6. Critérios de aceitação
- 1/2: a pessoa abre um CBZ pelo cartão Ler e lê página a página, nas duas ordens, trocando de página pelo menu, sem nada guardado no navegador; o CBR abre só com a biblioteca aprovada, e senão é recusado com a mensagem.
- 2/2: um recorte com a Nota vira um conteúdo Destaque com imagem incorporada e vai e volta pelo JSON, pelo PDF e pelo EPUB.

## 7. Documentação
README.md, docs/ARQUITETURA.md e CHANGELOG em cada parte; se o CBR entrar, a lista de bibliotecas e a CSP; na 2/2, docs/FORMATO-CADERNO.md, docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md.

## Validação (roteiro manual)
A 2/2 mexe no Caderno, no PDF e no EPUB: rodar o `npm run epubcheck`. No navegador: um CBZ real grande e um mangá na ordem da direita para a esquerda (1/2); um destaque levado ao Caderno, baixado e reaberto (2/2).

## Git
- Branches: `feat/quadrinhos-cbz` (1/2) e `feat/quadrinhos-destaques` (2/2).
- Commits: `feat: read comics and manga from CBZ files with a page menu` (1/2) e `feat: image highlights from comics as highlight content` (2/2).

## Relatório final (além do padrão)
A vista de páginas, os limites escolhidos, a decisão sobre o CBR e a da imagem no Caderno e o que muda para o Prompt 6 (a subtela nova no inventário) e o Prompt 28.
```
