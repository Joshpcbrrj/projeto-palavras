# 03 — SkillHNotes: Ideias complementares para avaliação

> **Documento de contexto, não é prompt.** Veio do Notion do dono do projeto (07/12/2026) e foi guardado aqui sem mudanças no conteúdo, exceto a grafia do nome, que segue a Decisão 47 (SkillHNotes, com H maiúsculo). É uma visão em construção: nada aqui está aprovado nem é requisito até virar decisão em `DECISOES.md` (etapa 02 do planejamento). Os pontos em que este texto contraria o `CLAUDE.md` ou o `DECISOES.md` estão em [CONFLITOS-E-SOBREPOSICOES.md](CONFLITOS-E-SOBREPOSICOES.md); enquanto não forem decididos, valem as regras atuais.

Este documento reúne ideias adicionais que podem enriquecer o SkillHNotes. Elas devem ser avaliadas criticamente, considerando utilidade, complexidade, compatibilidade com a arquitetura existente, dependências técnicas e possível sobreposição com recursos já existentes ou previstos no documento **02 — Visão e proposta de expansão**.

As ideias apresentadas não são requisitos obrigatórios nem representam uma aprovação prévia para implementação. O objetivo é ampliar as possibilidades do projeto e permitir uma avaliação mais completa antes da definição do planejamento técnico.

O Claude deverá considerar a proposta geral do SkillHNotes, as decisões estabelecidas nos documentos anteriores e o estado real do código. Também deverá ter liberdade para recomendar alternativas mais simples ou descartar ideias que não tragam benefícios suficientes.

As sugestões devem ser analisadas como possibilidades para a evolução do produto, e não como uma lista de funcionalidades que precisam ser implementadas integralmente. É importante considerar também a experiência de uso, a simplicidade da interface, a manutenção do projeto e a possibilidade de evolução gradual.

## 1. Diferentes modos de interação com uma lição

Uma mesma lição poderia oferecer modos diferentes de interação:

- Ler;
- Ouvir;
- Estudar;
- Memorizar;
- Praticar;
- Fazer anotações.

O conteúdo seria o mesmo, mas a forma de interação mudaria conforme a finalidade.

Avaliar como esses modos poderiam funcionar sem duplicar o conteúdo ou criar estruturas desnecessariamente complexas.

## 2. Anotações em trechos específicos

Permitir selecionar uma frase, parágrafo ou trecho e associar:

- Comentários;
- Explicações;
- Traduções alternativas;
- Vocabulário;
- Referências externas;
- Observações pessoais.

Essas anotações poderiam ser consultadas sem modificar o texto original.

Avaliar como manter a relação entre a anotação e o trecho correspondente, especialmente quando o conteúdo original for editado.

## 3. Repetição de trechos

Permitir selecionar e repetir partes específicas de um conteúdo:

- Uma frase;
- Um parágrafo;
- Uma estrofe;
- Um trecho de áudio;
- Uma seção de música.

Pode ser útil tanto para idiomas quanto para música e leitura.

Avaliar se a repetição pode ser implementada inicialmente apenas para conteúdo textual e musical, deixando recursos de áudio para uma etapa posterior.

## 4. Favoritos, etiquetas e marcações

Criar marcações independentes da repetição espaçada:

- Favorito;
- Importante;
- Difícil;
- Inspirador;
- Memorizar;
- Praticar depois.

Isso permite destacar conteúdo sem necessariamente transformá-lo em uma atividade de revisão.

Avaliar a possibilidade de permitir etiquetas personalizadas pelo usuário, além das marcações predefinidas.

## 5. Histórico de atividade

Registrar, de forma simples e local:

- Últimas lições abertas;
- Últimas lições editadas;
- Últimos cadernos acessados;
- Conteúdos estudados recentemente.

Avaliar se esse histórico deve ser persistido no JSON, mantido separadamente ou tratado como informação temporária de navegação.

Considerar também o impacto sobre o tamanho dos dados e a privacidade do usuário.

## 6. Modelos de caderno

Oferecer modelos para facilitar a criação:

- Caderno de idiomas;
- Caderno de poesia;
- Caderno de músicas;
- Caderno de estudos;
- Diário;
- Caderno de frases;
- Caderno personalizado.

Cada modelo poderia sugerir campos, organização e recursos adequados.

Avaliar a possibilidade de permitir que o próprio usuário crie, salve e reutilize seus modelos.

Os modelos devem funcionar como pontos de partida, sem impedir que o usuário personalize o caderno posteriormente.

## 7. Campos personalizados por modalidade

Exemplos:

**Música**

- Artista;
- Álbum;
- Tonalidade;
- BPM;
- Afinação;
- Capotraste;
- Dificuldade.

