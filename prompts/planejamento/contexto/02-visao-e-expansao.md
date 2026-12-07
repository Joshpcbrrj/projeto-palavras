# SkillHNotes — Visão e proposta de expansão

> **Documento de contexto, não é prompt.** Veio do Notion do dono do projeto (07/12/2026) e foi guardado aqui sem mudanças no conteúdo, exceto a grafia do nome, que segue a Decisão 47 (SkillHNotes, com H maiúsculo). É uma visão em construção: nada aqui está aprovado nem é requisito até virar decisão em `DECISOES.md` (etapa 02 do planejamento). Os pontos em que este texto contraria o `CLAUDE.md` ou o `DECISOES.md` estão em [CONFLITOS-E-SOBREPOSICOES.md](CONFLITOS-E-SOBREPOSICOES.md); enquanto não forem decididos, valem as regras atuais.

## 1. Visão do projeto

O Aprendendo Palavras começou como uma ferramenta de estudo de idiomas, mas pode evoluir para um ambiente pessoal de criação, organização, leitura e estudo de diferentes tipos de conteúdo.

Como parte dessa evolução, o projeto terá uma mudança definitiva de identidade e nome. O aplicativo passará a se chamar **SkillHNotes**, substituindo o nome anterior, Aprendendo Palavras.

O nome é uma referência à habilidade _Skill Hunter: Bandit's Secret_, de Chrollo Lucilfer, personagem de _Hunter × Hunter_, criado por Yoshihiro Togashi. A inspiração está na ideia de reunir e utilizar diferentes habilidades em um mesmo ambiente.

A mudança de nome faz parte da nova proposta do projeto, que deixa de ser voltado exclusivamente ao aprendizado de idiomas e passa a oferecer uma estrutura mais ampla de cadernos digitais.

A ideia é manter o sistema de Cadernos como estrutura central, permitindo que cada pessoa crie cadernos para diferentes finalidades: idiomas, poesia, textos, frases, músicas, cifras, estudos, anotações ou uma combinação dessas modalidades.

O objetivo não é transformar o aplicativo em um editor complexo e cheio de funções. É criar uma ferramenta flexível, modular e agradável de usar, na qual cada tipo de conteúdo tenha os recursos adequados.

## 2. Princípios que devem orientar a evolução

- Preservar a simplicidade e a identidade do aplicativo.
- Manter a arquitetura atual sempre que ela permitir uma evolução sustentável.
- Evitar dependência obrigatória de servidor, conta, login ou serviços pagos.
- Preservar a portabilidade dos dados.
- Manter o JSON como formato importante de armazenamento e intercâmbio, caso continue sendo uma boa solução técnica.
- Garantir compatibilidade com os cadernos já existentes.
- Desenvolver funcionalidades modulares, ativadas conforme o tipo de caderno ou conteúdo.
- Evitar que recursos de uma modalidade atrapalhem a experiência de outra.
- Priorizar uma boa experiência tanto em computadores quanto em dispositivos móveis.
- Adotar SkillHNotes como nome oficial do produto, substituindo Aprendendo Palavras.
- Planejar a atualização da identidade visual, da interface, dos metadados, dos arquivos de configuração, da documentação e dos demais elementos que ainda utilizem o nome anterior.
- Preservar identificadores técnicos, estruturas internas e nomes de variáveis existentes quando não houver necessidade técnica de alterá-los. A mudança de nome do produto não exige renomear indiscriminadamente todos os elementos internos.
- Avaliar os impactos da mudança de identidade sobre os dados, as configurações, as instalações existentes e os endereços de publicação.
- Não realizar o rebranding durante a etapa de análise e planejamento. A mudança de nome está aprovada, mas sua execução deverá ser planejada tecnicamente.

## 3. Evolução do sistema de Cadernos

O Caderno deve continuar sendo a estrutura principal de organização.

Ao criar um caderno, o usuário poderia escolher uma modalidade:

- Idiomas;
- Poesia;
- Textos;
- Frases e citações;
- Música;
- Letras de música;
- Estudos;
- Anotações;
- Personalizado;
- Misto;
- Outras modalidades que façam sentido dentro dessa proposta.

Um caderno misto permitiria combinar diferentes modalidades.

A modalidade personalizada deve permitir que o usuário defina a finalidade do próprio caderno, em vez de ficar limitado exclusivamente às categorias predefinidas pelo aplicativo.

