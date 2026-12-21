# PROMPT 13c — Mapa mental: documento com texto em Markdown e mapas mentais, no fluxo do AFFiNE

**Critério da revisão de qualidade (Decisão 94)** — Reutilizar estrutura de nós quando adequada. Fixar leitura por teclado, ordem textual e encerramento do Bloco B.

- [ ] Feito

> **Ajuste de 20/12/2026 (Decisão 98, que revê a 84(b)):** o Mapa mental deixa de ser o documento com texto em Markdown e mapas no meio: esse fluxo do AFFiNE passa para a Documentação (Prompt 10). O Mapa mental é uma tela de desenho parecida com a do Diagrama XML (13b: zoom, edição livre e slides, reaproveitando o que couber), com as ferramentas do [Freeplane](https://github.com/freeplane/freeplane): edição pelo teclado, ramos, dobrar e desdobrar, estilos e a ida e volta do `.mm`. O corpo deixa de ser uma lista de blocos e passa a ser o mapa (3.1 e 3.2 se reescrevem no ciclo 05). Este prompt entrega também o bloco "/mapa" no editor da Documentação, que sai de "Fica para depois". O título e o escopo abaixo mudam no ciclo 05 que prepara este prompt.

> **Ajuste de 18/12/2026 (Decisão 85h):** o mapa pode ser dimensionado como no draw.io, com as funções acessíveis como no Miro. As funções do Miro entram pelo estudo REA da Decisão 85(g), feito no início do 13b (a matriz de funções serve aos dois prompts; o Miro é serviço proprietário: só referência de funções, sem copiar código nem visual). Ao abrir um mapa mental, a visualização é como a do Miro: aumentar e diminuir a tela com facilidade (teclado, roda do mouse, pinça e "ajustar à tela") e fazer slides das partes do mapa, quando a pessoa quiser (escolher partes, ordená-las e apresentar uma por vez). Levar ao quadro de decisões se os slides cabem nesta etapa ou viram uma parte própria.

```txt
Escopo: o tipo de conteúdo "Mapa mental" e o tipo de Caderno "Mapas mentais". O conteúdo é um documento contínuo, no fluxo do AFFiNE: texto em Markdown corrido (o editor do Prompt 10) com mapas mentais no meio, cada mapa um bloco editável como no Freeplane e no Miro (nós, ramos, dobrar e desdobrar, mover, cores), feito pelo app, pelo teclado e pelo mouse. A soma das funções é o que o AFFiNE faz com texto e mapa. O conteúdo pode ser salvo avulso (JSON, PDF e EPUB) ou adicionado a um Caderno de Mapas mentais, de Documentação ou Misto, e tem um cartão próprio na tela inicial. Fica para depois: o mapa dentro do corpo de uma Documentação ("/mapa"; ver o item 8); o quadro livre do AFFiNE (edgeless), além dos mapas; um modo de estudo próprio (esconder ramos; ver o item 8); colaboração e qualquer serviço de rede; o visual definitivo (Prompt 28).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 13c (entra depois do 13b sem renumerar a fila). Decisão 84 e a questão prompts/decisoes/11-diagrama-xml-e-mapas-mentais.md. O editor Markdown e o "/" do Prompt 10; o modelo de blocos do corpo do Prompt 11 (os blocos de música); o editor geral e o pacote v3 (Prompt 3); o modelo de tipo do Prompt 13a; o Diagrama XML do Prompt 13b (a barra, a lista acessível e a saída no livro, para seguir o mesmo padrão); o catálogo em js/config.js; a recuperação e LOSSES. Decisões 37, 50, 54, 66, 69, 74, 80, 81, 83 e 84. Referências de fluxo e de funções, sem copiar código: https://github.com/toeverything/affine (texto e mapa no mesmo documento), https://github.com/freeplane/freeplane (edição do mapa pelo teclado e o formato .mm; GPL, não pode ser copiado para o projeto, que é MIT) e o Miro.
Origem: pedido do dono do projeto em 18/12/2026, durante o Prompt 3 (1b): "Vai ser um documento direto, mas que você pode escrever mapas mentais, como no Miro ou Freeplane, mas também dá para pôr o texto em Markdown corrido. A soma das funcionalidades daria exatamente o AFFiNE."
Depende dos Prompts 3, 7, 10, 11, 13a e 13b. Vem antes dos Prompts 31 e 32: o tipo e o modo do corpo entram no contrato e no formato final sem migração.

Tarefa: deixar a pessoa escrever um documento que mistura texto e mapas mentais, guardar e reabrir, com o teclado e com o mouse, sem que nada saia do navegador.

## 1. Pré-condições e divisão
- Prompts 3, 7, 10, 11, 13a e 13b mesclados.
- Demo do documento com texto e um mapa no meio (prompts/planejamento/saidas/telas/), no tema escuro e no celular, aprovada antes do código, mostrando a edição do mapa, a árvore acessível (3.3) e o cartão novo na tela inicial.
- Três partes com PRs próprios. 1. Viabilidade, licenças e contratos com exemplos de ida e volta. Respeitar as paradas antes de avançar. 2. Editor acessível com desfazer e refazer em memória, sem expor fluxo incompleto. 3. Integração completa com cartão, avulso, Caderno, formatos, recuperação e testes de ponta a ponta. Ciclo 05 só após a última parte.

## 2. Levantamento antes de editar
- O modelo de blocos do Prompt 11 e o "/" do Prompt 10: como um bloco novo entra no documento.
- O formato .mm do Freeplane (<map> e <node> com TEXT, FOLDED, POSITION, COLOR e os filhos) e o que dele cabe no modelo do app.
- Tudo o que lê o catálogo e o modo do corpo (como no 13b).

## 3. O que muda
### 3.1 O tipo e o modo do corpo (os nomes no JSON são parada obrigatória)
- Tipo de conteúdo "Mapa mental" (proposta de id: `mapa-mental`), cujo corpo é uma lista de blocos: texto em Markdown e mapas. Cada mapa é uma árvore: a raiz e os nós com texto, filhos, dobrado ou não, lado (direita ou esquerda) e cor opcional.
- Tipo de Caderno "Mapas mentais" (proposta: `mapas-mentais`), que sugere o Mapa mental. O Caderno de Documentação aceita o Mapa mental; o Misto aceita todos.
- Validação: estrutura da árvore, limites (nós por mapa, profundidade, tamanho do texto) medidos, texto dos nós como texto (nunca HTML injetado). "Estudar esta lição" começa desligado; a revisão do conteúdo inteiro vale como nos outros tipos.
### 3.2 O documento (fluxo do AFFiNE)
- Uma página só: o título, os campos, o texto em Markdown e, no meio, um ou mais mapas, inseridos pelo "/" ("/mapa") ou por um botão da barra. Mover um bloco para cima e para baixo, apagar, duplicar.
- O mapa já nasce com a raiz em edição. Um mapa pode virar lista em tópicos e uma lista pode virar mapa (as duas formas da mesma árvore).
### 3.3 O mapa, pelo teclado (como no Freeplane) e pelo mouse (como no Miro)
- Teclado: Enter cria um irmão, Tab cria um filho, Shift+Tab sobe um nível, setas navegam, F2 ou Enter edita o texto, Espaço dobra e desdobra, Delete apaga (com desfazer), Ctrl+setas move o nó entre os irmãos.
- Mouse e toque: clicar para selecionar, arrastar um nó para outro pai, botão "+" no nó para criar filho, zoom e ajustar à tela.
- Desenho em SVG, com os ramos para a direita, para os dois lados ou para baixo, e cores dos ramos a partir dos tokens (tema claro e escuro).
- Acessibilidade: o mapa é também uma árvore (role="tree", aria-level, aria-expanded) que o leitor de tela percorre; anúncios ao criar, mover e apagar; o axe sem violações.
### 3.4 Arquivos
- "Importar do Freeplane" abre um .mm num bloco de mapa; "Baixar para o Freeplane" grava o .mm de um mapa ("Liberdade"). O que o app não guarda (ícones, nuvens, atributos) é avisado na importação.
- Avulso e Caderno: o pacote v3 e o Caderno v1 guardam o documento (campo opcional ou modo novo, conforme a regra "Formatos"; apresentar no plano o tamanho medido).
- PDF e EPUB: o texto formatado, cada mapa como imagem (SVG no EPUB; no PDF, vetor ou imagem em boa resolução) e a árvore em tópicos logo abaixo, em texto. A recuperação refaz o documento pelo pacote embutido ou registra a perda em LOSSES.
### 3.5 Tela inicial
- Cartão "Mapa mental" em "Criar conteúdo", gerado do catálogo, com a ajuda dizendo só o que existe (ícone no tamanho da parte 1c do Prompt 3). Atualizar a regra "Tela inicial" do CLAUDE.md com o cartão.

## 4. Sem perder caminhos
Cadernos e conteúdos sem mapas abrem e saem iguais; o editor do Prompt 10 e os blocos do Prompt 11 continuam iguais, com um bloco a mais.

## 5. Textos
A barra, os comandos do mapa, os avisos da importação e o cartão nos 8 idiomas. O texto dos nós é da pessoa e não é traduzido (data-i18n-ignore).

## 6. Testes
- Unitários: as operações da árvore (criar irmão e filho, subir, mover, dobrar, apagar e desfazer), a validação e os limites, a conversão mapa ↔ tópicos, a ida e volta do .mm, o tipo no Caderno de Mapas mentais, no de Documentação e no Misto, e a recusa nos outros (com "Tornar Misto").
- Um documento com texto e dois mapas faz a ida e volta idêntica (JSON, PDF e EPUB) e a recuperação; nada guardado no navegador; nenhuma requisição de rede.
- Ponta a ponta: criar pelo cartão um documento com um parágrafo, um mapa feito só com o teclado (raiz, três filhos, um neto) e outro parágrafo; salvar avulso, reabrir, adicionar a um Caderno de Documentação, baixar o .mm e importá-lo de volta; o axe em cada tela.

## 7. Critérios de aceitação
A pessoa escreve um documento com texto e mapas mentais no meio, edita o mapa só com o teclado ou só com o mouse, percorre o mapa com o leitor de tela, salva avulso, reabre, adiciona a um Caderno de Mapas mentais ou de Documentação, baixa o PDF e o EPUB com o texto, os mapas e os tópicos, e leva um mapa ao Freeplane e de volta.

## 8. Parar e perguntar
Os nomes no JSON (3.1), a demo, o tamanho dos arquivos, e se entram aqui ou ficam para depois o "/mapa" dentro do corpo da Documentação e um modo de estudo do mapa (questão 11, adiadas).

## 9. Documentação
docs/FORMATO-CADERNO.md, docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md, o README, o guia de uso (Prompts 37 e 38), a regra "Tela inicial" do CLAUDE.md e o CHANGELOG.
```
