# Novas ideias do Notion (cópia de 10/12/2026)

Cópia da página "SkillhNotes — Novas ideias para avaliação e expansão" do Notion, editada em 10/12/2026 às 11:09, guardada para o planejamento não depender do Notion. É uma proposta, não requisito: as decisões sobre cada ideia estão nas Decisões 49 a 63 do [DECISOES.md](../../../DECISOES.md) e no resumo [../saidas/02-decisoes.md](../saidas/02-decisoes.md). A seção 10 termina numa imagem, que o dono do projeto descreveu depois (Decisão 56). A grafia "SkillhNotes" é a original; o nome oficial é SkillHNotes (Decisão 47).

## Texto da página

### Visão geral do projeto

Este documento reúne propostas de melhorias, novas funcionalidades e ideias para a evolução do SkillhNotes. Como ele vai ser um rebranding, no fim do processo teremos o SkillhNotes V1.0, no lugar do atual app palavras, que já alcançou uma versão muito alta. Contemple isso na documentação e nos prompts de execução para que a informação não se perca.

As propostas foram organizadas para facilitar a análise, o planejamento e a implementação futura. Cada funcionalidade deverá ser avaliada considerando a arquitetura atual do aplicativo, os recursos já existentes, os documentos anteriores e a experiência desejada para o usuário.

O objetivo não é implementar todas as ideias imediatamente, mas avaliar sua viabilidade, identificar dependências e definir como cada recurso poderá ser incorporado ao projeto sem comprometer a simplicidade, o desempenho, a portabilidade e a organização do aplicativo.

**Diretriz principal:** preservar a compatibilidade com os Cadernos existentes e, sempre que possível, ampliar as funcionalidades atuais em vez de criar estruturas duplicadas.

---

## 1. Personalização da repetição espaçada

### 1.1. Funcionamento atual

Atualmente, o SkillhNotes utiliza um sistema de repetição espaçada com os seguintes intervalos:

- 1 dia;
- 3 dias;
- 7 dias;
- 14 dias;
- 30 dias;
- 60 dias.

A progressão funciona de maneira automática:

- Quando o usuário acerta uma revisão, avança para a próxima etapa.
- Quando erra, retorna à primeira etapa.

Essa modalidade deverá continuar funcionando exatamente como funciona atualmente.

A proposta é ampliar as possibilidades de configuração, permitindo que cada Caderno tenha seu próprio sistema de revisão.

### 1.2. Modalidades de repetição

Quero disponibilizar três possibilidades de configuração para os Cadernos:

#### A. Progressão automática atual

- Manter os intervalos existentes.
- Avançar uma etapa quando o usuário acertar.
- Retornar à primeira etapa quando o usuário errar.
- Preservar integralmente o funcionamento atual.

Essa modalidade é inspirada na curva do esquecimento de Ebbinghaus e não deverá ser substituída ou modificada pela introdução das novas configurações.

#### B. Intervalo fixo personalizado

Permitir que o usuário escolha um intervalo próprio para realizar as revisões.

Exemplos:

- Todos os dias;
- A cada 3 dias;
- A cada 5 dias;
- A cada 10 dias;
- A cada 30 dias;
- A cada 60 dias;
- Outros intervalos definidos pelo usuário.

O intervalo poderá variar de 1 até 360 dias.

Nesse modo, o intervalo escolhido permanecerá fixo, independentemente dos acertos ou erros durante as revisões.

#### C. Sem repetição espaçada

Permitir que o usuário crie Cadernos ou conteúdos sem utilizar qualquer sistema de revisão automática.

Essa modalidade será importante para materiais que funcionam melhor como documentos, anotações, partituras, cifras, registros pessoais e outros conteúdos que não precisam de revisão programada.

### 1.3. Configuração independente por Caderno

Cada Caderno deverá possuir sua própria configuração de repetição.

Exemplos:

- Caderno de Inglês: progressão automática.
- Caderno de Japonês: progressão automática.
- Caderno de Música: sem repetição espaçada.
- Caderno de Matemática: intervalo fixo de 7 dias.

