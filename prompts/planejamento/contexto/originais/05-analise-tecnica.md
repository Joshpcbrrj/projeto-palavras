# 05 — SkillhNotes: Análise técnica e planejamento de evolução

Este documento orienta a análise técnica completa do SkillhNotes e o planejamento de sua evolução.

O objetivo é compreender o estado real do projeto, avaliar as propostas apresentadas nos documentos anteriores, identificar limitações e oportunidades e definir uma estratégia de implementação gradual, organizada e tecnicamente sustentável.

Ao final desta etapa, também deverá ser revisada e reorganizada a fila de prompts existente no repositório, incorporando as decisões e recomendações resultantes de toda a análise.

**Esta etapa é exclusivamente de diagnóstico, planejamento e preparação dos prompts de execução. Não está autorizada a implementação de funcionalidades ou alterações no código.**

## 1. Contexto do projeto

O projeto, anteriormente chamado **Aprendendo Palavras**, passa a se chamar oficialmente **SkillhNotes**.

O novo nome está definido. A estratégia técnica, o momento e a sequência de execução da mudança de identidade ainda deverão ser planejados.

Repositório:

https://github.com/Joshpcbrrj/projeto-palavras

Aplicação publicada:

https://joshpcbrrj.github.io/projeto-palavras/

Referência funcional para análise:

https://github.com/laurent22/joplin

O Joplin deve ser considerado uma referência de funcionalidades e experiência de uso, especialmente para edição, organização e visualização de conteúdo. Não é necessário reproduzir sua arquitetura ou interface.

### Documentos que devem orientar a análise

Considere todos os documentos anteriores:

- **00 — Etapa preparatória: auditoria do contexto existente**
- **01 — Contexto inicial**
- **02 — Visão e proposta de expansão**
- **03 — Ideias complementares para avaliação**
- **04 — Identidade visual e conceito estético**

A auditoria do documento 00 é obrigatória e deve ser utilizada como ponto de partida.

Os documentos 02, 03 e 04 representam propostas e direções para avaliação. Eles não significam que todas as funcionalidades ou mudanças estejam aprovadas para implementação.

Considere também as decisões e observações registradas durante as discussões que deram origem a esses documentos.

Se encontrar contradições, lacunas ou informações desatualizadas, identifique-as e explique suas consequências.

## 2. Compreensão do projeto atual

Faça uma análise aprofundada do repositório e compreenda como o aplicativo funciona atualmente.

Investigue:

- Estrutura de pastas e arquivos;
- Tecnologias utilizadas;
- Arquitetura geral;
- Organização dos módulos JavaScript;
- Componentes da interface;
- Navegação;
- Modelo de dados;
- Estrutura dos arquivos JSON;
- Sistema de cadernos;
- Sistema de lições;
- Repetição espaçada;
- Editor de texto;
- Formatação e visualização;
- Importação e exportação;
- Recursos de áudio;
- Recursos de estudo;
- Armazenamento e persistência;
- Gerenciamento de imagens e mídias;
- Responsividade;
- Testes existentes;
- Documentação;
- Fluxos principais de utilização.

Identifique como os dados são criados, modificados, armazenados, carregados, exportados e recuperados.

Verifique também como o aplicativo se comporta quando os dados são alterados, quando existem informações incompletas e quando arquivos antigos precisam ser carregados.

Compare as informações encontradas com o relatório da auditoria do documento 00.

Não presuma que uma funcionalidade esteja implementada apenas porque existe documentação, referência visual ou código parcialmente relacionado.

Sempre que possível, identifique se cada recurso está efetivamente funcional, parcialmente implementado ou apenas previsto.

### Estado do repositório

Verifique e registre:

- Branch atual;
- Commit atual;
- Existência de alterações locais;
- Arquivos modificados;
- Arquivos não rastreados;
- Situação do repositório em relação ao estado remoto, caso seja possível verificar sem alterar o ambiente.

Não execute `fetch`, `pull`, `checkout`, `reset`, `stash` ou outros comandos que alterem referências, histórico ou estado do Git.

Se não for possível verificar alguma informação com segurança, registre a limitação em vez de tentar contorná-la por meio de operações que modifiquem o ambiente.

### Aplicação publicada

Quando possível, examine também a versão publicada do aplicativo.

Compare seu comportamento e sua interface com o código atual.

Identifique possíveis diferenças entre a versão publicada e a versão presente no repositório.

Não confunda o comportamento da aplicação publicada com o estado atual do código.

## 3. Inventário de funcionalidades

Monte um inventário das funcionalidades existentes e propostas.

Classifique cada uma nas seguintes categorias:

