# PROMPT 50 — Abertura da rodada de aprendizagem: conferir o plano e confirmar as decisões

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Só documentação.

## Objetivo

Deixar o núcleo de aprendizagem (Prompts 51 a 55, 66 e 70) pronto para executar, conferido com o app como ele está.

## Estado atual

O [PLANO-APRENDIZAGEM](../../docs/plans/PLANO-APRENDIZAGEM.md) é de 05/12/2026. Desde então, a Decisão 100(c) pôs o núcleo antes das extensões, a 97 mudou os formatos, e as etapas 4b, 18a e 18b já entregaram parte do estudo ativo. O resto da rodada (56 a 73, sem o 66 e o 70) fica depois do 13d.

## Pré-condições e dependências

Depende dos Prompts 40a e 41 mesclados. Se um deles faltar, parar. As extensões não são pré-condição (100c).

## Decisões

Valem 33 (A2 a A8), 37, 53, 75, 97, 100 e 102. A A1 foi revista pela 100(c), e a A3 vale só do formato final em diante (97). Para confirmar com o dono, uma por vez:

- se a A2 e as A4 a A8 continuam valendo;
- a unidade da revisão (conteúdo ou item), que o 52, o 54 e o 55 usam (100l);
- qualquer item do núcleo que já exista e possa ser encerrado.

## Requisitos

- **Conferir no código** cada linha da tabela "Avaliação da análise externa": ditado, cloze, escuta ativa, captura, favoritos, painel e calendário; se os validadores aceitam campo opcional desconhecido; e o que o progresso por item já guarda.
- **Conferir o que as etapas novas entregaram:** a fila (4b), a sessão de erros, a comparação da resposta (18a), os degraus e os pares (18b) e os campos do contrato (31). Tirar dos prompts do núcleo o que já existe.
- **Conferir de novo, com fonte oficial e data:** FSRS e `ts-fsrs` (versão, licença, tamanho e uso com duas notas); `checkJs` e `noEmit` com módulos ES. Se o 54 já rodou na segunda trilha, usar o relatório dele.
- **Trocar** os nomes antigos pelos atuais ([nomes.md](../nomes.md)) e "lição" por "conteúdo" na parte que a pessoa vê.
- **Passar ao Prompt 49** a validação na extensão do que o núcleo muda, com a lista no aceite dele.
- **Deixar para o ciclo antes do resto do Bloco G** a conferência dos outros prompts, do microfone e do Safari.

## Testes e aceite

- `npm run check` passa, e as dependências do núcleo estão na ordem da fila.
- Cada prompt do núcleo diz o que já existe, com o módulo.
- Nenhum prompt do núcleo exige extensão mesclada.

## Documentação

- PLANO-APRENDIZAGEM: fontes com data, nomes, respostas da seção 4.2 e a rodada marcada como em execução.
- As instruções, só se uma decisão mudar uma regra; o DECISOES, se o dono decidir algo; o CHANGELOG em "Não lançado", sem versão (Decisão 62).

## Rastreabilidade

ID 50 da matriz. Critério da revisão de qualidade (Decisão 94): revalidar as dependências e evitar duplicar o que os blocos anteriores já fizeram. A parte do foco sobre o 49 concluído está superada pela Decisão 100(c).

## Encerramento

Branch `docs/open-learning-round`; commit `docs: open the learning improvements round`. No relatório, as diferenças entre o plano e o código, as fontes e as respostas. Depois do merge, o Prompt 51.
