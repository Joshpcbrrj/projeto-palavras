# Plano de implementação: melhorias de aprendizagem

> **Plano para o futuro.** O núcleo (Prompts 50 a 55, 66 e 70) começa depois dos Prompts 40a e 41 e vem antes das extensões; o resto (56 a 65, 67 a 69 e 71 a 73), depois do 13d (Decisões 100c e 102f). Exceções: o 31, no Bloco D, e o 54, que pode ser adiantado na segunda trilha com dados sintéticos (102h). Escrito em 05/12/2026, na versão 3.24.3, a partir de uma avaliação externa do projeto feita por outra IA e conferida contra o código, as Decisões 1 a 32, o `PLANO-DE-MELHORIAS.md` e o `PLANO-EXTENSOES.md`. Esta rodada vai do **Prompt 50** (abertura) ao **Prompt 73** (fechamento), na subpágina "Prompts para melhorias de aprendizagem (análise externa)" do Notion.

Quando esta rodada começar, o app já terá o nome SkillHNotes, os identificadores em inglês, o formato final (4.0.0), a documentação técnica em `docs/en/`, `docs/pt-BR/` e `docs/es/`, o guia de uso e a instalação pelo navegador; as extensões para Chrome, Edge e Firefox vêm entre o núcleo e o resto. Por isso, os nomes novos deste plano já estão em inglês (por exemplo, `js/study/glossary.js`). Versões de bibliotecas e de navegadores citadas aqui **precisam ser conferidas de novo no Prompt 50**.

## 1. Objetivo

Aprofundar o estudo sem mudar a natureza do app: mais prática de escuta e de fala, uma visão do vocabulário do Caderno, estatísticas que ajudam a pessoa a decidir o que revisar, e um contrato dos formatos forte o bastante para o site e as extensões trocarem arquivos por anos. O app continua gratuito, sem conta, sem backend e com os arquivos da pessoa como fonte dos dados.

## 2. Avaliação da análise externa

A análise avaliou o site publicado e a documentação, sem auditoria do código. Deu nota 8/10 e recomendou não reescrever o app. Várias sugestões já existiam, e as duas prioridades principais contrariam decisões do projeto.

