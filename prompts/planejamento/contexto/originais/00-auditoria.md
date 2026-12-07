# 00 — Etapa preparatória: auditoria do contexto existente

Antes de começarmos a planejar a próxima fase do SkillhNotes (antigo Aprendendo Palavras), quero que você examine o contexto de desenvolvimento que já existe no repositório local.

O projeto passará a se chamar oficialmente **SkillhNotes**. Essa mudança de identidade já está decidida, mas sua estratégia técnica, seu planejamento e seu momento de execução serão definidos posteriormente.

Além do código-fonte, existem instruções, documentos, artefatos e prompts de desenvolvimento que fazem parte do histórico do projeto.

Quero que você examine:

1. O arquivo `CLAUDE.md` e suas instruções.
2. Outros arquivos de instruções relevantes, inclusive aqueles existentes em subpastas.
3. Os artefatos e documentos existentes no repositório local.
4. Os prompts de desenvolvimento que ainda estão disponíveis e não foram executados.
5. Documentos de planejamento, decisões técnicas e registros de tarefas anteriores.
6. O estado atual do código e das funcionalidades implementadas.
7. O histórico de desenvolvimento disponível no próprio repositório, quando relevante.

## 1. Estado atual do repositório

Antes de iniciar a investigação, identifique:

- Branch atual;
- Commit atual;
- Se existem alterações locais não commitadas;
- Se existem arquivos novos ou não rastreados;
- Se o repositório local parece estar atualizado em relação à origem, caso seja possível verificar sem modificar nada.

Não faça checkout, pull, reset, stash ou qualquer outra operação que altere o estado do repositório.

A verificação da origem deve ser somente de leitura. Não faça fetch ou outras operações que atualizem referências ou metadados locais apenas para realizar essa comparação. Se não for possível verificar a situação remota sem modificar o ambiente, informe essa limitação.

Se houver alterações locais, não tente corrigi-las ou descartá-las. Apenas registre que existem e considere isso durante a análise.

## 2. O que preciso descobrir

- Quais orientações e decisões anteriores continuam válidas?
- Quais funcionalidades já foram implementadas?
- Quais prompts parecem já ter sido executados?
- Quais prompts ainda estão pendentes?
- Existem prompts parcialmente executados?
- Existem tarefas duplicadas ou que perderam relevância?
- Existem decisões anteriores que podem entrar em conflito com a nova visão do aplicativo?
- Há informações importantes nos artefatos que não estão registradas no `CLAUDE.md`?
- Existem instruções antigas que podem estar desatualizadas?
- Há funcionalidades implementadas que ainda não foram documentadas?

## 3. Como apresentar o resultado

Organize o levantamento em:

1. **Contexto do projeto:** resumo das instruções e decisões existentes.
2. **Estado do repositório:** branch, commit e situação das alterações locais.
3. **Artefatos encontrados:** identificação, localização e finalidade dos documentos relevantes.
4. **Prompts pendentes:** relação dos prompts, seus objetivos e situação aparente.
5. **Histórico de desenvolvimento:** o que parece ter sido realizado e o que continua em aberto.
6. **Conflitos e redundâncias:** possíveis incompatibilidades entre as instruções e tarefas anteriores.
7. **Recomendações:** o que deve ser preservado, revisado, executado posteriormente ou descartado.

Para os prompts encontrados, classifique cada um, quando possível, como:

- Executado e confirmado;
- Parcialmente executado;
- Pendente;
- Obsoleto;
- Redundante;
- Dependente de outra tarefa;
- Situação não confirmada.

Não considere um prompt concluído apenas porque existe um artefato com nome semelhante. Verifique se o resultado esperado realmente está presente no código ou na documentação.

## 4. Avaliação dos prompts antigos

Não execute os prompts pendentes nesta etapa.

Quero apenas que você leia, compreenda seus objetivos e avalie:

- Se ainda fazem sentido;
- Se já foram atendidos por outras implementações;
- Se continuam compatíveis com a direção atual do projeto;
- Se deveriam ser executados antes ou depois do novo planejamento;
- Se devem ser incorporados ao futuro roadmap;
- Se podem ser descartados sem prejuízo.

Não descarte nem altere os arquivos dos prompts.

## 5. Restrições

- Não altere arquivos.
- Não execute tarefas descritas nos prompts encontrados.
- Não faça commits.
- Não remova nem reorganize arquivos.
- Não instale dependências.
- Não execute comandos que modifiquem o repositório, suas dependências ou configurações locais.
- Comandos de leitura e inspeção são permitidos, desde que não produzam alterações no ambiente.
- Não execute builds, testes ou outras verificações que possam gerar arquivos, modificar caches ou alterar o estado do projeto.
- Não considere documentação como prova de que uma funcionalidade está implementada.
- Sempre que possível, indique os caminhos dos arquivos que fundamentam suas conclusões.
- Diferencie o que foi confirmado do que é apenas uma hipótese.
- Se alguma informação não estiver disponível ou não puder ser verificada, declare essa limitação em vez de presumir uma resposta.
- Não confunda o estado do repositório local com o estado do repositório remoto.

## 6. Orientação final

Ao terminar, apresente o relatório da auditoria e aguarde o envio dos próximos documentos.

Depois desta auditoria, vou compartilhar a visão de expansão do produto, ideias complementares, a identidade visual desejada e uma instrução específica para uma análise técnica mais abrangente.

O objetivo é combinar o histórico real de desenvolvimento com a nova visão, sem perder decisões importantes nem repetir trabalho.

**Nesta etapa, quero somente uma auditoria do contexto existente. Não comece a implementar, executar prompts antigos ou planejar alterações no código.**
