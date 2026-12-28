# Decisão pendente 11 — Tipos Diagrama XML e Mapa mental

- [x] Respondida (18/12/2026; virou a [Decisão 84](../../DECISOES.md))

Origem: pedido do dono do projeto em 18/12/2026, durante o Prompt 3 (parte 1b).

## Contexto

Palavras do dono, sobre o diagrama: "Pensei em um novo tipo de conteúdo, para além do que já temos. O tipo novo seria XML. Ele seria um menu para editar igual temos no [draw.io](https://github.com/jgraph/drawio). Aqui eu quero as mesmas funcionalidades, mas de formas mais acessíveis e mais simples. Podemos aqui usar o editor geral + essa nova barra para editar e fazer o fluxo do draw.io. O tipo é Diagrama XML. Quero que esteja na tela principal e que dê para fazer avulso ou adicionar a um caderno existente. Esse caderno pode ser do tipo diagrama, mas ele deve funcionar também em um caderno de documentação."

Sobre a tela inicial: "Na tela principal, você pode reduzir o tamanho dos ícones de Idiomas, Documentação, Ler, Diário, Música e Conteúdo livre."

Sobre o mapa mental: "Também queria um tipo de mapas mentais, que pode ter a funcionalidade do editor geral + funcionalidades desse software aqui: [Freeplane](https://github.com/freeplane/freeplane). O tipo de conteúdo deve ter um caderno próprio de: Mind maps, ou mapas mentais em português. Ele deve aceitar conteúdos únicos desse tipo, mas ele também pode ser aceito no caderno do tipo documentação."

E, na mesma sessão: "Para adicionar uma outra referência para os mapas mentais, tenho esse software aqui: [AFFiNE](https://github.com/toeverything/affine). Ele combina uma parte de texto, mas você pode fazer mapas mentais no meio. Quero que o fluxo do tipo de conteúdo mind map siga o estilo dele. Vai ser um documento direto, mas que você pode escrever mapas mentais, como no Miro ou Freeplane, mas também dá para pôr o texto em Markdown corrido. A soma das funcionalidades daria exatamente o AFFiNE."

## Quadro

- **Confirmado pelo pedido:** os tipos "Diagrama XML" e "Mapa mental", no editor geral com uma barra própria; avulso ou num Caderno; Cadernos próprios ("Diagramas" e "Mapas mentais"), e os dois tipos aceitos também no Caderno de Documentação (e no Misto, que aceita todos); ícones menores nos cartões da tela inicial.
- **Evidência:** o catálogo em `js/config.js` (`LESSON_TYPE_CATALOG`, `NOTEBOOK_TYPE_CATALOG`); o editor geral e o pacote v3 com `tipoConteudo` e `campos` (Prompt 3, 1a e 1b); os modos do corpo (texto; Markdown no Prompt 10; blocos no Prompt 11); a regra "Liberdade" e a Decisão 54 (nada sai do navegador); a licença do projeto (MIT); `.content-card__icon` com 44 px em `css/screens/home.css`.

| #   | Questão                     | Alternativas                                                                                                                                                                               | Resposta do dono (18/12/2026)                       |
| --- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| D1  | Motor do diagrama           | A. maxGraph (Apache 2.0, o motor do draw.io), com versão fixa, e uma barra nossa simples e acessível, gravando o XML do draw.io. B. Embutir o draw.io num iframe. C. Editor nosso do zero. | **A** (recomendada)                                 |
| D2  | Motor do mapa mental        | A. Editor nosso, por teclado (Enter, Tab, como no Freeplane), desenhado em SVG, lendo e gravando o `.mm` do Freeplane. B. Biblioteca pronta de desenho. C. Só a lista em tópicos.          | **A** (recomendada), no fluxo do AFFiNE (ver acima) |
| D3  | Posição na fila             | A. Prompts 13b e 13c, depois do 13a, fechando o Bloco B, antes dos 31 e 32. B. Depois do lançamento 4.0.0.                                                                                 | **A** (recomendada)                                 |
| D4  | Quando reduzir os ícones    | A. Na parte 1c do Prompt 3 (3.45.0), com uma demo aprovada antes (44 → 32 px). B. Junto com o 13b. C. No Prompt 28.                                                                        | **A** (recomendada)                                 |
| D5  | Mapa mental na tela inicial | A. Cartão próprio em "Criar conteúdo". B. Dentro de "Mais tipos".                                                                                                                          | **A** (recomendada)                                 |

- **Por que não o iframe do draw.io:** o conteúdo passaria por um site de terceiros, contra a "Liberdade" e a Decisão 54, e a tela não ficaria mais simples nem mais acessível.
- **Por que não copiar o Freeplane:** ele é GPL e em Java; o projeto é MIT. O editor é escrito do zero a partir do formato `.mm`. O AFFiNE e o Miro são referência de fluxo, sem copiar código.

## Adiadas (com marco de retomada)

- Inserir um diagrama ou um mapa dentro do corpo de uma Documentação (um "/diagrama" e um "/mapa" no editor do Prompt 10): no plano dos Prompts 13b e 13c.
- Um modo de estudo próprio do mapa mental (esconder ramos e lembrar): no plano do 13c, ou no Bloco G. Até lá, a revisão vale para o conteúdo inteiro ("Lembrei" e "Preciso rever"), e "Estudar esta lição" começa desligado nos dois tipos.

## Prompts afetados

3 (1c: os ícones), 7, 10, 11, 13a, 13b, 13c, 28, 31, 32, 37 e 38.

## Resposta do dono

Respondida em 18/12/2026, todas as recomendadas (D1 a D5), mais a referência do AFFiNE para o fluxo do mapa mental. Virou a Decisão 84.

> **Ajuste de 18/12/2026 (Decisão 85g):** além do draw.io, o [Visual Paradigm](https://www.visual-paradigm.com/) (software proprietário: só referência de funções, sem copiar código, formas, ícones nem o visual) é referência das funções do Diagrama XML.

> **Ajuste de 20/12/2026 ([Decisão 98](../../DECISOES.md), que revê a 84(b)):** o fluxo do AFFiNE (texto corrido com mapas no meio) passa do Mapa mental para a Documentação, que ganha os blocos com "/", o Mermaid, o linktree e os slides. O Mapa mental vira uma tela de desenho como a do Diagrama XML, com as ferramentas do Freeplane. O Diagrama XML soma o Miro ao draw.io, com edição livre, modelos prontos, biblioteca de formas e slides. Das adiadas acima, o "/mapa" fica confirmado (no 13c); o "/diagrama" e o modo de estudo do mapa continuam no plano do 13b e do 13c.

> **Ajuste de 27/12/2026 ([Decisões 100(d) e 102(f, k)](../../DECISOES.md)):** a D3 foi revista: o 13b e o 13c vêm depois do lançamento e das extensões, e os dados deles ficam fora do contrato do 31. Os slides e o linktree da Documentação são o [Prompt 13d](../abertos/13d-slides-e-linktree-da-documentacao.md). O desenho à mão pode ser avaliado no 13c, sem compromisso.