Cada lição poderia ter seu próprio tipo, independentemente do tipo predominante do caderno. Por exemplo, um caderno de estudos poderia conter textos, vocabulário, poemas e anotações.

A modalidade do caderno deve funcionar como uma configuração inicial que orienta a experiência e os recursos disponíveis, mas não deve impedir a criação de lições de outras modalidades. A modalidade individual da lição deve determinar quais recursos específicos serão apresentados durante sua edição e visualização.

### Organização das lições

- Preservar a ordem original de inserção.
- Permitir agrupamento por categoria ou modalidade.
- Oferecer filtros sem alterar a ordem original dos dados.
- Permitir títulos, etiquetas e informações adicionais.
- Manter a possibilidade de reorganização manual, caso isso seja viável.

## 4. Editor de texto e Markdown

Criar um editor de documentos baseado em Markdown, com uma experiência semelhante à de editores como Joplin.

### Interface desejada

- Editor à esquerda.
- Pré-visualização à direita.
- Atualização da pré-visualização em tempo real.
- Possibilidade de alternar entre edição e visualização em telas menores.
- Área de escrita ampla, confortável e sem distrações.

### Recursos desejados

- Títulos e subtítulos.
- Negrito, itálico e tachado.
- Listas numeradas e não numeradas.
- Citações.
- Links.
- Tabelas.
- Blocos de código.
- Inserção de imagens.
- Redimensionamento de imagens.
- Organização de conteúdo em blocos.

A experiência de escrita também pode ser mais livre, semelhante a uma página aberta do Google Keep, sem exigir que todo conteúdo tenha uma estrutura rígida.

A arquitetura do editor deve ser avaliada com cuidado. Considerar se a melhor solução é um editor Markdown tradicional, um editor baseado em blocos ou uma abordagem híbrida. A decisão deve considerar a arquitetura existente, a facilidade de manutenção, a experiência de edição e a necessidade de suportar conteúdos especializados, como cifras, tablaturas, traduções e imagens.

### Traduções

Em cadernos de idiomas, permitir que o usuário insira uma tradução ou explicação logo abaixo de uma frase ou parágrafo.

A tradução poderia aparecer:

- Em fonte menor;
- Com cor mais discreta;
- Com destaque visual sutil;
- Opcionalmente, recolhida ou revelada pelo usuário.

## 5. Imagens e recursos visuais

Permitir inserir imagens nos documentos e nas lições.

Possibilidades:

- Importar imagens do dispositivo.
- Inserir imagens por URL.
- Redimensionar imagens.
- Reposicionar imagens no conteúdo.
- Reutilizar imagens em diferentes lições.
- Criar uma biblioteca de imagens do próprio caderno.

Em cadernos de vocabulário, por exemplo, uma imagem poderia aparecer primeiro e a palavra correspondente ser revelada depois, como uma atividade de memorização.

A forma de armazenar imagens precisa ser avaliada. É importante evitar que o JSON fique excessivamente grande. Uma estrutura de pacote com um arquivo de dados e uma pasta de mídias pode ser considerada, preservando a portabilidade.

Também é importante avaliar o comportamento das imagens quando o usuário exportar, importar ou compartilhar um caderno.

## 6. Importação e exportação

Ampliar as possibilidades de entrada e saída de conteúdo.

### Importação desejada

- PDF;
- EPUB;
- Markdown;
- TXT;
- Imagens;
- Outros formatos que já sejam suportados pelo projeto.

A importação deve preservar o máximo possível da estrutura original, mas o sistema também precisa lidar com limitações de cada formato.

Por exemplo, um PDF pode conter texto, imagens, tabelas e elementos de diagramação que nem sempre podem ser convertidos perfeitamente para um documento editável.

O usuário deve poder revisar o conteúdo importado antes de incorporá-lo definitivamente a um caderno.

### Exportação desejada

- PDF;
- EPUB;
- Markdown;
- TXT;
- JSON;
- Outros formatos que façam sentido para cada modalidade.

A exportação deve considerar a finalidade do conteúdo. Um documento de texto, uma coleção de vocabulário e uma cifra musical podem precisar de formatos e apresentações diferentes.

### Portabilidade

- Preservar a possibilidade de exportar e importar cadernos completos.
- Considerar a inclusão de imagens e outros arquivos associados.
- Evitar dependência de caminhos locais que deixem de funcionar após a transferência entre dispositivos.
- Manter a possibilidade de realizar cópias de segurança.
- Avaliar como preservar a compatibilidade com versões anteriores do formato de dados.

