# PROMPT 13c — Mapa mental: tela de desenho com as ferramentas do Freeplane

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Em três partes, uma por PR.

## Objetivo

A pessoa monta mapas mentais com a rapidez do teclado ou com o mouse, guarda, apresenta por partes e leva o arquivo ao Freeplane e de volta.

## Estado atual

- O 13b entregou a tela de desenho, a lista acessível, os slides e a matriz de funções, que já inclui o Miro.
- O "/" da Documentação (Prompt 10) aceita blocos novos.
- Não há tipo nem bloco de mapa mental.

## Pré-condições e dependências

Depende dos Prompts 3, 7, 10, 11, 13a e 13b. Demo aprovada, no claro, no escuro e no celular, com o mapa, a árvore acessível, o bloco na Documentação e o cartão novo.

## Decisões

Valem 37, 50, 54, 74, 80, 81, 84, 85(h, i), 98(c, d, f), 100(d) e 102(f, k), com a [questão 11](../decisoes/11-diagrama-xml-e-mapas-mentais.md). A Decisão 98(c) revê a 84(b): o documento com texto e mapas no meio passou para a Documentação. Abertas, para o quadro:

- os nomes no JSON (propostas: tipo `mapa-mental` e Caderno `mapas-mentais`);
- os limites medidos de nós, de profundidade e de texto;
- o que reaproveitar do 13b no desenho e o que é próprio do mapa;
- um modo de estudo que esconde ramos: agora, depois ou nunca;
- o desenho à mão, ideia sem compromisso da 102(k).

## Leitura específica

O formato `.mm` do Freeplane (`<map>` e `<node>` com texto, dobra, posição e cor). O [Freeplane](https://github.com/freeplane/freeplane) é GPL: serve de referência de uso e de formato, e nenhum código é copiado.

## Escopo e exclusões

**Entra:** o tipo Mapa mental e o Caderno Mapas mentais; a edição do mapa; estilos; slides das partes; o bloco "/mapa" na Documentação; importar e baixar `.mm`; avulso, Caderno, PDF, EPUB e recuperação.

**Fora:** quadro livre do AFFiNE, colaboração, serviço de rede, ícones, nuvens e atributos do Freeplane que o app não guarda.

## Partes

1. **Contrato e árvore,** com o `.mm` de ida e volta e as paradas respondidas.
2. **Editor acessível,** com desfazer e refazer em memória, sem expor fluxo incompleto.
3. **Integração:** cartão, "/mapa", avulso, Caderno, arquivos, recuperação e ponta a ponta.

## Requisitos

### Modelo

- **Decidido (98c):** o corpo é o mapa, uma árvore: a raiz e os nós com texto, filhos, dobrado ou não, lado e cor opcional. O texto dos nós é sempre texto.
- **Decidido:** Mapas mentais, Documentação e Misto aceitam o tipo. "Estudar este conteúdo" começa desligado.
- **Decidido:** o bloco "/mapa" usa o mesmo modelo e o mesmo editor.

### Teclado, como no Freeplane

- **Decidido:** Enter cria um irmão, Tab um filho, Shift+Tab sobe um nível, setas navegam, F2 edita, Espaço dobra, Delete apaga e Ctrl+setas mudam a ordem. O mapa nasce com a raiz em edição.
- **Decidido:** Tab só cria nós com o mapa em edição. Esc sai do mapa, para não prender o foco, e a ajuda diz isso.

### Mouse, toque e visualização, como no Miro

- **Decidido (85h):** selecionar, arrastar para outro pai, botão "+", redimensionar; zoom por teclado, roda e pinça; ajustar à tela.
- **Decidido (85h, 98d):** slides das partes escolhidas e ordenadas pela pessoa, com o módulo do 13b.

### Texto equivalente

- **Decidido:** o mapa é também uma árvore acessível (`role="tree"`, com nível e estado) e pode virar lista em tópicos e voltar.

### Arquivos

- **Decidido:** importar e baixar `.mm`. O que o app não guarda é avisado antes de importar.
- **Decidido:** no PDF e no EPUB, o desenho e os tópicos em texto logo abaixo, juntos no mesmo PR.

### Parar e perguntar

Os nomes no JSON, a compatibilidade com a versão publicada, o tamanho dos arquivos e biblioteca nova.

## Contratos e fluxos

- As operações da árvore são funções puras, com desfazer. Mover um nó para dentro dele mesmo é recusado.
- Um `.mm` com DOCTYPE, entidades ou acima do limite é recusado sem mudar o que está aberto.
- Cadernos e Documentações sem mapas abrem e saem iguais.
- Numa versão do app sem o tipo, o arquivo é recusado com a orientação de atualizar.

## Privacidade e acessibilidade

Nenhuma requisição de rede. Anúncios ao criar, mover, dobrar e apagar; ramos que não dependem só da cor; `prefers-reduced-motion`; 320 px; 8 idiomas. O texto dos nós não é traduzido.

## Testes e aceite

- **Árvore:** criar, subir, mover, dobrar, apagar e desfazer; apagar a raiz; limites no valor exato e um acima; mapa ↔ tópicos.
- **Arquivos:** `.mm` de ida e volta e com recursos que o app não guarda; `.shn`, JSON, PDF e EPUB com `npm run epubcheck`; recuperação ou perda registrada.
- **Tipos:** os três Cadernos aceitam; os outros recusam com "Tornar Misto".
- **Ponta a ponta com axe:** um mapa com raiz, três filhos e um neto só pelo teclado; salvar, reabrir, inserir "/mapa" numa Documentação, apresentar, baixar o `.mm` e importar.
- **Aceite:** o leitor de tela percorre o mapa na mesma ordem dos tópicos, e o Freeplane abre o arquivo com a mesma árvore.

## Documentação

Página nova da funcionalidade, a da Documentação, os formatos, a arquitetura, o README, o guia de uso (fonte), a regra da tela inicial e o CHANGELOG, nos destinos que o Prompt 34 criou.

## Rastreabilidade

ID 13c da matriz. Critério da revisão de qualidade (Decisão 94): reutilizar a estrutura de nós quando adequada e fixar a leitura pelo teclado e a ordem do texto. O encerramento do Bloco B passou ao 13a (100d). Incorporados: os ajustes das Decisões 85(h) e 98, o "/mapa" e o 12.5 (desfazer).

## Encerramento

Branches `feat/mind-map-contract`, `feat/mind-map-editor` e `feat/mind-map-integration`; commits `feat: …` com o mesmo assunto. Depois do merge da última parte, o ciclo 05 e o Prompt 13d.