- **Existente e funcional:** já está implementada e atende adequadamente à finalidade.
- **Existente, mas precisa melhorar:** funciona, mas apresenta limitações.
- **Parcialmente implementada:** existe apenas uma parte da funcionalidade.
- **Nova funcionalidade:** ainda precisa ser desenvolvida.
- **Não recomendada:** não apresenta benefício suficiente ou gera complexidade desnecessária.
- **Dependente de arquitetura:** exige decisões estruturais antes de sua implementação.

Avalie os recursos previstos nos documentos 02 e 03, considerando também o que já existe no projeto.

Identifique:

- Funcionalidades repetidas;
- Propostas que podem ser agrupadas;
- Recursos que dependem de outros;
- Recursos que podem ser implementados de maneira mais simples;
- Funcionalidades que poderiam prejudicar a experiência de uso;
- Ideias que devem ser adiadas ou descartadas.

Não transforme automaticamente todas as sugestões em tarefas de desenvolvimento.

O objetivo é definir o conjunto de funcionalidades que realmente agrega valor ao SkillhNotes.

## 4. Avaliação da arquitetura e do modelo de dados

Esta é uma das partes mais importantes do planejamento.

Avalie se a arquitetura atual consegue sustentar a expansão proposta ou se precisa de ajustes.

### 4.1. Estrutura dos cadernos e lições

Considere:

- Cadernos de idiomas;
- Cadernos de poesia;
- Cadernos de músicas;
- Cadernos de letras;
- Cadernos de estudos;
- Cadernos de anotações;
- Cadernos personalizados;
- Cadernos mistos.

Avalie como representar as modalidades sem criar estruturas rígidas ou duplicadas.

Uma mesma aplicação deve permitir que o usuário escolha uma modalidade predominante para o caderno, mas também possa utilizar diferentes tipos de conteúdo dentro dele.

Considere que uma lição pode ter uma modalidade diferente da modalidade predominante do caderno.

Avalie também:

- Campos obrigatórios e opcionais;
- Campos personalizados;
- Identificadores estáveis;
- Relações entre cadernos e lições;
- Categorias e etiquetas;
- Ordem de inserção;
- Organização manual;
- Filtros e agrupamentos;
- Duplicação;
- Histórico de versões;
- Compatibilidade entre versões.

Apresente exemplos de estruturas JSON quando isso ajudar a explicar a proposta.

### 4.2. Compatibilidade e migração de dados

Avalie como evoluir o modelo de dados sem comprometer os cadernos e arquivos já existentes.

Considere:

- Compatibilidade com arquivos antigos;
- Versionamento do formato;
- Migração automática ou assistida;
- Preservação de informações;
- Tratamento de campos desconhecidos;
- Recuperação em caso de falha;
- Exportação e importação entre versões.

Qualquer mudança estrutural deve apresentar uma estratégia de migração e preservação dos dados.

### 4.3. Editor de texto

Avalie as alternativas:

- Markdown tradicional;
- Editor baseado em blocos;
- Arquitetura híbrida.

Considere as propostas dos documentos 02 e 03.

A análise deve considerar:

- Facilidade de edição;
- Visualização em tempo real;
- Edição e pré-visualização lado a lado;
- Inserção de imagens;
- Tabelas;
- Citações;
- Traduções;
- Código;
- Áudio e vídeo;
- Cifras;
- Tablaturas;
- Partituras;
- Anotações;
- Exportação;
- Compatibilidade com conteúdo antigo.

Não escolha uma abordagem apenas por ser mais moderna ou popular.

Justifique qual solução oferece o melhor equilíbrio entre flexibilidade, simplicidade, desempenho e manutenção.

### 4.4. Imagens e mídias

Avalie como armazenar e organizar imagens e outros arquivos.

Considere:

- Arquivos locais;
- Referências externas;
- Biblioteca geral;
- Biblioteca por caderno;
- Reutilização de arquivos;
- Prevenção de duplicação;
- Portabilidade;
- Importação e exportação;
- Integridade dos arquivos.

Avalie se o JSON atual é suficiente ou se seria necessário um pacote de exportação com arquivos associados.

Priorize soluções que permitam ao usuário manter seus dados sob controle e utilizar o aplicativo sem depender obrigatoriamente de serviços externos.

### 4.5. Repetição espaçada

Avalie a estrutura atual do sistema de revisão.

Considere:

- Revisão por caderno;
- Revisão por lição;
- Revisão opcional;
- Histórico de revisões;
- Ajuste de intervalos;
- Antecipação e adiamento;
- Desativação da revisão;
- Integração com idiomas e estudos.