## 7. Edição e organização das lições

A edição das lições deve ser flexível e adequada à modalidade do conteúdo.

Possibilidades:

- Criar e editar lições individualmente.
- Duplicar lições.
- Alterar títulos e descrições.
- Adicionar etiquetas e categorias.
- Mover lições entre cadernos.
- Reorganizar a ordem das lições.
- Arquivar ou excluir conteúdos.
- Permitir diferentes estruturas de conteúdo dentro de uma mesma lição.

A interface de edição deve apresentar apenas os recursos relevantes para o tipo de conteúdo selecionado, evitando mostrar ferramentas desnecessárias.

Por exemplo:

- Uma lição de idiomas pode apresentar campos para vocabulário, tradução e pronúncia.
- Uma lição de poesia pode priorizar a escrita e a organização de versos.
- Uma lição musical pode oferecer recursos para letras, cifras e tablaturas.
- Uma lição de estudos pode funcionar como um documento livre.

A edição deve ser confortável e não exigir que o usuário preencha campos desnecessários.

## 8. Sistema de revisão e repetição espaçada

Preservar e ampliar o sistema de revisão existente, caso a análise técnica confirme sua estrutura e funcionamento.

A repetição espaçada continua sendo especialmente importante para o aprendizado de idiomas, mas pode ser útil em outras modalidades.

Possibilidades:

- Revisar vocabulário e traduções.
- Criar cartões de pergunta e resposta.
- Ocultar partes de um conteúdo para tentar lembrar a informação.
- Revisar frases e expressões.
- Criar perguntas e respostas personalizadas.
- Definir quais conteúdos participam do sistema de revisão.

O sistema deve permitir que o usuário escolha quais cadernos ou lições utilizarão a revisão espaçada.

Nem todo conteúdo precisa participar desse processo. Um caderno de poesia, por exemplo, pode ser utilizado apenas para escrita e leitura.

Também é importante avaliar:

- Como preservar o histórico de revisões.
- Como permitir a edição de conteúdos já revisados.
- Como evitar que alterações no conteúdo prejudiquem os registros de revisão.
- Como permitir que o usuário habilite ou desabilite a revisão por caderno ou lição.

A evolução desse recurso deve preservar o funcionamento atual sempre que possível.

## 9. Recursos para música

Criar uma modalidade de caderno musical que permita organizar letras, cifras, tablaturas e outros conteúdos relacionados à música.

### Letras e cifras

- Criar letras de músicas.
- Inserir cifras acima das palavras ou dos trechos correspondentes.
- Permitir editar e reposicionar os acordes.
- Manter a associação entre letra e acordes durante a edição.
- Visualizar a música em um formato adequado para leitura e prática.

### Tablaturas

- Criar e editar tablaturas.
- Organizar informações por corda e casa.
- Preservar alinhamento e espaçamento.
- Permitir inserir tablaturas junto com letras e cifras.

### Partituras

Avaliar a possibilidade de criar e visualizar partituras, considerando formatos adequados para armazenamento e intercâmbio, como MusicXML ou ABC notation.

Não é necessário transformar o aplicativo em um software completo de edição musical. A proposta inicial é oferecer recursos úteis para registrar, organizar e praticar conteúdos musicais.

### Ferramentas de prática

- Escolher o BPM de uma música.
- Ativar um metrônomo.
- Controlar a velocidade de reprodução ou acompanhamento, caso exista uma solução viável.
- Criar um modo de acompanhamento da letra com as cifras posicionadas acima.
- Permitir que o usuário acompanhe a música durante a prática.
- Avaliar recursos de rolagem automática sincronizada com o BPM.

Essas funcionalidades devem ser avaliadas em conjunto, considerando sua complexidade e dependências.

## 10. Recursos para idiomas e aprendizado

Preservar a finalidade original de aprendizado de idiomas, mas integrá-la à nova estrutura de cadernos.

Possibilidades:

- Vocabulário.
- Traduções.
- Frases e expressões.
- Exemplos de utilização.
- Pronúncia.
- Áudio.
- Exercícios de memorização.
- Revisão espaçada.
- Organização por idioma.
- Conteúdos de leitura e interpretação.

O usuário deve poder criar cadernos específicos para diferentes idiomas e organizar os conteúdos de acordo com sua forma de estudar.

A arquitetura deve permitir que os recursos de idiomas continuem funcionando sem obrigar outras modalidades a utilizá-los.

