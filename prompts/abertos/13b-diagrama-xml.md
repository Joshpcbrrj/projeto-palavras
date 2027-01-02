# PROMPT 13b — Diagrama XML: editor de diagramas no estilo do draw.io, simples e acessível

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em partes, uma por PR.

## Objetivo

A pessoa desenha, guarda e reabre diagramas com o teclado ou com o mouse, sem que nada saia do navegador, e leva o arquivo ao draw.io e de volta.

## Estado atual

- Os tipos vêm do catálogo em `js/config.js`, com as regras em `js/study/notebook-types.js` e o modelo de tipo do 13a.
- O editor geral, o conteúdo avulso, o `.shn`, os cartões da tela inicial e o formato final (32) já existem.
- Não há editor de desenho nem modo de apresentação.

## Pré-condições e dependências

- Depende dos Prompts 3, 7, 10, 13a, 31, 32 e 49. Vem depois do lançamento 4.0.0 e das extensões (Decisões 100d e 102f).
- Demo aprovada do editor, no claro, no escuro e no celular, com a barra, a lista acessível e o cartão novo.
- **Aviso ao dono, antes do estudo de funções:** pedir que ele ligue o `rea` e o conector do Miro no `/mcp`, porque os dois ficam desligados, e esperar a resposta. Sem eles, seguir só com a documentação pública e dizer isso na matriz. No Miro, usar só uma conta e um quadro de teste.
- Prova do maxGraph antes do plano: carrega do CDN com versão fixa e hash, sem build; tamanho medido; Chromium, Firefox e WebKit; licença conferida. Se falhar, parar e perguntar.

## Decisões

Valem 37, 41, 50, 54, 74, 80, 81, 84, 85(g, i), 98(b, d, e, f), 100(d) e 102(f), com a [questão 11](../decisoes/11-diagrama-xml-e-mapas-mentais.md). Abertas, para o quadro:

- os nomes no JSON (propostas: tipo `diagrama` e Caderno `diagramas`);
- como o tipo novo entra no formato já lançado e o que faz a extensão publicada uma versão atrás;
- se os modelos, as formas e os slides cabem nas três partes ou viram uma parte própria;
- se o "/diagrama" no corpo da Documentação entra aqui.

## Leitura específica

- Os formatos `.drawio` (`<mxfile>`, às vezes comprimido) e `<mxGraphModel>`, e o que o maxGraph lê e grava.
- **Estudo de funções (85g):** draw.io, Visual Paradigm e Miro numa matriz em texto, que serve também ao 13c e inclui modelos, formas e slides. Usar só as instruções da skill do [morluto/rea](https://github.com/morluto/rea/tree/main/.agents/skills), lida antes de instalar, os programas numa conta de teste e a documentação pública. Conferir antes as licenças de uso. Sem descompilar e sem copiar código, formas, ícones nem visual: o projeto é MIT.

## Escopo e exclusões

**Entra:** o tipo Diagrama XML e o Caderno Diagramas; edição livre; modelos prontos (fluxograma, organograma, UML e outros); biblioteca de formas; slides com modo de apresentação; importar e baixar `.drawio`; avulso, Caderno, PDF, EPUB e recuperação.

**Fora:** colaboração, serviço de rede, formas de terceiros sem licença conferida.

## Partes

1. **Viabilidade, licenças e contratos,** com exemplos de ida e volta e as paradas respondidas.
2. **Editor acessível,** com desfazer e refazer em memória, sem expor fluxo incompleto.
3. **Integração:** cartão, avulso, Caderno, arquivos, recuperação e ponta a ponta.

## Requisitos

### Tipo e corpo

- **Decidido:** o corpo é o `<mxGraphModel>` do draw.io, sem compressão. O Caderno de Documentação e o Misto aceitam o tipo.
- **Decidido:** o XML é validado: bem formado, sem DOCTYPE nem entidades, só elementos e atributos conhecidos, rótulos como texto, sem imagem nem link carregado de fora, com limite medido. Inválido não abre e diz por quê. Atributo desconhecido é descartado com aviso.
- **Decidido:** "Estudar este conteúdo" começa desligado.

### Barra

- **Decidido (98b):** edição livre: formas, ligações com seta, rótulo e estilo, selecionar, mover, redimensionar, duplicar, apagar, alinhar, distribuir, ordem de camadas, cores dos tokens, zoom, ajustar à tela e grade.
- **Decidido (98b):** "mais simples" é a organização do menu, com rótulos escritos, sem tirar funções.

### Acessibilidade, o centro do pedido

- **Decidido:** tudo pelo teclado: Tab entre as formas, setas movem, Shift+setas redimensionam, Enter edita o texto e um atalho liga a forma a outra escolhida numa lista.
- **Decidido:** a "lista do diagrama" mostra formas e ligações em texto ("Início → Decisão: sim"), editável e sincronizada com o desenho, e sai também no livro.

### Slides

- **Decidido (98d):** um módulo só, reaproveitado pelo 13c e pelo 13d: escolher partes, ordenar e apresentar, dentro do modo de visualização (85i).

### Arquivos

- **Decidido:** importar `.drawio` e `.xml`, comprimidos ou não, com `DecompressionStream` se bastar. Baixar em `.drawio`.
- **Decidido:** no PDF e no EPUB, o desenho e a lista em texto logo abaixo, juntos no mesmo PR.

### Parar e perguntar

Os nomes no JSON, o resultado da prova do maxGraph, a compatibilidade com a versão publicada, o tamanho dos arquivos e cada licença que não for clara.

## Contratos e fluxos

- Cadernos sem diagramas abrem e saem iguais.
- Importar um arquivo inválido ou grande demais não muda o conteúdo aberto.
- Numa versão do app sem o tipo, o arquivo é recusado com a orientação de atualizar, sem perder dados.
- A recuperação refaz o diagrama ou registra a perda.

## Privacidade e acessibilidade

Nenhuma requisição além do CDN fixo. Anúncios ao criar, ligar e apagar; `prefers-reduced-motion` na apresentação; barra e lista em abas no celular; 320 px; 8 idiomas. O texto das formas não é traduzido.

## Testes e aceite

- **XML:** DOCTYPE, entidades, HTML no rótulo, imagem externa, tamanho no limite e um acima, atributo desconhecido.
- **Ida e volta:** `.drawio` comprimido e não comprimido, `.shn`, JSON; PDF e EPUB com `npm run epubcheck`.
- **Tipos:** Diagramas, Documentação e Misto aceitam; os outros recusam com "Tornar Misto".
- **Compatibilidade:** o arquivo na extensão publicada.
- **Ponta a ponta com axe:** três formas e duas ligações só com o teclado, salvar, reabrir, adicionar a um Caderno de Documentação, apresentar, baixar o `.drawio` e importar de volta.
- **Aceite:** um fluxograma feito só com o teclado ou só com o mouse, lido na lista em texto e aberto no draw.io e de volta sem perda do que o app desenha.

## Documentação

Página nova da funcionalidade, os formatos, a arquitetura, o README, o guia de uso (fonte), a Content-Security-Policy, `js/config.js` (CDN e hash), a regra da tela inicial e o CHANGELOG, nos destinos que o Prompt 34 criou.

## Rastreabilidade

ID 13b da matriz. Critério da revisão de qualidade (Decisão 94): separar viabilidade, contrato e edição, com diagrama simples, descrição acessível e ida e volta do XML. Incorporados: os ajustes das Decisões 85(g) e 98 e o 12.5 (desfazer).

## Encerramento

Branches `feat/diagram-contract`, `feat/diagram-editor` e `feat/diagram-integration`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 13c.
