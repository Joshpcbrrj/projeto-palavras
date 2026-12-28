# PROMPT 13d — Slides e linktree da Documentação

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78).

## Objetivo

A pessoa transforma uma Documentação em apresentação e reúne links numa página só, sem sair do app.

## Estado atual

O Prompt 10 entregou a Documentação por blocos, com "/", código e Mermaid. O 13b fez o módulo de slides com modo de apresentação, e o 13c trouxe o bloco "/mapa". Os links externos clicáveis ainda não foram decididos.

## Pré-condições e dependências

Depende dos Prompts 10, 13b e 13c. Demo aprovada dos slides, da apresentação e do bloco de linktree.

## Decisões

Valem 37, 54, 85(i), 98(a, d, f), 100(e, p) e 102(f). Abertas, para o quadro:

- **bloqueia o linktree:** se os links externos ficam clicáveis, em quais endereços e com qual aviso. Sem essa resposta, o PR leva só os slides;
- como o texto vira slides (por título, por separador ou por escolha de blocos);
- como os slides saem no PDF e no EPUB;
- os nomes no JSON.

## Escopo e exclusões

**Entra:** criar, ordenar e apresentar slides de uma Documentação, reaproveitando o módulo do 13b; o bloco de linktree; o PDF, o EPUB e a recuperação dos dois.

**Fora:** animações, apresentação remota, notas do apresentador, prévia de sites e ícones buscados na web.

## Requisitos

- **Decidido (98d):** um módulo só de slides para os três tipos. Se ele não servir à Documentação, parar e perguntar antes de criar outro.
- **Decidido (85i):** a apresentação entra no modo de visualização do conteúdo, sem mudar o texto.
- **Decidido (98a):** o linktree é um bloco do "/", com uma lista de links com título e endereço.
- **Decidido (100p):** nada é carregado de fora na prévia, na apresentação nem na exportação. Um endereço só é aberto pela ação da pessoa.
- **Decidido:** endereço com esquema fora da lista aprovada fica como texto.
- **Parar e perguntar:** mudança incompatível de formato; o conteúdo novo abrir de forma errada na versão anterior ou na extensão publicada.

## Contratos e fluxos

- Uma Documentação sem slides nem linktree abre e sai igual.
- Editar o texto atualiza os slides. Apagar um bloco usado num slide não deixa slide quebrado.
- Sair da apresentação volta ao mesmo ponto do texto, com o foco no botão que a abriu.

## Privacidade e acessibilidade

Nenhuma requisição de rede. Apresentação pelo teclado (setas, Início, Fim e Esc), posição anunciada, sem prender o foco, `prefers-reduced-motion`, conteúdo legível em 320 px, 8 idiomas.

## Testes e aceite

- Slides: texto vazio, um bloco, bloco maior que a tela, ordem trocada, bloco apagado.
- Linktree: endereço válido, inválido, com esquema proibido e escrita não latina.
- Ida e volta do `.shn` e do JSON; PDF e EPUB com `npm run epubcheck`; recuperação ou perda registrada.
- **Ponta a ponta com axe:** criar os slides, apresentar só com o teclado, sair e baixar.
- **Aceite:** a apresentação e o texto mostram o mesmo conteúdo, sem edição dupla.

## Documentação

A página da Documentação em `docs/funcionalidades/` (ou o destino dela depois do Prompt 34), os formatos, a arquitetura, o guia de uso (fonte) e o CHANGELOG.

## Rastreabilidade

ID novo das Decisões 98(a, d), 100(e) e [102(f)](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): um só módulo de slides e nenhum carregamento externo.

## Encerramento

Branch `feat/documentation-slides`; commit `feat: present documentation as slides and add the link list block`. Depois do merge, o ciclo 05 e o Prompt 56.