O sistema deve continuar independente do conteúdo principal.

Não obrigue todos os tipos de caderno ou lição a utilizar repetição espaçada.

### 4.6. Recursos musicais

Avalie como estruturar conteúdos musicais:

- Letras;
- Cifras;
- Tablaturas;
- Partituras;
- Acordes;
- Tonalidades;
- BPM;
- Afinação;
- Capotraste;
- Partes da música;
- Ferramentas de prática.

Considere formatos estruturados, como MusicXML e ABC, quando forem adequados.

Avalie também a possibilidade de transposição, metrônomo, rolagem automática e repetição de trechos.

Separe o que pode ser implementado diretamente no aplicativo do que dependeria de bibliotecas ou serviços externos.

### 4.7. Outros recursos especializados

Avalie como a arquitetura poderia acomodar recursos específicos para:

- Idiomas;
- Poesia;
- Literatura;
- Estudos;
- Anotações;
- Documentos;
- Outros tipos de conteúdo que possam surgir futuramente.

A estrutura deve permitir expansão sem transformar cada modalidade em um módulo isolado e incompatível com os demais.

## 5. Experiência de uso e interface

Considere a identidade visual proposta no documento 04.

Avalie a interface atual e identifique como ela poderia evoluir para refletir a identidade do SkillhNotes.

Considere:

- Tela inicial;
- Navegação;
- Cadernos;
- Lições;
- Editor;
- Visualização;
- Busca;
- Menus;
- Cartões;
- Ícones;
- Tipografia;
- Cores;
- Temas claro e escuro;
- Responsividade;
- Acessibilidade.

Avalie também as referências de experiência de uso do Joplin e do Google Keep, especialmente para edição, organização e escrita.

Não recomende uma reformulação completa sem justificativa técnica ou de usabilidade.

Priorize o reaproveitamento da estrutura atual e uma evolução visual gradual.

Identifique quais mudanças podem ser realizadas por meio de ajustes de estilo e quais exigiriam alterações estruturais.

A interface deve continuar simples e intuitiva, mesmo com o aumento da quantidade de recursos.

## 6. Arquitetura evolutiva

Proponha uma estratégia de evolução que preserve o que já funciona.

Avalie:

- Quais módulos devem ser mantidos;
- Quais precisam ser refatorados;
- Quais podem ser criados;
- Quais responsabilidades devem ser separadas;
- Quais dependências devem ser evitadas;
- Como organizar recursos compartilhados;
- Como testar as mudanças;
- Como preservar compatibilidade.

Evite uma reescrita completa do aplicativo sem demonstrar sua necessidade.

Se recomendar uma mudança estrutural, explique:

1. Qual problema ela resolve;
2. Por que a arquitetura atual não atende adequadamente;
3. Quais benefícios oferece;
4. Quais riscos apresenta;
5. Qual seria o esforço aproximado;
6. Se existe uma alternativa mais simples.

Quando apresentar uma possível estrutura de pastas ou módulos, diferencie claramente o que existe atualmente do que está sendo proposto.

## 7. Priorização das funcionalidades

Organize as funcionalidades identificadas em uma proposta de prioridades.

Considere:

- Benefício para o usuário;
- Complexidade;
- Dependências;
- Impacto na arquitetura;
- Riscos;
- Compatibilidade com os dados existentes;
- Facilidade de validação;
- Possibilidade de implementação gradual.

Utilize categorias como:

**Essencial:** necessário para sustentar a evolução ou corrigir limitações importantes.

**Prioridade alta:** oferece benefício significativo e possui justificativa clara.

**Prioridade intermediária:** agrega valor, mas pode aguardar outras etapas.

**Futuro:** interessante, porém não necessário no início.

**Não recomendado:** complexidade ou custo não justificado pelo benefício.

Agrupe funcionalidades relacionadas quando isso tornar a implementação mais coerente.

Não organize as tarefas apenas por facilidade. Considere as dependências e a ordem correta de construção.

## 8. Plano de evolução e entregáveis

Ao final da análise, apresente os seguintes resultados:

### A. Diagnóstico da arquitetura atual

Descreva a arquitetura existente, seus pontos fortes, limitações e possíveis problemas.

### B. Inventário de funcionalidades

Apresente a situação de cada funcionalidade relevante, utilizando as classificações definidas neste documento.

### C. Comparação com as propostas

Compare o estado atual do projeto com os documentos 02 e 03.

Identifique o que já existe, o que precisa melhorar, o que é novo, o que se sobrepõe e o que não vale a pena implementar.

### D. Análise do histórico e dos prompts existentes