As configurações deverão poder ser alteradas posteriormente, na edição do Caderno.

A mudança de modalidade deverá preservar os dados existentes sempre que possível. Caso alguma alteração possa afetar o histórico ou as datas de revisão, o aplicativo deverá avaliar a melhor forma de realizar a transição sem perda de informações.

### 1.4. Datas de revisão e notificações

É importante diferenciar dois conceitos:

- **Disponibilidade da revisão:** data em que determinado conteúdo deverá aparecer como pendente.
- **Notificação:** aviso enviado ao dispositivo para informar que existem revisões disponíveis.

O aplicativo deverá conseguir identificar e apresentar as revisões pendentes sempre que for aberto.

O envio de notificações com o aplicativo fechado deverá ser avaliado separadamente, considerando as limitações dos navegadores, sistemas operacionais e recursos disponíveis.

A nova configuração deverá ser complementar ao sistema atual, sem eliminar ou modificar o algoritmo existente.

---

## 2. Criação de Cadernos personalizados

### 2.1. Tipos de Caderno

Quero permitir que o usuário crie diferentes tipos de Caderno, escolhendo o nome e a finalidade de cada um.

Exemplos:

- Caderno de Física;
- Caderno de Música;
- Caderno de Matemática;
- Caderno de Inglês;
- Caderno de Japonês;
- Caderno de Poesia;
- Caderno de Anotações.
- Caderno Diario
- Carderno de gastos
- Caderno de livro
- caderno de frases
- Outros que o usuário possa editar os campos e criar um modelo de caderno

A ideia é que o SkillhNotes não fique limitado ao estudo de idiomas, podendo funcionar também como um ambiente de organização de diferentes conhecimentos.

### 2.2. Categorias e campos personalizados

Cada tipo de Caderno poderá ter suas próprias categorias, campos e regras de preenchimento.

Por exemplo, um Caderno de Música poderá trabalhar com os seguintes tipos de conteúdo:

- Letras;
- Cifras;
- Tablaturas;
- Partituras.

Também poderá possuir campos específicos, como:

- Nome da música;
- Nome do artista;
- Álbum;
- Tom musical.

Esses campos poderão ser definidos como obrigatórios ou opcionais.

A proposta é permitir que o usuário tenha estruturas específicas para cada finalidade, evitando que todos os Cadernos precisem utilizar os mesmos campos.

### 2.3. Configuração do sistema de revisão

Durante a criação do Caderno, o usuário deverá escolher se deseja utilizar:

- Progressão automática atual;
- Intervalo fixo personalizado;
- Nenhum sistema de repetição espaçada.

Essa configuração poderá ser modificada posteriormente.

### 2.4. Organização por blocos

Avaliar a possibilidade de permitir que os Cadernos sejam montados utilizando blocos de conteúdo, de maneira semelhante ao Notion e ao Joplin.

A ideia é oferecer liberdade para organizar diferentes elementos dentro de uma mesma página, sem obrigar o usuário a trabalhar sempre com uma estrutura rígida.

---

## 3. Aplicativo instalável com funcionamento offline

### 3.1. Objetivo

Transformar a versão instalável do SkillhNotes em uma experiência que permita utilizar os principais recursos mesmo sem conexão com a internet.

A aplicação instalada deverá funcionar como uma extensão da versão online, utilizando a mesma base de código e os mesmos formatos de arquivos.

O objetivo é permitir que o usuário continue estudando, editando e organizando seus Cadernos independentemente da disponibilidade de conexão.

### 3.2. Funcionalidades disponíveis offline

O aplicativo deverá permitir:

- Abrir Cadernos armazenados em arquivos JSON;
- Estudar lições;
- Realizar revisões;
- Editar Cadernos existentes;
- Criar novos Cadernos;
- Visualizar conteúdos;
- Consultar notas;
- Gerar arquivos;
- Baixar novas versões dos arquivos JSON;
- Continuar trabalhando sem conexão.

