# PROMPT 61 — Lição para mandar a alguém

**Critério da revisão de qualidade (Decisão 94)** — Exibir resumo do que será incluído no compartilhamento e conferir ausência de dados não selecionados.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** Entram neste prompt "Compartilhar uma cópia" do Caderno inteiro e "baixar sem as Notas" (Decisão 102l). A cópia sai com identidade nova e sem progresso, histórico, posição, respostas digitadas, dicas, meta e motivo do estudo, salvo o que a pessoa marcar na prévia. "Baixar sem as Notas" cobre a Nota de cada conteúdo e as notas do Caderno, em todos os formatos, e o arquivo não substitui o Caderno da pessoa: o app diz que ele está incompleto. Imagens só vão com escolha explícita (100a). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajuste da Decisão 81 (17/12/2026):** Reduzido pela Decisão 81 (i): "salvar este conteúdo do Caderno como avulso, sem o progresso", com a prévia do que vai no arquivo e a nota de quem manda, sobre o formato avulso do pacote v3 (81a). Quem recebe abre em "Abrir conteúdo salvo" e usa o "Adicionar ao caderno" da [Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md); não há função "Acrescentar ao meu Caderno" à parte. A nota de quem manda pode usar a Nota do conteúdo (81d), trocada pela de quem manda só no arquivo. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: exportar uma lição do Caderno como arquivo para outra pessoa abrir no app, sem o progresso de quem mandou, e acrescentá-la ao próprio Caderno. Fica fora: servidor, link de compartilhamento, conta, turma on-line e mesclar Cadernos (Decisão 32, D5).

Contexto: Projeto SkillHNotes. Decisões 37 (feito para a comunidade; liberdade) e 39. Os prompts anteriores a este na fila já estão concluídos, incluindo os materiais com origem organizados (Prompt 58). Hoje a pessoa pode mandar o PDF ou o EPUB de um material avulso, mas uma lição do Caderno leva junto as datas, as marcações e as notas dela. Um professor ou um amigo quer montar um material e mandar; cada pessoa estuda e guarda o próprio progresso.

Tarefa: Criar "Mandar esta lição": um arquivo com o material da lição e a origem, sem o progresso, que o app abre e permite acrescentar ao Caderno de quem recebe.

## 1. Levantamento antes de editar
- Ler a exportação de material avulso (PDF, EPUB e pacote), a abertura de arquivos na tela Revisar, o acrescentar lição ao Caderno, o contrato dos formatos (Prompt 31) e a origem dos materiais (Prompts 19 a 21 e 58). Propor o arquivo (de preferência o PDF ou o EPUB avulso que o app já reabre, com o pacote) e o que sai e o que fica. Apresentar o plano e aguardar aprovação.

## 2. O que vai e o que não vai
- Vai: o material da lição (texto, frases ou palavras), o modo, o idioma e a variante, a origem e seus campos, a tradução embaixo de cada linha e as estrofes (Prompt 21), e uma nota opcional de quem manda ("Para a aula de sexta").
- Não vai: datas, etapa de revisão, histórico, marcações "Entendi" e "Revisar", notas pessoais, palavras capturadas, o nome do Caderno e a nota "Por que estou estudando" (Prompt 60).
- Antes de baixar, uma prévia mostra exatamente o que vai no arquivo.

## 3. Receber
- Quem recebe abre o arquivo como hoje (tela Revisar): estuda como material avulso ou usa "Acrescentar ao meu Caderno", que cria uma lição nova com a origem e começa a escada de revisão do zero. Idioma diferente do Caderno é recusado, como já acontece (Decisão 22).
- O app não manda nada: a pessoa envia o arquivo pelo canal que quiser.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/ (três idiomas), os formatos, o guia de uso (fonte) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio).
- Testes: o arquivo não contém nenhum dado de progresso (conferir campo a campo), prévia, nota de quem manda, abrir como avulso, acrescentar ao Caderno (escada do zero, origem mantida), idioma diferente recusado, PDF e EPUB juntos, textos nos 8 idiomas e teste de ponta a ponta (mandar, abrir em outra sessão, acrescentar).

## Validação
`npm run check` e EPUBCheck sem erros. Conferir o fluxo com dois navegadores (quem manda e quem recebe).

## Git
- Branch: `feat/mandar-licao`.
- Commit: `feat: share a lesson as a file without the sender's progress`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Formato escolhido, o que vai e o que não vai, fluxo de quem recebe, testes e limitações.
```