Examine os prompts e documentos existentes no repositório.

Identifique:

- Prompts já executados;
- Prompts ainda não executados;
- Prompts desatualizados;
- Prompts repetidos;
- Prompts com dependências;
- Prompts que precisam ser divididos;
- Instruções contraditórias;
- Requisitos que ainda precisam de aprovação.

Não execute automaticamente os prompts encontrados.

### E. Problemas e riscos

Apresente problemas técnicos, limitações, riscos de compatibilidade, dificuldades de manutenção e possíveis impactos sobre os dados existentes.

Diferencie problemas confirmados de hipóteses que precisam ser verificadas.

### F. Proposta de modelo de dados

Apresente uma proposta de evolução do modelo de dados, com exemplos JSON quando necessário.

Explique como preservar os arquivos existentes e realizar futuras migrações.

### G. Organização dos módulos

Apresente uma proposta de organização dos módulos e responsabilidades.

Diferencie a estrutura atual da estrutura recomendada.

### H. Roteiro de implementação

Organize as etapas de desenvolvimento na ordem recomendada.

Para cada etapa, informe:

- Objetivo;
- Funcionalidades envolvidas;
- Arquivos ou módulos provavelmente afetados;
- Dependências;
- Complexidade estimada;
- Riscos;
- Critérios de conclusão;
- Forma de validação.

### I. Estratégia de migração

Explique como preservar os dados existentes durante a evolução.

Inclua versionamento, compatibilidade, migração e recuperação de falhas, quando aplicáveis.

### J. Estratégia de rebranding

Planeje a transição definitiva de Aprendendo Palavras para SkillhNotes.

Avalie os impactos sobre:

- Nome exibido na interface;
- Títulos e textos;
- Identidade visual;
- Ícones e recursos gráficos;
- Configurações;
- Documentação;
- Referências internas;
- Nome do repositório;
- URL do GitHub Pages;
- Configurações de publicação;
- Armazenamento local;
- Arquivos JSON existentes;
- Possíveis referências antigas utilizadas pelos usuários.

Diferencie identificadores técnicos que podem ser preservados por compatibilidade de elementos visíveis que precisam adotar o novo nome.

Não execute a mudança de nome do repositório, da URL ou da aplicação nesta etapa.

Apresente uma estratégia que minimize riscos e evite perda de dados ou interrupção de acesso.

### K. Primeira etapa de implementação

Recomende qual deve ser a primeira etapa prática de desenvolvimento depois da aprovação do planejamento.

Justifique por que ela deve vir primeiro e quais resultados devem ser alcançados antes de avançar.

### L. Critérios gerais de conclusão

Defina critérios para considerar as etapas concluídas.

Considere funcionamento, compatibilidade, usabilidade, testes, documentação e preservação dos dados.

### M. Decisões pendentes

Liste as decisões que dependem de aprovação do usuário.

Separe-as das decisões puramente técnicas que podem ser recomendadas com justificativa.

### N. Revisão e reorganização da fila de prompts do projeto

Ao concluir o diagnóstico e o planejamento, faça uma revisão completa dos prompts existentes no repositório que foram preparados para orientar a evolução do SkillhNotes.

O objetivo é deixar a fila de prompts organizada, atualizada e pronta para execução, refletindo todas as decisões e funcionalidades discutidas durante este planejamento.

Para isso:

1. Identifique todos os prompts existentes e entenda a finalidade de cada um.
2. Compare seu conteúdo com os documentos 00, 01, 02, 03, 04 e com os resultados desta análise técnica.
3. Atualize os prompts para incorporar as decisões aprovadas e as recomendações definidas durante o planejamento.
4. Elimine redundâncias, resolva contradições e ajuste instruções que tenham ficado desatualizadas.
5. Organize os prompts na ordem correta de execução, respeitando dependências técnicas e etapas de implementação.
6. Divida prompts muito extensos em etapas menores quando isso facilitar a execução e a validação.
7. Garanta que cada prompt tenha um objetivo claro, escopo definido, critérios de conclusão e instruções compatíveis com as etapas anteriores.
8. Preserve informações importantes dos prompts originais, evitando descartar requisitos sem justificativa.
9. Identifique quais decisões ainda dependem da aprovação do usuário e não as transforme automaticamente em requisitos definitivos.
10. Considere que os documentos de contexto e planejamento não devem ser confundidos com os prompts de implementação. Organize cada tipo de documento de maneira clara.

**Ordem de trabalho obrigatória:**

A revisão e reorganização da fila de prompts deverá ser realizada após a conclusão do diagnóstico e do planejamento, mas antes de qualquer implementação de código.

