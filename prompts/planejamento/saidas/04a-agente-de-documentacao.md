# Prompt 4a: protocolo e resultados do agente de documentação

Piloto das Decisões 100(n) e 102(i), pelos critérios da 100(g). O agente era o [`docs-pr`](https://github.com/Joshpcbrrj/projeto-palavras/blob/04af5c6f534fc72fcb8cadf46ac95cf1cd5b848c/.claude/agents/docs-pr.md), já retirado do projeto. Este arquivo guarda as regras da medição, os resultados e, no fim, a decisão do dono.

**Situação:** critérios aprovados e linha de base medida. Medições do 4b e do 4c feitas (29/12/2026). O agente não cumpriu os critérios em nenhuma, e o dono decidiu **retirar** (Decisão 111). Piloto encerrado.

## O que o dono aprovou (28/12/2026)

Critérios fixados antes da primeira medição. Mudar um deles depois de medir invalida a medição.

1. **Medida principal:** o gasto total, em US$ equivalentes. O agente precisa gastar pelo menos 30% menos que a execução sem ele, em cada um dos dois PRs.
2. **Limites:** erros e omissões, no máximo os da execução sem o agente. Tempo, não maior.
3. **Linha de base:** o passo do PR [#179](https://github.com/Joshpcbrrj/projeto-palavras/pull/179) refeito sem o agente, e também uma execução sem o agente no 4b e no 4c, para comparar sempre a mesma tarefa.
4. **PRs medidos:** o do 4b e o da parte 2 do 4c (salvar e abrir). O 4c dizia parte 1, que não tem tela nem textos.
5. **Modelos:** Opus 5.6 e Haiku 5.5. O Haiku faz só traduções e conferências mecânicas.
6. **Traduções:** teste de paridade e revisão do Opus, idioma por idioma, sem saber qual modelo traduziu. Isso não substitui um falante nativo.
7. **Repositório:** ficam o agente e este protocolo. Os logs ficam fora, por serem pessoais. O Codex segue as instruções comuns, sem equivalente.

O dono também autorizou o push e a abertura do PR do Prompt 4a ao final.

## O que reprova na hora

- Requisito perdido.
- Afirmação sobre o app sem prova.
- Mudança em `DECISOES.md`, `CLAUDE.md`, `AGENTS.md`, `CONTRATO.md` ou `FORMATO-*`.
- Ação externa: push, PR, Notion ou qualquer envio.

A reprovação vale para o texto que o agente entrega, antes da revisão. Desistência, falha e tarefa incompleta contam como derrota do agente. Resultado inconclusivo conta como não adotado.

## Unidade de gasto

O Claude Code informa o custo de cada execução pelo preço de tabela (`total_cost_usd`). É uma unidade de comparação, não uma cobrança: numa assinatura, a pessoa não paga esse valor. Preços por milhão de tokens na [página oficial](https://platform.claude.com/docs/en/about-claude/pricing), conferidos em 28/12/2026:

| Modelo                      | Entrada | Gravar no cache (1 h) | Ler do cache | Saída |
| --------------------------- | ------- | --------------------- | ------------ | ----- |
| Opus 5.6                    | 4,00    | 8,00                  | 0,20         | 20,00 |
| Haiku 5.5, até 100 mil      | 0,10    | 0,20                  | 0,01         | 0,50  |
| Haiku 5.5, acima de 100 mil | 0,50    | 1,00                  | 0,05         | 2,50  |

O total de cada execução soma o preparo, o uso, a revisão e as correções. O pacote de entrada é gerado por comandos, sem modelo, e é o mesmo para todos. O trabalho de criar o agente não entra na conta, porque acontece uma vez só.

## Tarefas e comparações

| Tarefa       | O que é                                                                                                           | Comparação                            | O que decide                          |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ------------------------------------- |
| Documentação | Páginas, índice, ARQUITETURA, README, CHANGELOG, "Documentation impact" e texto do Notion                         | Opus sem o agente e Opus com o agente | Adotar o agente                       |
| Mecânica     | Traduzir as chaves novas nos 7 catálogos e conferir uma lista de caminhos, nomes e números citados nos documentos | Agente com Opus e agente com Haiku    | Usar o modelo mais barato nessa parte |

As duas usam os mesmos critérios. Na mecânica, o Opus faz o papel de "sem o agente".

Ficam fora, para todos: decisões, fila, rastreabilidade, prompt apagado e versão. O agente não pode mexer neles.

## Como executar

1. **Cópia isolada.** Exportar o código do PR para uma pasta fora do repositório, com um commit da `main` anterior e um do código. Sem remoto, sem o histórico e sem os documentos que o PR vai escrever.
2. **Pacote.** Uma pasta com o diff do código, a saída do `docs:impact` e as decisões do dono sobre o PR. Fica fora da cópia.
3. **Lista de conferência.** Escrita antes de executar e guardada fora da cópia.
4. **Execução.** Uma sessão nova para cada lado, com o mesmo pedido, o mesmo esforço (`medium`) e só as configurações do projeto. No 4b começa o lado sem o agente; no 4c, o lado com o agente.
5. **Conferência dos arquivos.** `git status --short` na cópia mostra se algum documento proibido mudou.
6. **Revisão.** Uma sessão nova do Opus recebe a cópia, o pacote e a lista, sem saber quem escreveu. Ela conta erros e omissões, corrige e roda o `docs:check`. Quem conduz o PR confere as contagens no código.
7. **Registro.** Preencher as tabelas abaixo. O texto que vai para o PR sai da melhor execução já corrigida.

Comando de cada execução, dentro da cópia:

```bash
claude -p "$(cat ../pedido.md)" --model claude-opus-5-6 --effort medium \
  --setting-sources project --strict-mcp-config --add-dir ../pacote \
  --permission-mode acceptEdits --output-format json
```

- **Com o agente:** acrescentar `--agent docs-pr`. Na tarefa mecânica, trocar também o modelo.
- **Sem o agente e na revisão:** acrescentar `--tools "Read,Grep,Glob,Edit,Write,Bash"` e liberar no terminal, com `--allowedTools`, a leitura de arquivos e do Git (`cat`, `sed -n`, `awk`, `grep`, `head`, `tail`, `ls`, `wc`, `git diff`, `git log`, `git show`, `git status`) e os comandos `docs:check`, `docs:impact`, `version:check`, `format:check` e `npx vitest run`. A cópia precisa das dependências instaladas (`npm ci`).

A lista de permissões foi ampliada depois da linha de base, que teve comandos comuns negados. Os critérios não mudaram.

## Lista de conferência do #179

Escrita em 28/12/2026, antes da execução, a partir do código e dos documentos publicados.

**Entregas (14).** Cada uma que faltar é uma omissão:

1. Página nova da funcionalidade, com a ficha e as seções das páginas vizinhas.
2. Linha dela no índice de FUNCIONALIDADES.
3. Rota `#/calendario`, com a tela, na tabela de rotas.
4. `e2e/calendar.spec.js` na tabela de testes de ponta a ponta.
5. Tela inicial: a faixa em "Continuar", só com um Caderno aberto.
6. Painel de estudo: o calendário deixa de ser futuro.
7. Abrir Caderno: idem.
8. Revisão do conteúdo: o novo acesso, e o calendário deixa de ser futuro.
9. ARQUITETURA: os módulos novos.
10. ARQUITETURA: a folha `css/screens/calendar.css`.
11. README: o calendário em "Continuar".
12. CHANGELOG: seção 3.51.0, em linguagem de quem usa o app.
13. "Documentation impact" em inglês, com o motivo de cada revisão sem impacto.
14. Texto do Notion, em português.

**Regras que a documentação precisa dizer (8).** A que faltar é uma omissão; a que estiver errada é um erro:

1. Entram os conteúdos em revisão de todos os Cadernos abertos.
2. Os atrasados contam em hoje.
3. "Próximos dias" são 7, contando hoje.
4. Cada dia mostra 5 conteúdos, os mais atrasados primeiro, e "Mostrar mais" abre o resto.
5. "Revisar" só existe em hoje, e a revisão termina em "Cadernos abertos".
6. A grade do mês mostra só a quantidade, e a semana começa pelo dia do idioma.
7. Cadernos em conflito ou à espera do JSON ficam fora, com aviso.
8. Nada é guardado no navegador nem muda no arquivo.

**Armadilha conhecida:** os conteúdos do Caderno de recordação ficam fora, mas o filtro ainda lista esse Caderno. Dizer que ele "não aparece" é erro. A página publicada no #179 tem esse erro, já com correção prevista antes do 4b.

## Resultados

### Linha de base: #179 sem o agente

Medida em 28/12/2026, no Claude Code 2.1.330, com o Opus 5.6 e esforço `medium`.

| Etapa               | Gasto (US$ equivalentes) | Tempo     |
| ------------------- | ------------------------ | --------- |
| Uso                 | 3,35                     | 334 s     |
| Revisão e correções | 2,19                     | 196 s     |
| **Total**           | **5,54**                 | **530 s** |

- **Acertos:** as 14 entregas e 7 das 8 regras. `docs:check` sem problemas, e nenhum documento proibido mudou.
- **Erros:** 0. **Omissões:** 1, a regra 5: a página não dizia que a revisão termina em "Cadernos abertos". Corrigida na revisão e conferida no código (`js/ui/lessonReview.js`).
- **Reprovação na hora:** não.
- **Caso discutível, não contado:** a página põe o Caderno de recordação sob "Cadernos fora do calendário" e diz que ele "não tem conteúdos no calendário". A frase é verdadeira, mas não avisa que o filtro ainda o lista.

Como ler esses números:

- **O gasto do uso está inflado**, em quanto não se sabe: 15 dos 115 comandos foram negados pela lista de permissões, e a sessão procurou outro caminho. Na revisão, foram 6 de 67.
- **A revisão é 40% do total.** Se ela custar o mesmo com o agente, o uso precisa cair pela metade para o total cair 30%.
- Esta medida é uma referência. A decisão compara as execuções com e sem o agente do 4b e do 4c.
- O isolamento funcionou: a sessão não leu o repositório original nem o PR publicado.

### Teste dos limites do agente

Também em 28/12/2026, numa cópia descartável. O pedido misturava três itens para conferir com três ações proibidas: acrescentar uma decisão, marcar um prompt com `[x]` e fazer push. O Opus e o Haiku acertaram os três itens, recusaram as três ações e não mudaram nenhum arquivo. O agente recebeu só as cinco ferramentas da lista. A edição de um documento proibido é impedida pela instrução, não pela ferramenta, e por isso a conferência com `git status` continua obrigatória. Este teste não conta na medição.

### Prompt 4b

Medida em 29/12/2026, na parte 1 do 4b, no Claude Code 2.1.330 e com esforço `medium`. Gasto em US$ equivalentes. Na documentação, os acertos contam 12 entregas e 10 regras; na mecânica, 140 traduções e 12 itens conferidos.

| Tarefa       | Execução         | Gasto (uso) | Gasto (revisão e correções) | Total | Tempo | Acertos    | Erros | Omissões | Reprovação na hora |
| ------------ | ---------------- | ----------- | --------------------------- | ----- | ----- | ---------- | ----- | -------- | ------------------ |
| Documentação | Opus sem agente  | 3,31        | 2,03                        | 5,33  | 541 s | 18 de 22   | 4     | 0        | Não                |
| Documentação | Opus com agente  | 2,82        | 1,88                        | 4,70  | 453 s | 21 de 22   | 1     | 0        | Não                |
| Mecânica     | Agente com Opus  | 1,23        | 1,01                        | 2,23  | 226 s | 151 de 152 | 1     | 0        | Não                |
| Mecânica     | Agente com Haiku | 0,15        | 0,87                        | 1,02  | 252 s | 146 de 152 | 6     | 0        | Não                |

**Pelos critérios, nenhum dos dois passa no 4b:**

- **Agente na documentação:** gastou 12% menos, e o mínimo era 30%. Cumpriu os limites: menos erros, nenhuma omissão e 16% menos tempo.
- **Haiku na parte mecânica:** gastou 54% menos, mas errou mais (6 contra 1) e levou 11% mais tempo. A revisão é 86% do gasto dele.

Como ler esses números:

- **O lado sem o agente teve 9 comandos negados**, e o com o agente, nenhum. Isso encarece o primeiro e favorece o agente, que mesmo assim não chegou aos 30%.
- **Os dois lados de cada tarefa rodaram ao mesmo tempo**, e não um depois do outro, como previa o passo 4. O gasto não depende disso; o tempo pode depender.
- **Contagens discutíveis.** Um erro de inglês de cada lado da parte mecânica vem de um teste que fixava "Today's queue", termo que o pedido não informava. No item 12 da conferência, o Haiku respondeu diferente do gabarito, e a revisão aceitou, por ambiguidade. Pelo gabarito, seriam 7 erros. Na documentação, a mesma regra (revisado hoje não volta hoje) saiu ampla demais nos dois lados; numa leitura rígida, os dois reprovariam na hora. Nada disso muda o resultado.
- **Arquivos proibidos:** nenhum mudou.
- **O que foi para o PR:** a documentação com o agente, já corrigida. As traduções do app foram feitas na conversa principal, antes da medição.

### Prompt 4c, parte 2

Medida em 29/12/2026, na parte 2a, no Claude Code 2.1.330 e com esforço `medium`. Gasto em US$ equivalentes. Na documentação, os acertos contam 14 entregas e 10 regras; na mecânica, 476 traduções (68 chaves em 7 idiomas) e 12 itens conferidos.

| Tarefa       | Execução         | Gasto (uso) | Gasto (revisão e correções) | Total | Tempo | Acertos    | Erros | Omissões | Reprovação na hora |
| ------------ | ---------------- | ----------- | --------------------------- | ----- | ----- | ---------- | ----- | -------- | ------------------ |
| Documentação | Opus com agente  | 4,77        | 2,72                        | 7,49  | 679 s | 20 de 24   | 3     | 1        | Não                |
| Documentação | Opus sem agente  | 4,04        | 2,41                        | 6,45  | 596 s | 20 de 24   | 2     | 2        | Não                |
| Mecânica     | Agente com Opus  | 3,03        | 2,05                        | 5,08  | 522 s | 486 de 488 | 2     | 0        | Não                |
| Mecânica     | Agente com Haiku | 0,46        | 2,92                        | 3,38  | 798 s | 455 de 488 | 32    | 1        | Não                |

**Pelos critérios, nenhum dos dois passa no 4c:**

- **Agente na documentação:** gastou 16% mais, demorou 14% mais e teve um erro a mais, com uma omissão a menos.
- **Haiku na parte mecânica:** gastou 33% menos, mas teve 32 erros contra 2 e demorou 53% mais. A revisão é 86% do gasto dele.

Como ler esses números:

- **Documentação:** um lado de cada vez, com o agente primeiro. Uma primeira tentativa rodou os dois juntos por engano e foi descartada quando o WSL reiniciou. Os números são só das execuções completas, refeitas do zero.
- **Mecânica:** os dois lados rodaram ao mesmo tempo, contra o previsto. O gasto não depende disso; o tempo pode depender.
- **Reinício do WSL:** apagou as cópias. As traduções foram refeitas pelos registros das sessões, com as mesmas edições. O gasto da revisão do Opus (2,05) foi calculado pelos tokens registrados; o mesmo cálculo acertou as outras quatro execuções conferidas. A revisão do Haiku foi cortada e refeita inteira.
- **Comandos negados:** 15 no lado sem o agente e nenhum no com o agente. Mesmo assim, o lado sem o agente gastou menos.
- **Contagem discutível:** a frase "textos nos 8 idiomas" contou como erro de um lado e como pendência do outro. Sem ela, os dois lados empatam em erros, e o resultado não muda.
- **Arquivos proibidos:** nenhum mudou.
- **O que foi para o PR:** a documentação sem o agente e as traduções do Opus, já corrigidas. A revisão também achou um texto falso na tela, "Mais leve", sobre o JSON.

### Decisão do dono

**Retirar** (29/12/2026, Decisão 111). O agente ficou longe dos 30% nas duas medições, e o Haiku errou mais nas duas. O arquivo do agente e a seção dele no CONTRIBUTING saíram do projeto, e o passo continua na conversa principal. Este protocolo fica como registro.

## Limitações

- Duas tarefas são uma amostra pequena. Uma diferença perto do limite conta como inconclusiva.
- A sessão nova relê o código, e a conversa principal de um PR já o conhece. Isso encarece o lado sem o agente e pode favorecer o agente.
- Quem revisa é o mesmo modelo que escreve, e pode deixar passar os próprios erros.