Também deve ser avaliada a possibilidade de associar áudio a palavras, frases e lições, sem tornar serviços externos ou APIs pagas obrigatórios.

## 11. Experiência de uso e adaptação da interface

A interface deve continuar simples, organizada e intuitiva, mesmo com o aumento das possibilidades do aplicativo.

A experiência deve se adaptar ao tipo de conteúdo e ao dispositivo utilizado.

Considerar:

- Interface responsiva para computadores, tablets e celulares.
- Menus e ferramentas contextuais.
- Exibição de recursos conforme a modalidade.
- Navegação simples entre cadernos e lições.
- Alternância entre leitura e edição.
- Boa utilização do espaço disponível.
- Acessibilidade e legibilidade.
- Possibilidade de personalização sem excesso de configurações.

O aumento de funcionalidades não deve resultar em uma interface sobrecarregada.

A identidade visual e o conceito estético do SkillHNotes serão apresentados em um documento específico. As decisões visuais deverão considerar essa diretriz, sem comprometer a clareza, a legibilidade e a usabilidade.

## 12. Questões técnicas que precisam ser avaliadas

As propostas acima não determinam antecipadamente como cada funcionalidade deverá ser implementada.

Quero que sejam avaliadas questões como:

- A arquitetura atual suporta a expansão proposta?
- O modelo de dados atual pode ser ampliado sem comprometer os cadernos existentes?
- Como diferenciar os tipos de caderno e de lição?
- Como permitir cadernos mistos e modalidades personalizadas?
- Como organizar os recursos específicos de cada modalidade?
- O Markdown deve ser a base de todos os documentos ou apenas de determinadas modalidades?
- Como combinar Markdown, blocos estruturados e conteúdos especializados?
- Como armazenar imagens, áudios e outros arquivos?
- Como preservar a portabilidade dos cadernos?
- Como manter compatibilidade com os dados existentes?
- Como organizar a evolução do sistema de revisão?
- Como estruturar os recursos musicais sem tornar o projeto excessivamente complexo?
- Quais funcionalidades podem ser implementadas localmente?
- Quais dependências externas seriam realmente necessárias?
- Quais mudanças podem ser feitas de maneira incremental?

As respostas deverão considerar o código real do projeto e não apenas a proposta descrita neste documento.

## 13. Direção de evolução e implementação

A expansão do SkillHNotes deve ocorrer de forma gradual.

Não quero uma reescrita completa do aplicativo sem uma justificativa técnica concreta.

A proposta é aproveitar o que já funciona, identificar limitações reais e evoluir a estrutura conforme as necessidades forem surgindo.

As funcionalidades podem ser agrupadas em etapas, considerando dependências e prioridades.

Uma possível organização conceitual seria:

- **Fundação:** estrutura de cadernos, modalidades, lições e modelo de dados.
- **Edição:** evolução do editor, Markdown, blocos, imagens e visualização.
- **Organização:** filtros, categorias, etiquetas, importação e exportação.
- **Aprendizado:** revisão espaçada e recursos específicos para idiomas.
- **Música:** letras, cifras, tablaturas, metrônomo e recursos de prática.
- **Expansão:** outras modalidades e funcionalidades complementares.

Essa organização é apenas uma referência inicial. A sequência definitiva deverá ser proposta após a análise técnica.

A mudança de identidade para SkillHNotes também deverá ser incluída no planejamento, considerando seus impactos técnicos e a preservação da compatibilidade. O momento e a estratégia de execução deverão ser definidos posteriormente.

## 14. Resultado esperado deste documento

Este documento apresenta a visão geral do produto que desejo construir.

Ele deve servir como referência para:

- Compreender a mudança de propósito do aplicativo.
- Identificar as principais modalidades de conteúdo.
- Avaliar a evolução do sistema de cadernos.
- Orientar a análise do editor e do modelo de dados.
- Identificar necessidades específicas de cada modalidade.
- Considerar a portabilidade e a compatibilidade dos dados.
- Orientar a definição de prioridades e etapas futuras.

As propostas aqui descritas não devem ser interpretadas como requisitos obrigatórios nem como autorização para implementação.

Quero que cada ideia seja avaliada considerando seu valor real, sua complexidade, suas dependências e sua compatibilidade com o projeto existente.

**O objetivo é construir um ambiente flexível de criação, organização e aprendizado, mantendo a simplicidade e a sustentabilidade técnica do SkillHNotes.**
