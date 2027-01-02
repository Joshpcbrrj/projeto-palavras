# PROMPT 9a — Piloto do Context7

- [ ] Feito

Segue o [contrato](../CONTRATO.md). Só medição e relatório, sem ciclo 05 depois.

## Objetivo

Decidir, com critérios escritos antes, se consultar a documentação das bibliotecas pelo Context7 evita erros de API o bastante para entrar no trabalho do projeto.

## Estado atual

A documentação das bibliotecas é lida nas páginas oficiais, e as versões ficam fixas em `js/config.js` e no `package.json`. O Prompt 10 vai avaliar uma biblioteca nova, a do Mermaid.

## Pré-condições e dependências

Depende dos Prompts 4d e 9. O plano precisa da aprovação do dono antes de instalar qualquer coisa. O [piloto do 4d](https://github.com/Joshpcbrrj/projeto-palavras/blob/2ec84cc664edfa432f9cffda0fb7f03c79ddaf4d/prompts/planejamento/saidas/04d-piloto-chrome-devtools.md#o-que-o-piloto-ensinou-sobre-medir) ensinou três cuidados: fixar antes se mede a ferramenta disponível ou usada, com o que fazer se ela ficar sem uso; conferir o uso na primeira execução; e medir primeiro o lado sem ela, para haver espaço para ganho.

## Decisões

Valem 54, 89, 100(g) e 102(i). O plano aprovado fixa, antes de começar:

- a hipótese e a medida principal, com o ganho mínimo;
- os limites das outras medidas: tempo, tentativas, defeitos achados e introduzidos;
- a lista completa de tarefas independentes, com o número mínimo e o motivo da escolha, incluindo bibliotecas pouco conhecidas e APIs do navegador, em que a ferramenta pode atrapalhar;
- o gasto, com a unidade e tudo o que entra: preparo, uso, revisão e correções;
- a ordem alternada com e sem a ferramenta, ou execuções independentes, sem reaproveitar a solução de uma na outra.

## Requisitos

- **Decidido (100g):** a ferramenta recebe só nomes de bibliotecas e perguntas sobre APIs públicas. Nada do código, dos Cadernos, do nome do projeto nem do dono.
- **Decidido (100g):** o piloto só começa depois de conferidos o isolamento e os destinos de rede permitidos. Um envio fora das condições interrompe o piloto e fica registrado.
- **Decidido (100g):** desistência, falha e tarefa incompleta contam como derrota da ferramenta e nunca ficam fora da conta.
- **Decidido (100g):** reprovam na hora a perda de dados, um dado fora do permitido e uma regressão grave. Resultado inconclusivo conta como não adotada.
- **Decidido:** cada resposta da ferramenta é conferida com a documentação oficial da versão que o projeto usa. Resposta de outra versão conta como erro.
- **Decidido:** a configuração do piloto não entra no repositório.

## Testes e aceite

- Relatório em `prompts/planejamento/saidas/` com o plano aprovado, cada tarefa nas duas condições, as falhas e o gasto.
- A regra fixada antes decide. O dono confirma a adoção ou a recusa, registrada no DECISOES.
- `npm run check` passa, e nenhum arquivo publicado muda.

## Documentação

O relatório e o CHANGELOG em "Não lançado". Se adotada, o [CONTRIBUTING](../../CONTRIBUTING.md) diz quando e como usar.

## Rastreabilidade

ID novo das Decisões 100(g) e [102](../../DECISOES.md). Critério da revisão de qualidade (Decisão 94): comparação justa e caminho de rejeição preservado.

## Encerramento

Branch `docs/context7-pilot`; commit `docs: record the Context7 pilot`. Depois do merge, o Prompt 10.