Ao terminar, apresente:

- A lista completa dos prompts revisados e sua ordem de execução;
- O objetivo de cada prompt;
- As dependências entre as etapas;
- Um resumo das alterações feitas em relação aos prompts originais;
- Os pontos que ainda precisam de aprovação;
- A identificação dos prompts que foram criados, atualizados, divididos, substituídos ou considerados desnecessários.

Os prompts revisados devem constituir a nova sequência oficial de execução do projeto.

Não execute nenhum desses prompts durante esta etapa. A finalidade é somente preparar e organizar a sequência para que o usuário possa iniciar sua execução posteriormente, um prompt por vez.

**Importante:** essa revisão da fila de prompts faz parte obrigatória dos entregáveis desta etapa. Não a trate como uma sugestão opcional ou como uma atividade para uma etapa futura.

## 9. Qualidade do diagnóstico e das recomendações

Todas as conclusões devem ser fundamentadas em evidências do projeto.

Sempre que possível:

- Informe os arquivos analisados;
- Cite nomes de funções, módulos e componentes;
- Indique onde estão os dados e como são utilizados;
- Apresente exemplos concretos;
- Explique a origem dos problemas identificados;
- Diferencie fatos, hipóteses e recomendações;
- Justifique decisões arquiteturais;
- Informe limitações da análise.

Não invente funcionalidades, estruturas ou arquivos que não tenham sido encontrados.

Não apresente como existente algo que seja apenas uma proposta.

Quando não houver evidências suficientes, declare a incerteza e indique como ela poderá ser verificada posteriormente.

Organize os resultados em tabelas sempre que isso facilitar a comparação e a leitura.

## 10. Restrições desta etapa

Durante toda a análise e preparação do planejamento:

- Não altere arquivos do código-fonte.
- Não implemente funcionalidades.
- Não faça commits.
- Não remova ou reorganize arquivos do projeto.
- Não instale, atualize ou remova dependências.
- Não execute comandos que modifiquem o projeto.
- Não altere referências, histórico ou estado do Git.
- Não execute automaticamente prompts antigos ou novos.
- Não faça mudanças no nome do repositório.
- Não altere a URL publicada.
- Não realize o rebranding.
- Não crie ou substitua recursos gráficos.
- Não faça alterações na aplicação publicada.

Evite executar testes, builds ou ferramentas que possam modificar arquivos, dependências, caches ou o ambiente do projeto.

Se alguma verificação exigir uma operação com risco de alteração, não a execute. Explique a limitação e indique como poderia ser validada posteriormente.

### Princípios que devem ser preservados

O planejamento deve priorizar:

- Simplicidade;
- Modularidade;
- Manutenção;
- Compatibilidade;
- Portabilidade;
- Preservação dos dados;
- Evolução gradual;
- Boa experiência de uso;
- Independência de serviços externos sempre que possível.

Não considere obrigatórios:

- Backend;
- Sistema de login;
- Banco de dados remoto;
- Serviços pagos;
- Sincronização em nuvem;
- Dependência de plataformas externas.

Esses recursos só devem ser recomendados se houver justificativa concreta e se forem apresentados seus custos, limitações e alternativas.

## 11. Resultado esperado

Ao concluir esta etapa, deverá existir:

1. Um diagnóstico confiável do estado atual do SkillhNotes.
2. Um inventário das funcionalidades existentes e propostas.
3. Uma avaliação crítica das ideias dos documentos anteriores.
4. Uma proposta de arquitetura evolutiva.
5. Uma proposta de modelo de dados.
6. Uma estratégia de compatibilidade e migração.
7. Uma avaliação da experiência de uso e identidade visual.
8. Um roteiro de implementação priorizado.
9. Uma estratégia para o rebranding.
10. Uma definição da primeira etapa de desenvolvimento.
11. Critérios de conclusão e validação.
12. Uma lista das decisões que dependem de aprovação.
13. Uma fila de prompts revisada, atualizada e organizada para orientar a execução futura do projeto.

## 12. Instrução final

Execute somente a análise, o diagnóstico, o planejamento e a revisão da fila de prompts conforme definido neste documento.

A prioridade é compreender o projeto real antes de propor mudanças.

Não implemente nenhuma funcionalidade nem altere o código durante esta etapa.

Ao terminar, apresente os resultados de maneira organizada, objetiva e fundamentada.

A nova fila de prompts deverá estar preparada para execução sequencial, mas nenhuma etapa de implementação deverá ser iniciada sem a aprovação do usuário.

Aguarde essa aprovação antes de realizar qualquer alteração no projeto.
