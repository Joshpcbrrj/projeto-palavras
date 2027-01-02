# PROMPT 13 — Conteúdo livre: editor de texto e regras customizáveis

**Critério da revisão de qualidade (Decisão 94)** — Encerrar encaminhando para 13a e ciclo 05. Reservar a passagem ao C para depois do 13c.

- [ ] Feito

```txt
Escopo: o editor próprio do tipo Conteúdo livre (Decisão 81e), com o Markdown do Prompt 10 e uma barra no estilo dos editores de texto (Word, LibreOffice), e as regras associadas a ele de forma customizável: as etiquetas de funcionalidade (Prompt 7) e os campos próprios (Prompt 12) que a pessoa escolhe para cada Conteúdo livre. Fecha o Bloco B. Fica para depois: o Caderno só de notas (Decisão 65b), que o Prompt 32 confere à luz do Conteúdo livre; páginas dentro de páginas, blocos e links entre Cadernos (horizonte, Decisão 49d); o visual definitivo (Prompt 28).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 13 (a antiga etapa E04 da série E, Decisão 48), reescrita pela Decisão 81 (e). O pedido de origem (Decisão 65, durante a E02) era "o app reconhece uma nota como página, para o livro ter lições seguidas de notas, ou só notas". Com a Decisão 80, cada conteúdo tem a Nota ao final, e a "nota entre lições" passou a ser um tipo de conteúdo próprio, o Conteúdo livre, que entra em qualquer posição do Caderno pelo "Adicionar ao caderno" ("Onde entra"): as notas gerais não ganham campo de posição. A etapa base (Prompt 3) já pôs o tipo no catálogo e o cartão de criação rápida na tela inicial, com o corpo em texto simples; o Prompt 10 trouxe o modo `markdown` do corpo e o editor no estilo do Joplin; o Prompt 7, as etiquetas; o Prompt 12, os campos próprios. Decisões 50, 57, 65, 66, 69d, 80 e 81, e a regra dos formatos do CLAUDE.md (só campos opcionais na v1). Ler as descrições dos PRs do Prompt 3, do Prompt 10, do Prompt 7 e do Prompt 12 e o "Diário de aprendizado" do docs/plans/PLANO-EVOLUCAO.md.
Origem: resposta do dono do projeto à questão 06 (17/12/2026): "Eu quero que o livro aceite e informe: Conteúdo avulso, só isso. O menu principal também deve ter essa opção de criação rápida. Ali vai ser um editor normal, com menu markdown e de editores de texto como Word ou LibreOffice têm. A ideia aqui é o usuário usar esse conteúdo avulso para vários fins e que ele possa ter várias regras associadas a ele de forma customizável." No mesmo dia, o nome passou a ser "Conteúdo livre", para não confundir com "avulso" (fora do Caderno). Depende do Prompt 12.

Tarefa: Dar ao Conteúdo livre um editor de texto completo e deixar a pessoa escolher as regras de cada um, para usá-lo para vários fins.

## 1. Pré-condições
- Demo em imagem do editor do Conteúdo livre (em prompts/planejamento/saidas/telas/, com o HTML ao lado), no tema escuro e no celular, aprovada antes do código.
- Se o plano passar do tamanho de um PR revisável, propor a divisão (por exemplo, 1/2 o editor; 2/2 as regras).

## 2. Levantamento antes de editar
- O editor geral (Prompt 3), o editor Markdown do Prompt 10 (a barra, os atalhos, os comandos "/" e a prévia) e o desenho do Markdown no PDF e no EPUB.
- As etiquetas do Prompt 7 (o módulo puro e o campo) e os campos próprios do Prompt 12 (a definição no Caderno e os valores no conteúdo).
- O cartão Conteúdo livre da tela inicial (js/study/home-actions.js) e a ajuda dele.

## 3. O que muda (Decisão 81e)
### 3.1 O editor
- **Decidido:** o editor do Conteúdo livre usa o Markdown do Prompt 10 e acrescenta uma barra no estilo dos editores de texto: estilos de parágrafo (título, subtítulo, texto), negrito, itálico, sublinhado se o Markdown permitir, listas, citação, tabela, link interno e desfazer e refazer, sem a pessoa precisar saber a sintaxe. O que a barra faz vira Markdown no corpo (nenhum formato novo).
- **Analisar e propor no plano:** o que da barra de um editor de texto cabe no Markdown que o app desenha no PDF e no EPUB, e o que fica de fora (por exemplo, cor de letra e fontes), com o motivo.

### 3.2 As regras customizáveis
- **Decidido:** cada Conteúdo livre pode ligar as etiquetas de funcionalidade que fazem sentido para ele (por exemplo, a repetição espaçada) e usar os campos próprios do Caderno (Prompt 12). O padrão do Conteúdo livre é sem etiquetas e só título e corpo.
- **Analisar e propor no plano:** se a pessoa pode guardar um conjunto de regras como modelo para outros Conteúdos livres do mesmo Caderno (sem guardar nada no navegador: o modelo fica no Caderno), e o que isso pede do formato (campo opcional).

### 3.3 No livro
- **Decidido:** o livro mostra "Tipo: Conteúdo livre", o título, o corpo com a formatação do Markdown e a Nota ao final, como os outros conteúdos.

## 4. Textos
A barra, as regras, a ajuda do cartão (que passa a citar o editor completo) e as mensagens.

## 5. Testes
- O editor: cada botão da barra produz o Markdown certo, a ida e volta pelo editor, o teclado e o leitor de tela.
- As regras: etiquetas e campos próprios num Conteúdo livre; o padrão sem etiquetas; um Conteúdo livre sem regras igual ao do Prompt 3.
- Ida e volta JSON → PDF/EPUB → reabrir; recuperação com e sem perda.
- Ponta a ponta: criar um Conteúdo livre pelo cartão, formatar pela barra, ligar uma etiqueta, adicionar a um Caderno e baixar.

## 6. Critérios de aceitação
- O Conteúdo livre tem um editor de texto completo, com a barra no estilo dos editores de texto, e o que a pessoa formata aparece igual no app, no PDF e no EPUB.
- Cada Conteúdo livre usa as regras que a pessoa escolher, sem mudar nada para quem não mexe nelas.

## 7. Parar e perguntar (além do padrão)
- A demo do editor, antes do código.
- Qualquer campo novo no Caderno (o modelo de regras, por exemplo).
- Elemento da barra que pedir biblioteca ou HTML no corpo.

## 8. Documentação
README.md, docs/ARQUITETURA.md, docs/FORMATO-CADERNO.md (se houver campo novo), docs/plans/PLANO-EVOLUCAO.md e o CHANGELOG.

## Validação (roteiro manual)
Mexe no Caderno, no PDF e no EPUB: rodar o `npm run epubcheck`. No navegador (claro, escuro e celular): escrever um Conteúdo livre longo pela barra, com tabela e listas, ligar uma etiqueta, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/conteudo-livre`.
- Commit: `feat: free content editor with text editor toolbar and custom rules`.

## Relatório final (além do padrão)
O editor e a barra, o que ficou de fora, as regras e o que muda para o Prompt 28 e para o Prompt 32 (o Caderno só de notas à luz do Conteúdo livre).

Após o merge, pedir o ciclo 05 e preparar o 13a. A reorganização de 19 a 21 e a passagem ao Bloco C vêm no ciclo após 13c.
```