A experiência deverá ser semelhante à versão online, respeitando as limitações dos recursos que dependem de serviços externos ou funcionalidades específicas do dispositivo.

### 3.3. Requisitos do funcionamento offline

Avaliar a disponibilidade dos seguintes recursos:

- Arquivos necessários para executar o aplicativo;
- Carregamento das telas e módulos;
- Bibliotecas utilizadas na aplicação;
- Recursos de visualização e exportação;
- Preservação dos dados durante a edição;
- Criação e salvamento de novas versões dos arquivos JSON.

### 3.4. Organização e edição de conteúdo

A interface de edição deverá oferecer recursos adicionais de formatação, como:

- Bullet lists (listas com marcadores);
- Checkboxes (listas de tarefas);
- Títulos e subtítulos;
- Formatação de texto;
- Organização por blocos.

Avaliar também a possibilidade de implementar um menu de edição semelhante ao do Joplin, facilitando a criação e a organização dos conteúdos.

### 3.5. Armazenamento e propriedade dos dados

A princípio, quero preservar a filosofia de que os dados pertencem ao usuário e são mantidos em seus próprios arquivos.

Avaliar se o funcionamento offline poderá utilizar o modelo atual de abertura e download de arquivos JSON, sem exigir uma biblioteca permanente dentro do navegador.

Caso seja recomendável implementar armazenamento local permanente, essa possibilidade deverá ser avaliada separadamente, considerando:

- Privacidade;
- Recuperação dos dados;
- Gerenciamento dos arquivos;
- Risco de perda de informações;
- Compatibilidade entre dispositivos;
- Sincronização com os arquivos originais.

### 3.6. Recursos dependentes de conexão

Identificar quais funcionalidades poderão apresentar limitações offline.

Exemplos:

- Determinadas vozes utilizadas na leitura de textos;
- Serviços externos de tradução;
- Download inicial de modelos de áudio;
- Recursos que dependam de APIs externas.

Sempre que possível, priorizar alternativas que permitam o funcionamento local.

---

## 4. Editor de conteúdo e organização das lições

### 4.1. Editor baseado em Markdown

Quero que as lições possam ser criadas e editadas por meio de um editor Markdown, com uma experiência semelhante à do Joplin.

O usuário deverá poder:

- Criar uma lição já utilizando o editor;
- Editar uma lição posteriormente;
- Formatar o conteúdo;
- Organizar textos em títulos e subtítulos;
- Inserir listas;
- Utilizar checkboxes;
- Inserir links;
- Organizar diferentes blocos de conteúdo.

A edição deverá estar disponível tanto durante a criação da lição quanto posteriormente, na abertura do Caderno.

### 4.2. Menu de edição

Avaliar a implementação de um menu próprio para o editor, semelhante ao Joplin.

A intenção é facilitar a utilização dos recursos de formatação sem exigir que o usuário conheça a sintaxe Markdown.

O editor deverá manter uma interface simples, organizada e adequada tanto para computadores quanto para dispositivos móveis.

### 4.3. Tipos de lição

Cada lição deverá permitir a escolha de uma modalidade de conteúdo.

Exemplos:

1. Estudo espaçado de idiomas;
2. Cifras;
3. Tablaturas;
4. Partituras;
5. Matemática;
6. Nota livre;
7. Outros tipos de conteúdo.

A escolha da modalidade deverá determinar como o aplicativo irá apresentar, organizar e tratar aquela lição.

O módulo de estudo de idiomas deverá permanecer separado dos demais tipos de conteúdo, utilizando suas próprias regras e funcionalidades.

Para os outros módulos, deverão ser avaliadas formas adequadas de organização e utilização.

### 4.4. Alteração do tipo de conteúdo

O usuário deverá poder modificar a modalidade de uma lição posteriormente, durante sua edição.

Também deverá ser possível alterar a modalidade principal do Caderno.

É importante avaliar como realizar essas mudanças sem perder informações, campos preenchidos ou conteúdos já existentes.

### 4.5. Notas livres

