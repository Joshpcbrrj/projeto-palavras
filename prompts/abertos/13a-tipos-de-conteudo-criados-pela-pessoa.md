# PROMPT 13a — Tipos de conteúdo criados pela pessoa (modelos)

**Critério da revisão de qualidade (Decisão 94)** — Definir como reabrir um modelo desconhecido sem perder valores. Preservar o modelo no arquivo.

- [ ] Feito

```txt
Escopo: a pessoa cria tipos de conteúdo próprios: um nome, uma lista de campos (rótulo escrito por ela, formato, ordem e valor inicial opcional) e o modo do corpo. O Título sempre existe. Ao criar um conteúdo do tipo, o editor geral mostra exatamente esses campos (por exemplo, Notícia: Título, Data e Local de onde fala). O tipo vale no editor geral, no "Adicionar ao caderno", no "Editar caderno", no card, no PDF, no EPUB e na recuperação, e vai de um Caderno a outro por um arquivo de modelo. Os tipos do app (Diário, Documentação, Receita, Cifra…) passam a ser descritos pelo mesmo modelo. Fica para depois: formatos de campo além de texto curto, data e ano; modos de estudo novos (são código); galeria de modelos de terceiros (princípio "Liberdade": o app não busca conteúdo por ela); o visual definitivo (Prompt 28).

Contexto: Projeto SkillHNotes, Prompt 13a (entra depois do 13 sem renumerar a fila, como o 2a; fecha o Bloco B). Questão prompts/decisoes/10-tipos-criados-pela-pessoa.md (respondida em parte em 17/12/2026; os pontos abertos são retomados no ciclo 05 do Prompt 3). O catálogo em js/config.js (LESSON_TYPE_CATALOG, LESSON_FIELDS, FIELD_FORMATS, NOTEBOOK_TYPE_CATALOG) e as regras em js/study/notebook-types.js; o modelo de campo e os campos próprios do Prompt 12; as etiquetas de funcionalidade do Prompt 7; os modos do corpo (texto; markdown no Prompt 10; blocos nos Prompts 11a e 11b); o editor geral e js/study/home-actions.js (Prompt 3); o pacote v3 com tipoConteudo, campos e etiquetas (Prompt 3, 1b); a recuperação (js/study/notebook-recovery.js e LOSSES). Decisões 37, 50, 55 (d), 69 (d), 81 e 83. Ler os relatórios dos Prompts 3, 7, 12 e 13.
Origem: pedido do dono do projeto em 17/12/2026, durante o Prompt 3 (1/2): "esses tipos devem ter um modelo, para que uma ferramenta crie tipos novos que entrem fácil na ideia", com o exemplo da notícia (Título, Data e Local de onde fala).
Depende dos Prompts 7, 10, 11a, 11b, 12 e 13. Vem antes dos Prompts 31 e 32: o tipo entra no contrato e no formato final sem migração.

Tarefa: dar à pessoa uma ferramenta para criar, editar, levar e apagar tipos de conteúdo próprios, sem perder nenhum caminho e sem guardar nada no navegador.

## 1. Pré-condições e divisão
- Prompts 7, 12 e 13 mesclados; os pontos abertos da questão 10 respondidos.
- Demo da ferramenta (prompts/planejamento/saidas/telas/), no tema escuro e no celular, aprovada antes do código.
- Propor a divisão se passar de um PR revisável (por exemplo: 1/2 o modelo e a ferramenta; 2/2 o PDF, o EPUB, a recuperação e o arquivo de modelo).

## 2. Levantamento antes de editar
- Tudo o que lê o catálogo: o validador, o PDF, o EPUB, a recuperação, o editor geral, a tela inicial, js/ui/lessonDetailsForm.js e o Gerenciar.
- O que ainda é amarrado a um tipo específico (ajudas, rotas, regras de aceitação) e o que precisa virar dado.
- O tamanho do Caderno com N tipos próprios (limites).

## 3. O que muda
### 3.1 O modelo de tipo (decidido; os nomes no JSON são parada obrigatória)
- Tipo = nome + campos (o modelo de campo do Prompt 12: rótulo, formato texto curto, data ou ano, ordem e valor inicial opcional) + modo do corpo + etiquetas padrão (Prompt 7). O Título sempre existe.
- Os tipos do catálogo são descritos pelo mesmo modelo, num caminho só.
- Apresentar no plano: os nomes dos campos, os limites (quantidade de tipos, de campos e tamanho dos rótulos), o que o validador recusa e o tamanho medido.
### 3.2 Onde mora (a resposta da questão 10)
- Campo opcional do Caderno v1, cópia no conteúdo avulso (pacote v3, campo opcional) e um arquivo de modelo (.json) para levar o tipo a outro Caderno.
### 3.3 A ferramenta
- Criar a partir de um tipo existente ("Copiar este tipo") ou do zero sobre um modo do corpo; editar; apagar (a resposta da questão 10 para os conteúdos que usam o tipo).
- Onde fica: o "Editar caderno" e o "Mais tipos" da tela inicial (com um Caderno ou um modelo aberto).
### 3.4 Livro e recuperação
- "Tipo: <nome da pessoa>" e os campos com os rótulos da pessoa no livro, sem tradução; a recuperação refaz o tipo pela definição embutida ou registra a perda em LOSSES.

## 4. Sem perder caminhos
Cadernos e conteúdos sem tipos próprios abrem e saem iguais; os tipos do catálogo continuam iguais.

## 5. Textos
A ferramenta nos 8 idiomas; os nomes dos tipos e os rótulos dos campos da pessoa não são traduzidos (data-i18n-ignore).

## 6. Testes
Criar, editar, apagar e levar um tipo; um conteúdo de tipo próprio faz a ida e volta idêntica (JSON, PDF e EPUB) e a recuperação; colisão de id; limites; Caderno sem tipos próprios igual; nada guardado no navegador; ponta a ponta da ferramenta (criar a Notícia, escrever um conteúdo, adicionar a um Caderno, baixar e reabrir).

## 7. Critérios de aceitação
A pessoa cria um tipo, escreve um conteúdo dele com exatamente os campos do tipo, adiciona a um Caderno, baixa, reabre e leva o tipo a outro Caderno. O Caderno continua na v1, e o pacote, na v3, só com campos opcionais.

## 8. Parar e perguntar
O modelo de tipo no JSON (3.1), a demo da ferramenta e qualquer comportamento novo que pareça exigir código por tipo.

## 9. Documentação
docs/FORMATO-CADERNO.md, docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md, o guia de uso (Prompts 37 e 38) e o CHANGELOG.
```