| Proposta da análise                                | Avaliação                                                                                                                                                                                      | O que este plano faz                                                                                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Não reescrever; manter HTML, CSS e módulos nativos | **Fica.** É a direção do projeto.                                                                                                                                                              | Nenhuma troca de framework.                                                                                                                                  |
| Persistência local com IndexedDB                   | **Sai.** Quebra o princípio 1 e a seção 2 do `PLANO-DE-MELHORIAS.md`. O app já apaga o que versões antigas gravavam no navegador (`limparPersistenciaLegada`). Criaria duas fontes de verdade. | Os arquivos continuam sendo a fonte (A2). A extensão já guarda só a agenda, sem conteúdo (D1).                                                               |
| Migração automática de versões do JSON             | **Muda.** Até o formato final (4.0.0), vale não migrar (Decisões 5, 13 e 24). Depois dele, o Caderno é uma jornada de meses, e recusar a versão anterior perderia o estudo da pessoa.          | Arquivos de referência congelados e leitura da versão imediatamente anterior do Caderno e do progresso (A3, Prompt 31).                                      |
| FSRS no lugar da escada 1, 3, 7, 14, 30, 60        | **Muda.** Precisa de histórico de revisões, que o Caderno não guarda por lição. Quatro notas contrariam os termos da revisão (Decisão 23).                                                     | Histórico opcional (Prompt 52), prova de conceito (Prompt 54) e, se aprovado, opção por Caderno (Prompt 55) (A5).                                            |
| TypeScript gradual                                 | **Muda.** Arquivos `.ts` exigem etapa de build.                                                                                                                                                | Tipos em JSDoc conferidos pelo TypeScript na CI (A4, Prompt 51).                                                                                             |
| Capacitor para Android                             | **Sai.** Não há app para celular neste projeto (Decisão 32).                                                                                                                                   | Nada.                                                                                                                                                        |
| WXT para extensões                                 | **Sai.** É um build sobre o Vite; o `PLANO-EXTENSOES.md` empacota os mesmos arquivos do site sem build.                                                                                        | Nada.                                                                                                                                                        |
| Playwright                                         | **Já planejado.**                                                                                                                                                                              | Prompt 18 (feito).                                                                                                                                           |
| Zod para validar JSON                              | **Muda.** Dependência em tempo de execução para o que os validadores já fazem.                                                                                                                 | JSON Schema na documentação, conferido com o Ajv só nos testes (Prompt 31).                                                                                  |
| Dicionário pessoal                                 | **Muda.** Um banco ou arquivo novo seria um segundo modelo de dados.                                                                                                                           | Glossário calculado do Caderno (A6, Prompts 56 e 57).                                                                                                        |
| Ditado e completar frases                          | **Já existem** (H3, H5 e D2).                                                                                                                                                                  | Nada.                                                                                                                                                        |
| Gravar a própria voz                               | **Fica.** Opcional, sem reconhecimento de fala e sem nada guardado. Não vira requisito do shadowing (seção 5 do `PLANO-DE-MELHORIAS.md`).                                                      | Prompt 71 (A7).                                                                                                                                              |
| Estatísticas                                       | **Em parte já existe** (painel P9b e calendário P9c).                                                                                                                                          | Estatísticas calculadas do Caderno (Prompt 53).                                                                                                              |
| Leitor com vocabulário contextualizado             | **Em parte já existe** (captura com a frase, D5, e links de dicionário, D3).                                                                                                                   | Capturar expressões de várias palavras (Prompt 72).                                                                                                          |
| Revisão por áudio                                  | **A conferir** contra a escuta ativa.                                                                                                                                                          | Prompt 87, número antigo, encerrado ([tabela da renumeração](prompts/README.md#número-antigo--número-novo-decisão-81m-17122026)), com saída de encerramento. |
| Corrigir a promessa de offline                     | **Feito.** README na 3.13.1; descrição do repositório no GitHub em 05/12/2026.                                                                                                                 | Nada.                                                                                                                                                        |
| Testes reais de acessibilidade e celular           | **Já planejado.**                                                                                                                                                                              | Prompts 18 (feito) e 30.                                                                                                                                     |

## 3. Princípios desta rodada

Valem todos os princípios do `PLANO-DE-MELHORIAS.md`, do `PLANO-EXTENSOES.md` e do `CLAUDE.md`. Esta rodada acrescenta:

1. **Nada guardado no navegador.** Glossário, estatísticas e gravações são calculados ou ficam só na memória da página.
2. **Sem modelo de dados novo.** Tudo sai do Caderno e do pacote dos materiais. Campo novo só se for opcional e justificado.
3. **Prova antes de trocar.** Algoritmo de revisão e dependências novas passam por prova de conceito com critérios escritos antes, como o TTS (Prompts 26 e 27).
4. **Sem etapa de build.** TypeScript e Ajv ficam só no desenvolvimento e na CI.
5. **Site e extensão juntos.** Campo novo nos formatos é testado também na extensão publicada uma versão atrás; o do núcleo, no Prompt 49, porque a extensão ainda não existe.
6. **Termos da revisão:** "Entendi" e "Revisar" nos itens, "Lembrei" e "Preciso rever" na lição, sem "fácil" e "difícil".

## 4. Decisões

### 4.1 Tomadas pelo dono do projeto (05/12/2026, Decisão 33)

| #   | Decisão                                                                                                                                                                                                                                                                                                         |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1  | **Posição:** esta rodada vem depois das extensões, do Prompt 50 ao 73. Revista pela Decisão 100(c): o núcleo vem antes.                                                                                                                                                                                         |
| A2  | **Sem persistência no navegador** (IndexedDB, biblioteca local). Os arquivos continuam sendo a fonte. Android e Capacitor também ficam fora (Decisão 32).                                                                                                                                                       |
| A3  | **Formatos depois do formato final:** a partir da 4.0.0, o Caderno e o progresso abrem também a versão imediatamente anterior, por função pura de migração com arquivos de referência. O pacote dos materiais avulsos continua sem migração. A regra do `CLAUDE.md` muda no Prompt 50; até lá, vale não migrar. |
| A4  | **Tipos em JSDoc** conferidos pelo TypeScript (`checkJs`, `noEmit`) na CI e no `npm run check`, sem build.                                                                                                                                                                                                      |
| A5  | **FSRS só com prova de conceito** e, se aprovado, como opção por Caderno, com duas notas ("Lembrei" e "Preciso rever"). A escada continua padrão.                                                                                                                                                               |
| A6  | **Glossário calculado do Caderno**, sem campo novo, no lugar de um dicionário pessoal.                                                                                                                                                                                                                          |
| A7  | **Gravar e comparar a própria voz**, só na memória, com download opcional em MP3 pelo encoder que já existe.                                                                                                                                                                                                    |
| A8  | **Dependências:** TypeScript e Ajv só como dependências de desenvolvimento; a biblioteca do FSRS é decidida no Prompt 55.                                                                                                                                                                                       |

### 4.2 Para conferir no Prompt 50

- Se as decisões A1 a A8 continuam valendo depois das rodadas anteriores.
- Se os validadores aceitam campos opcionais desconhecidos (importa para a extensão publicada uma versão atrás).
- O que a escuta ativa revela (só o texto ou também o significado) e como a captura de vocabulário escolhe a palavra.

## 5. Prompts desta rodada

A ordem de execução é a da [fila](prompts/README.md#ordem), com o núcleo primeiro (Decisão 100c). A tabela abaixo usa os números e as dependências de 05/12/2026 ([tabela da renumeração](prompts/README.md#número-antigo--número-novo-decisão-81m-17122026)); as dependências em vigor estão em cada prompt. Cada prompt é um arquivo em `prompts/`, com a caixa "Feito" e o bloco `txt` (Decisão 34).

| Prompt | Entrega                                                                                                    | Depende de           |
| ------ | ---------------------------------------------------------------------------------------------------------- | -------------------- |
| 64     | Abertura: conferir o plano e as decisões e atualizar o `CLAUDE.md` (só documentação)                       | 63                   |
| 65     | Contrato dos formatos: JSON Schema, arquivos de referência congelados e leitura da versão anterior         | 64                   |
| 66     | Tipos em JSDoc conferidos pelo TypeScript na CI, sem build                                                 | 65                   |
| 67     | Histórico de revisões por lição: campo opcional e funções puras                                            | 65 e 66              |
| 68     | Estatísticas de estudo no app, no PDF e no EPUB                                                            | 67                   |
| 69     | Prova de conceito do FSRS (isolada)                                                                        | 67                   |
| 70     | Revisão adaptativa: integrar o FSRS como opção ou encerrar                                                 | 69 e decisão do dono |
| 71     | Glossário do Caderno (1/2): função pura e tela                                                             | 66                   |
| 72     | Glossário do Caderno (2/2): PDF, EPUB e TSV                                                                | 71                   |
| 73     | Materiais com origem: coleções, índice na ordem e por tema, referência e palavras do material (Decisão 38) | 72                   |
| 74     | Jardim de lições no painel do Caderno (Decisão 39)                                                         | 68                   |
| 75     | Estilo do Caderno e "Por que estou estudando" (Decisão 39)                                                 | 65                   |
| 76     | Lição para mandar a alguém, sem o progresso de quem mandou (Decisão 39)                                    | 73                   |
| 77     | Escrever com as palavras novas (Decisão 39)                                                                | 72                   |
| 78     | Karaokê com letras sincronizadas e diálogo com duas vozes (Decisão 43)                                     | 77                   |
| 79     | Memorizar pela primeira letra (Decisão 43)                                                                 | 78                   |
| 80     | Cartões para imprimir e frase do dia do Caderno (Decisão 43)                                               | 75                   |
| 81     | Fila do dia nos Cadernos abertos e meta escolhida pela pessoa (Decisão 45)                                 | 68                   |
| 82     | Mover e copiar lições entre Cadernos (Decisão 45)                                                          | 73                   |
| 83     | Adiar lições e modo férias (Decisão 45)                                                                    | 81                   |
| 84     | Busca nos Cadernos abertos (Decisão 45)                                                                    | 71                   |
| 85     | Estudo rápido de 5 minutos e continuar de onde parei (Decisão 45)                                          | 81                   |
| 86     | Gravar a própria voz e comparar no shadowing                                                               | 64                   |
| 87     | "Ouvir e lembrar": revisão por áudio em Palavras e Frases (ou encerramento)                                | 64                   |
| 88     | Capturar expressões no leitor sem interromper a leitura                                                    | 71                   |
| 89     | Validação em aparelhos reais e fechamento da rodada                                                        | 65 a 88              |

Os Prompts 58 a 70 não vêm da análise externa: foram aprovados depois, com a filosofia do projeto (Decisão 37). O Prompt 58 organiza os materiais com origem (Decisão 38), e os Prompts 59 a 62 trazem o jardim de lições, o estilo do Caderno com "Por que estou estudando", a lição para mandar a alguém e a escrita com as palavras novas (Decisão 39). Os Prompts 63 a 65 trazem o karaokê, o diálogo com duas vozes, a memorização pela primeira letra, os cartões para imprimir e a frase do dia (Decisão 43). Os Prompts 66 a 70 dão à pessoa o controle do estudo no dia a dia: fila do dia e meta, mover lições entre Cadernos, adiar e modo férias, busca e estudo rápido (Decisão 45).

## 6. Riscos

| Risco                                                 | Efeito                          | Mitigação                                                                           |
| ----------------------------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------- |
| Campo opcional novo recusado por extensão antiga      | Arquivo não abre                | Conferir no Prompt 31 se os validadores aceitam campos desconhecidos; lançar juntos |
| FSRS sem dados reais suficientes                      | Conclusão fraca na prova        | Perfis simulados e critérios de aprovação escritos antes (Prompt 54)                |
| Microfone indisponível no painel lateral ou no Safari | Gravação ausente em algum lugar | Detectar o recurso, esconder o botão e registrar onde funciona (Prompt 71)          |
| Glossário lento em Caderno grande (500 lições)        | Tela travando                   | Teste de desempenho no Prompt 56                                                    |
| Cobertura de ramificações perto do limite             | CI recusando PRs                | Testes dos dois lados de cada condição                                              |

## 7. Fora de escopo

- Guardar conteúdo, progresso, glossário ou gravações no navegador (A2).
- App para celular, Capacitor ou TWA (Decisão 32).
- Reconhecimento de fala, nota de pronúncia ou IA remota.
- Novo formato de arquivo ao lado do Caderno (A6).
- Trocar a escada de revisão sem prova de conceito (A5).
- Etapa de build, framework de interface ou WXT.
