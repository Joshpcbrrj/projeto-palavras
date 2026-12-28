# Conflitos e sobreposições da nova visão

Levantamento feito ao trazer os documentos do Notion para o repositório (07/12/2026). É o ponto de partida da etapa 02 do planejamento ([../02-visao-e-decisoes.md](https://github.com/Joshpcbrrj/projeto-palavras/blob/6dd2c881285167c6b5422c569ccbdf30f3bfd561/prompts/planejamento/02-visao-e-decisoes.md)), que confirma cada item no código e leva os conflitos ao dono do projeto. Até lá, valem o `CLAUDE.md` e o `DECISOES.md`.

> **Situação em 10/12/2026:** todas as linhas abaixo (C1 a C10) e as ideias novas do Notion (N1 a N10, seção 4) foram decididas nas Decisões 47 e 49 a 63. O resumo está em [../saidas/02-decisoes.md](../saidas/02-decisoes.md). As tabelas ficam como registro do levantamento.

## 1. Conflitos com regras atuais

Cada linha precisa de uma decisão do dono do projeto antes de virar requisito. Nenhum prompt de implementação pode pressupor a coluna "Visão" sem essa decisão registrada em `DECISOES.md`.

| #   | Visão (docs 02 a 05)                                                                                                                            | Regra atual                                                                                                                                                                                                          | Onde está a regra                                                |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| C1  | ~~O app passa a se chamar SkillHNotes~~                                                                                                         | **Resolvido pela Decisão 47 (07/12/2026):** o nome é **SkillHNotes**, com H maiúsculo; o LLBY sai. Os prompts pendentes já foram atualizados                                                                         | `DECISOES.md` (Decisão 47), Prompt 46                            |
| C2  | Cadernos para qualquer finalidade: poesia, música, cifras, diário, anotações, estudos em geral; editor de notas no estilo Joplin ou Google Keep | "Cada funcionalidade precisa ajudar a aprender"; o app é de estudo de palavras, frases e textos com áudio                                                                                                            | Decisão 37, `CLAUDE.md` (Filosofia)                              |
| C3  | "Garantir compatibilidade com os cadernos já existentes", migração automática ou assistida                                                      | Sem migração nem leitura da versão anterior até o formato final; o Prompt 46 leva o Caderno à v2 e os v1 deixam de abrir; o Prompt 47 remove a leitura antiga; a leitura da versão anterior só volta com o Prompt 65 | `CLAUDE.md` (Formatos), Decisões 5, 13 e 24, Prompts 46, 47 e 65 |
| C4  | Inserir imagens por URL, "referências externas", vídeo por referência                                                                           | O app não busca conteúdo de terceiros pela pessoa; CSP fechada a origens novas                                                                                                                                       | Decisões 37 e 38, `CLAUDE.md` (Liberdade e CSP)                  |
| C5  | Histórico de atividade (últimas lições abertas), biblioteca geral do app, busca em "todos os cadernos disponíveis no aplicativo"                | Nada é salvo no site; progresso e conteúdo só existem nos arquivos que a pessoa baixa; a busca é nos Cadernos abertos                                                                                                | `CLAUDE.md` (Dados do usuário), Decisões 44 e 45, Prompt 84      |
| C6  | Imagens e mídias dentro do Caderno (pacote com pasta de mídias)                                                                                 | O Caderno é um JSON embutido em PDF/EPUB; a janela de mudanças da v1 fechou (só campos opcionais)                                                                                                                    | `docs/FORMATO-CADERNO.md`, Prompt 12, `CLAUDE.md` (Formatos)     |
| C7  | Partituras (MusicXML, ABC), metrônomo, rolagem por BPM                                                                                          | Nova CDN ou biblioteca exige versão fixa em `CDN` e CSP atualizada; nada disso existe hoje                                                                                                                           | `CLAUDE.md` (Convenções e CSP)                                   |
| C8  | Marcação "Difícil"                                                                                                                              | Os termos da revisão não usam "fácil" e "difícil"                                                                                                                                                                    | `CLAUDE.md` (Termos da revisão)                                  |
| C9  | O pacote de auditoria geral (12/2026) fala em chegar ao "SkillHNotes v1.0"                                                                      | O rebrand sai na 4.0.0, pela `release/4.0.0`; todo PR sobe a versão                                                                                                                                                  | Decisões 15, 21 e 34, `CLAUDE.md` (Regras de todo PR)            |
| C10 | O pacote pede atualizar o Notion no fim, para refletir o estado do projeto                                                                      | O repositório é a fonte das decisões; o `contexto/` é uma cópia do Notion de 07/12/2026; não há regra sobre quem acompanha quem                                                                                      | `prompts/planejamento/README.md` (Fontes e confiabilidade)       |

### Ponto de ordem (não é conflito, mas decide a sequência)

O Prompt 46 fecha o **formato final** do Caderno. Depois dele, qualquer mudança no formato exige a leitura da versão anterior (Prompt 65). Por isso, os campos que a visão pede no modelo de dados (modalidade do caderno, tipo da lição, etiquetas, campos por modalidade) precisam ser desenhados **antes do Prompt 46**, mesmo que as telas venham depois. Da mesma forma, a identidade visual (doc 04) é insumo do Prompt 43 (redesign), que também vem antes do 46.

## 2. Ideias que já têm prompt na fila

Antes de criar um prompt novo para estas ideias, a etapa de planejamento confere o prompt existente e decide se basta ajustá-lo.

| Ideia (doc 02 ou 03)                                       | Prompt existente |
| ---------------------------------------------------------- | ---------------- |
| Importar TXT, MD, legendas, EPUB e PDF escolhendo o trecho | 32, 33           |
| Letras de música, poema, "meu texto" e outras origens      | 34, 35, 36, 73   |
| Tradução embaixo de cada linha, em fonte menor e discreta  | 36, 39           |
| Redesign visual, temas claro e escuro                      | 43               |
| Rebrand e formato final                                    | 46, 47           |
| Histórico de revisões                                      | 67               |
| Estatísticas de estudo                                     | 68               |
| Glossário pessoal por caderno                              | 71, 72           |
| Coleções, índice por tema, sumário inteligente             | 73               |
| Estilo do caderno, temas de exportação                     | 75               |
| Compartilhar uma lição                                     | 76               |
| Karaokê e repetição de trechos                             | 78               |
| Cartões para imprimir, uma frase por vez                   | 80               |
| Mover e copiar lições entre Cadernos                       | 82               |
| Busca                                                      | 84               |
| Gravar a própria voz e comparar                            | 86               |

## 3. Ideias sem prompt na fila

Editor Markdown com pré-visualização, editor por blocos, modalidades de caderno e de lição, campos personalizados, modelos de caderno, etiquetas e favoritos, anotações em trechos, relações entre lições, duplicar e variações de lição, imagens e biblioteca de mídias, cifras, tablaturas, partituras, transposição, metrônomo, modo de apresentação, leitor de cadernos, modo sem distrações, exportação para Markdown e TXT, compartilhamento de modelos.

## 4. Ideias novas do Notion (10/12/2026)

A página "Novas ideias" do Notion foi editada em 10/12/2026, depois da cópia de 07/12. A auditoria geral ([../saidas/01-diagnostico.md](../saidas/01-diagnostico.md)) levantou estes itens, e as decisões estão ao lado.

| #   | Ideia                                                                  | Regra que tocava                                        | Decisão |
| --- | ---------------------------------------------------------------------- | ------------------------------------------------------- | ------- |
| N1  | Revisão por Caderno: escada, intervalo fixo de 1 a 360 dias ou nenhuma | `CLAUDE.md` ("não criar outra escada"), Decisão 33 (A5) | 53      |
| N2  | App instalado funcionando sem internet                                 | `CLAUDE.md` ("não prometer offline")                    | 54      |
| N3  | Biblioteca com até cinco Cadernos num JSON                             | Decisão 44 (um arquivo por Caderno)                     | 58      |
| N4  | Editor Markdown no estilo Joplin, blocos e subpáginas                  | HTML seguro (`dom.js`), PDF desenhado pelo jsPDF        | 57, 49  |
| N5  | Notas pessoais no fim do Caderno, com contador de edições              | Nenhuma (campo opcional)                                | 57      |
| N6  | Caderno de Matemática, com calculadora e LaTeX                         | CDN e CSP                                               | 60      |
| N7  | Tailandês e laosiano                                                   | Decisão 41 (forma latina em cima)                       | 59      |
| N8  | Referências novas para o README                                        | Decisão 46 (lista fechada, sem trechos de letras)       | 63      |
| N9  | Renomear os identificadores (Prompt 16) × visão 02, §2                 | Decisão 34(d)                                           | 61(c)   |
| N10 | Caderno de discografia                                                 | Decisão 38 (o app não busca conteúdo)                   | 56      |