Além das modalidades estruturadas, quero permitir a criação de anotações livres, sem a necessidade de marcações específicas ou preenchimento de campos obrigatórios.

Essas anotações poderão ser utilizadas para registrar ideias, observações e informações complementares.

### 4.6. Subpáginas e links internos

Avaliar a possibilidade de implementar subpáginas vinculadas a outras páginas, de maneira semelhante ao Notion e ao Joplin.

A ideia é permitir que o usuário:

- Crie páginas dentro de outras páginas;
- Vincule uma página a outra;
- Navegue entre conteúdos por meio de links internos;
- Organize assuntos em diferentes níveis;
- Consulte conteúdos relacionados sem precisar voltar ao sumário principal.

Essa funcionalidade poderá melhorar bastante a organização dos Cadernos, especialmente quando houver grande quantidade de informações.

---

## 5. Caderno de Matemática

### 5.1. Objetivo

Avaliar a criação de uma modalidade específica de Caderno de Matemática.

A ideia é permitir que o usuário utilize o SkillhNotes para registrar conteúdos matemáticos, estudar fórmulas, resolver exercícios e organizar anotações.

### 5.2. Calculadora integrada

Ao abrir um Caderno de Matemática, disponibilizar um botão de calculadora na interface.

A calculadora deverá permitir realizar operações diretamente no aplicativo, sem a necessidade de abrir outra ferramenta.

Inicialmente, avaliar uma calculadora básica com:

- Adição;
- Subtração;
- Multiplicação;
- Divisão;
- Porcentagem;
- Operações comuns de cálculo.

Funcionalidades mais avançadas, como resolução simbólica de equações, poderão ser avaliadas separadamente.

### 5.3. Fórmulas matemáticas com LaTeX

Permitir a inserção de fórmulas matemáticas nos documentos.

A proposta é oferecer um menu ou uma biblioteca de fórmulas prontas, para que o usuário não precise escrever diretamente a sintaxe LaTeX.

#### Funcionamento desejado

1. O usuário abre o menu de fórmulas.
2. Escolhe uma estrutura ou modelo matemático.
3. Insere a fórmula no ponto desejado do documento.
4. Posiciona o elemento dentro do conteúdo.
5. Edita os valores e elementos da fórmula.
6. Visualiza o resultado formatado.

As fórmulas deverão poder aparecer:

- Dentro de uma linha de texto;
- Em blocos próprios, quando necessário.

O LaTeX poderá ser utilizado internamente como formato de representação, mas a interface deverá facilitar sua utilização por pessoas que não conhecem essa linguagem.

### 5.4. Compatibilidade e exportação

Avaliar a compatibilidade das fórmulas com:

- Editor de conteúdo;
- Visualização das lições;
- Funcionamento offline;
- Exportação para PDF;
- Exportação para EPUB.

A apresentação das fórmulas deverá ser preservada sempre que possível durante a exportação.

---

## 6. Seção de notas pessoais no final do Caderno

### 6.1. Objetivo

Permitir que cada Caderno tenha uma seção exclusiva para notas pessoais.

Essa seção deverá aparecer depois de todas as lições, funcionando como uma parte complementar do Caderno.

As notas não deverão ser tratadas como lições de repetição espaçada.

### 6.2. Ativação da seção

Durante a criação de um Caderno, oferecer a opção de habilitar ou não a seção de notas.

Caso habilitada, o Caderno terá uma área própria para adicionar páginas de anotações.

Avaliar também a possibilidade de habilitar ou desabilitar essa seção posteriormente, sem perder as notas já existentes.

### 6.3. Organização das notas

As notas deverão seguir a ordem de inserção.

Exemplo:

- Nota 1 — Página Markdown criada pelo usuário.
- Nota 2 — Página Markdown criada pelo usuário.
- Nota 3 — Página Markdown criada pelo usuário.

Cada nota deverá funcionar como uma página independente, permitindo escrever, formatar e editar seu conteúdo.

O conteúdo deverá utilizar Markdown, com suporte à visualização formatada.