**Poesia**

- Autor;
- Data;
- Estilo;
- Idioma;
- Inspiração;
- Fonte.

**Estudos**

- Assunto;
- Categoria;
- Fonte;
- Data;
- Referências.

Os campos devem ser opcionais e não tornar a criação de uma lição burocrática.

Avaliar como permitir campos personalizados sem comprometer a organização dos dados, a compatibilidade entre versões e a exportação.

## 8. Sumário inteligente

Criar sumários que considerem:

- Grupos e categorias;
- Títulos;
- Numeração das lições;
- Autor;
- Data;
- Modalidade;
- Página, quando exportado.

No EPUB, aproveitar a navegação nativa do formato. No PDF, considerar sumário com links internos.

Avaliar como o sumário poderia ser gerado automaticamente e como permitir ajustes manuais quando necessário.

## 9. Relação entre cadernos e lições

Permitir criar referências entre conteúdos.

Exemplos:

- Uma palavra remete a uma lição de vocabulário.
- Um poema remete ao caderno de seu autor.
- Uma música remete a uma anotação sobre seus acordes.
- Um texto remete a uma fonte ou estudo relacionado.

Preferir identificadores estáveis, em vez de depender apenas do título.

Avaliar como essas relações seriam mantidas quando uma lição ou um caderno fosse renomeado, duplicado, exportado ou excluído.

## 10. Duplicação e variações

Permitir:

- Duplicar uma lição;
- Criar uma versão alternativa;
- Comparar duas versões;
- Criar uma cópia para experimentar mudanças sem alterar o original.

Avaliar se isso exige histórico de versões ou se uma duplicação simples já atende inicialmente.

A funcionalidade deve evitar que alterações em uma cópia modifiquem acidentalmente o conteúdo original.

## 11. Editor baseado em blocos

Além do Markdown, avaliar uma estrutura de blocos para conteúdos especiais.

Possíveis blocos:

- Texto;
- Título;
- Imagem;
- Citação;
- Tradução;
- Código;
- Tabela;
- Áudio;
- Vídeo por referência;
- Cifra;
- Tablatura;
- Anotação.

A ideia é não obrigar conteúdos especializados a serem representados como texto puro.

Avaliar se uma arquitetura híbrida, combinando Markdown e blocos estruturados, seria mais adequada do que escolher apenas uma das duas abordagens.

Considerar também a compatibilidade com o editor descrito no documento 02, evitando criar duas soluções independentes para a mesma finalidade.

## 12. Modo de escrita sem distrações

Uma interface limpa, com foco no conteúdo:

- Ocultar menus e painéis;
- Ampliar a área de escrita;
- Reduzir elementos visuais;
- Permitir voltar facilmente à visualização normal.

Avaliar se esse modo pode aproveitar a própria estrutura do editor, sem exigir uma implementação separada.

## 13. Biblioteca de imagens e mídias

Uma biblioteca dentro do caderno poderia permitir reutilizar imagens em diferentes lições.

Avaliar como organizar arquivos, referências e exportação sem duplicar mídias desnecessariamente.

Considerar a possibilidade de uma biblioteca geral do aplicativo, além de bibliotecas específicas por caderno, caso isso seja tecnicamente adequado.

## 14. Temas de exportação

Oferecer estilos de apresentação:

- Literário;
- Acadêmico;
- Educacional;
- Musical;
- Minimalista;
- Personalizado.

A apresentação deve respeitar o tipo de conteúdo e não apenas aplicar uma capa diferente.

Avaliar como os temas poderiam funcionar em conjunto com a exportação para PDF, EPUB e outros formatos.

## 15. Recursos adicionais para música

Ideias para avaliar em uma etapa posterior:

- Transposição automática de acordes;
- Alteração de tonalidade;
- Suporte a capotraste;
- Níveis de dificuldade;
- Repetição de trechos A-B;
- Organização por partes da música;
- Ferramentas de prática.

Esses recursos devem considerar a estrutura de armazenamento de cifras e tablaturas prevista no documento 02.

Avaliar quais funcionalidades podem ser implementadas sem depender de serviços externos e quais exigiriam soluções mais complexas.

## 16. Recursos adicionais para idiomas

- Glossário pessoal por caderno;
- Gravação da própria voz;
- Comparação de pronúncia, caso exista uma solução viável;
- Estatísticas de estudo;
- Organização de vocabulário por assunto;
- Apresentação de uma frase por vez.

Verificar primeiro quais desses recursos já existem no projeto para evitar duplicação.

Priorizar soluções locais e simples sempre que possível. Recursos que dependam de reconhecimento de voz, processamento externo ou serviços pagos devem ter suas limitações e dependências identificadas.