### 6.4. Identificação e histórico de edição

Cada nota deverá possuir seus próprios metadados:

- Identificador da nota;
- Nome ou identificação;
- Título;
- Data de criação;
- Número de edições;
- Data da última edição.

#### Exemplo de uma nota recém-criada

**Nota 1**

- Título: Teste;
- Número de edições: 0;
- Última edição: Não editada.

#### Exemplo após uma edição

**Nota 1**

- Título: Teste;
- Número de edições: 1;
- Última edição: 05/06/2027.

Quando uma nota for modificada e salva, o aplicativo deverá atualizar automaticamente seus metadados.

O contador deverá aumentar a cada edição salva.

Inicialmente, não será necessário manter uma cópia completa de todas as versões anteriores. O objetivo é registrar a quantidade de alterações e a data da última edição.

### 6.5. Sumário e navegação

A seção de notas deverá aparecer depois de todas as lições durante a exportação para PDF e EPUB.

O sumário principal deverá conter um link para a seção de notas, permitindo acessá-la rapidamente.

Cada nota também poderá possuir uma entrada própria no sumário, caso isso seja adequado à quantidade de conteúdo.

---

## 7. Biblioteca de Cadernos em um único JSON

### 7.1. Objetivo

Atualmente, cada Caderno possui seu próprio arquivo JSON.

A proposta é permitir que um único arquivo JSON represente uma biblioteca contendo vários Cadernos independentes.

O arquivo funcionaria como um contêiner, reunindo diferentes Cadernos sem misturar seus conteúdos, históricos ou configurações.

### 7.2. Exemplo de uma biblioteca

**Biblioteca de conhecimentos variados**

- Caderno de Inglês;
- Caderno de Japonês;
- Caderno de Música;
- Caderno de Matemática;
- Caderno de Poesia.

**Biblioteca de idiomas**

- Caderno de Inglês;
- Caderno de Japonês;
- Caderno de Coreano;
- Caderno de Espanhol;
- Caderno de Francês.

A biblioteca deverá ser genérica, permitindo que o usuário escolha como deseja organizar seus Cadernos.

Não será necessário criar formatos diferentes para cada finalidade.

### 7.3. Independência dos Cadernos

Cada Caderno deverá preservar suas próprias características e configurações:

- Nome;
- Identificador;
- Modalidade;
- Idioma;
- Lições;
- Histórico;
- Configurações de revisão;
- Notas;
- Metadados;
- Outras informações específicas.

Uma alteração em determinado Caderno não deverá modificar acidentalmente os dados de outro.

### 7.4. Limite de Cadernos por biblioteca

Avaliar um limite inicial entre três e cinco Cadernos por biblioteca.

Minha preferência inicial é permitir até **cinco Cadernos**.

O objetivo é manter a biblioteca organizada e evitar arquivos excessivamente grandes.

Entretanto, o limite definitivo não deverá considerar somente a quantidade de Cadernos.

Também deverão ser avaliados:

- Tamanho total do JSON;
- Quantidade de lições;
- Volume de conteúdo;
- Memória utilizada;
- Tempo de abertura;
- Tempo de edição;
- Tempo de exportação;
- Desempenho em dispositivos móveis.

O limite definitivo deverá ser fundamentado em testes.

### 7.5. Compatibilidade com Cadernos individuais

Os Cadernos individuais deverão continuar funcionando normalmente.

Avaliar a possibilidade de:

- Criar um Caderno independente;
- Adicionar um Caderno existente a uma biblioteca;
- Remover um Caderno da biblioteca sem perder seu conteúdo;
- Abrir uma biblioteca;
- Salvar a biblioteca atualizada;
- Exportar um Caderno individual;
- Exportar a biblioteca completa.

A remoção de um Caderno da biblioteca não deverá significar a exclusão de seus dados.

O JSON da biblioteca deverá preservar todos os Cadernos e suas respectivas informações.

---

## 8. Suporte a idiomas e sistemas de escrita

### 8.1. Suporte ao idioma tailandês