## 17. Modo de apresentação

Exibir o conteúdo em tela cheia, uma parte por vez.

Exemplos:

- Uma frase por tela;
- Um verso por tela;
- Uma imagem antes da palavra;
- Tradução revelada por toque;
- Avanço por teclado ou toque.

Pode ser útil para estudar, ensaiar, ler poemas ou praticar músicas.

Avaliar se esse modo poderia ser compartilhado entre diferentes modalidades, adaptando apenas a apresentação ao conteúdo.

## 18. Compartilhamento de conteúdo

Permitir compartilhar uma lição individual por meio de:

- JSON;
- PDF;
- EPUB, quando fizer sentido.

Ao importar uma lição compartilhada, oferecer opções claras para adicionar ao caderno ou substituir conteúdo existente.

Avaliar como tratar imagens, mídias, referências e campos personalizados durante o compartilhamento.

Também é importante evitar substituições acidentais de conteúdo existente e preservar a integridade dos dados.

## 19. Compartilhamento de modelos

Permitir compartilhar modelos de cadernos sem incluir conteúdo pessoal.

Isso poderia facilitar a criação de estruturas para estudos, poesia, música e idiomas.

Avaliar um formato de exportação próprio para modelos, caso isso seja mais adequado do que compartilhar um caderno completo.

## 20. Busca global

Permitir pesquisar:

- Títulos;
- Conteúdo;
- Palavras;
- Categorias;
- Etiquetas;
- Anotações.

A busca poderia abranger todos os cadernos disponíveis no aplicativo.

Avaliar filtros por modalidade, caderno, data e tipo de conteúdo, além de considerar o desempenho em bibliotecas maiores.

## 21. Leitor de cadernos

Avaliar um modo de leitura próprio, com:

- Sumário;
- Marcadores;
- Progresso de leitura;
- Ajuste de fonte;
- Temas claro e escuro;
- Navegação entre capítulos ou lições.

O leitor deve oferecer uma experiência confortável, sem necessariamente reproduzir todas as funcionalidades de um aplicativo completo de leitura de livros.

Considerar como esse recurso se relacionaria com o editor e com a apresentação dos diferentes tipos de conteúdo.

Avaliar também se o leitor poderia aproveitar os recursos de navegação, sumário e apresentação já previstos em outras partes do projeto, evitando duplicação de funcionalidades.

## 22. Priorização e viabilidade das ideias

Ao avaliar as sugestões deste documento, classifique-as considerando:

- Benefício real para o usuário;
- Complexidade de implementação;
- Dependências técnicas;
- Impacto na arquitetura e no modelo de dados;
- Compatibilidade com os recursos existentes;
- Possibilidade de implementação local;
- Riscos para manutenção, desempenho e portabilidade;
- Existência de uma versão inicial mais simples.

Utilize categorias como:

- **Prioridade alta:** recursos com benefício relevante, viáveis e importantes para a evolução do produto.
- **Prioridade intermediária:** recursos úteis, mas que dependem de outras funcionalidades ou podem aguardar.
- **Futuro:** ideias interessantes, mas que não precisam fazer parte das primeiras etapas.
- **Baixa prioridade ou não recomendadas:** recursos cujo custo, complexidade ou impacto não justificam o benefício esperado.

Não priorize uma ideia apenas por parecer interessante. Considere também se ela resolve um problema real e se pode ser atendida por uma funcionalidade já planejada.

## 23. Orientações para avaliação

Compare cada ideia com o documento **02 — Visão e proposta de expansão** e com o estado atual do projeto.

Identifique claramente se a sugestão:

- Já está contemplada no documento 02;
- Complementa uma funcionalidade prevista;
- Representa uma funcionalidade nova;
- Repete algo que já existe no código;
- Exige uma mudança estrutural;
- Não apresenta benefício suficiente para justificar sua implementação.

Quando várias ideias estiverem relacionadas, avalie se podem ser agrupadas em uma funcionalidade ou módulo comum.

Considere a identidade visual e a experiência de uso discutidas no documento **04 — Identidade visual e conceito estético**, mas não transforme este documento em uma especificação visual.

A avaliação deve buscar equilíbrio entre possibilidades e simplicidade. O objetivo não é transformar o SkillHNotes em um sistema excessivamente complexo, mas construir um aplicativo flexível, organizado e capaz de atender diferentes formas de registrar, estudar, criar e consultar conhecimento.

As recomendações deverão ser incorporadas à análise técnica do documento **05 — Análise técnica e planejamento**, que deverá decidir o que faz sentido implementar, em qual ordem e com quais dependências.

Este documento não autoriza alterações no código nem a implementação automática das ideias. Sua finalidade é fornecer possibilidades para análise e planejamento.