Ampliar o suporte a idiomas, incluindo o tailandês.

Quero permitir que o usuário trabalhe com:

- Escrita original em tailandês;
- Romanização tailandesa;
- Tradução para outros idiomas;
- Tradução para o português.

A organização deverá permitir apresentar diferentes versões de uma mesma frase, facilitando o estudo e a comparação entre os idiomas.

### 8.2. Exemplo de organização

**Música: Unloveable — Mild**

Estrutura desejada:

**Original (romanização tailandesa) → Tradução lao → Significado em português**

1. **Gor roo waa chan mai mee kwaam maai**

   → ກໍຮູ້ວ່າຂ້ອຍບໍ່ມີຄວາມໝາຍ

   _(Eu sei que não tenho significado / não sou importante.)_

2. **lae por ja roo waa kong bpen bpai mai dai**

   → ແລະພໍຈະຮູ້ວ່າຄົງເປັນໄປບໍ່ໄດ້

   _(E já dá para saber que provavelmente não vai ser possível.)_

3. **Ying naan tao-rai ying mot wang**

   → ຍິ່ງນານເທົ່າໃດ ຍິ່ງໝົດຫວັງ

   _(Quanto mais tempo passa, mais a esperança se esgota.)_

4. **Meua ter mai-koie-ja han mong tee chan**

   → ເມື່ອເຈົ້າບໍ່ເຄີຍຈະຫັນມອງທີ່ຂ້ອຍ

   _(Quando você nunca sequer olha para mim.)_

5. **Mai waa ja tam chen-rai ter kong ja mai rak gan**

   → ບໍ່ວ່າຈະເຮັດແນວໃດ ເຈົ້າກໍຄົງຈະບໍ່ຮັກກັນ

   _(Não importa o que eu faça, você provavelmente nunca vai me amar.)_

A estrutura deverá permitir que o usuário organize a escrita original, a romanização e as traduções de maneira independente.

É importante que o sistema não fique limitado a uma única combinação de idiomas.

O usuário deverá poder escolher quais versões deseja utilizar em cada lição.

---

## 9. Abertura simultânea de dois Cadernos

### 9.1. Objetivo

Ao abrir uma biblioteca, oferecer uma interface que permita trabalhar com dois Cadernos simultaneamente.

A ideia é dividir a área de trabalho em duas partes, permitindo visualizar e consultar dois Cadernos ao mesmo tempo.

Exemplo:

\[ Caderno de Inglês \] \| \[ Caderno de Matemática \]

### 9.2. Seleção rápida

Na parte superior da interface, disponibilizar menus para trocar os Cadernos abertos.

O usuário poderá selecionar outro Caderno da mesma biblioteca sem precisar voltar à tela inicial.

A proposta é manter dois espaços de trabalho disponíveis, permitindo alternar rapidamente entre os Cadernos da biblioteca.

Não será necessário abrir os cinco Cadernos simultaneamente. Dois espaços já serão suficientes para atender à necessidade inicial.

### 9.3. Responsividade

Em telas grandes, avaliar a divisão lado a lado.

Em dispositivos móveis, considerar uma apresentação com alternância entre os Cadernos, evitando uma divisão que prejudique a leitura.

### 9.4. Navegação interna

A interface deverá oferecer:

- Menu geral da biblioteca;
- Acesso direto a cada Caderno;
- Retorno à biblioteca;
- Navegação para o Caderno anterior;
- Navegação para o próximo Caderno;
- Seleção rápida de outros Cadernos.

As alterações realizadas em qualquer Caderno deverão ser preservadas quando o usuário alternar entre eles.

Ao salvar a biblioteca, todos os Cadernos modificados deverão ser incluídos na nova versão do JSON.

---

## 10. Caderno especial de discografias

### 10.1. Objetivo

Criar uma modalidade especial de Caderno voltada à organização de discografias.

A proposta é permitir que o usuário organize

_(A página termina aqui, com a imagem `Screenshot_4.png` da discografia, que não foi copiada. Ver a Decisão 56.)_
