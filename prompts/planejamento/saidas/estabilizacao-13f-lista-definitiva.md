# Estabilização 13f — Lista definitiva e retirada aprovada

Parte 13f da [Estabilização 13](../../estabilizacao/feitos/13-consistencia.md), conforme o [plano da Decisão 96](../otimizacao-desenvolvimento-ia.md) ("13f"). Valida o [índice histórico da 12d](estabilizacao-12d-indice-historico.md) contra a `main` atual, apresenta a lista definitiva, item a item, e registra a aprovação do dono do projeto. Só saíram da pasta os arquivos aprovados. Cada original continua recuperável pelo link fixado por SHA.

## Referência

| Item            | Valor                                                                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Base            | `main` em `ceaccd6` (merge do PR #143, 13e)                                                                                                      |
| Data            | 21/12/2026                                                                                                                                       |
| Escolha do dono | D1: retirar os 29 candidatos da 12d, nos quatro grupos (0 a 13 do Notion; 14 a 18; 19 a 26; 87), todos aprovados                                 |
| Ferramentas     | `git log -1 --format=%H`, `git show <sha>:<caminho>` comparado byte a byte com `cmp`, `git grep` e `npm run docs:check`; scripts fora do projeto |

## 1. Validação do índice da 12d

| Conferência                        | Resultado                                                                                                                                                                                                                  |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Recontagem                         | `prompts/feitos/`: 43, como na 12d. `prompts/estabilizacao/feitos/`: 13 (a Estabilização 12 entrou depois da 12d). Abertos: 74 na fila principal e 3 na rodada                                                             |
| SHA                                | Os 43 de `prompts/feitos/` têm o mesmo último commit registrado na 12d                                                                                                                                                     |
| Recuperação antes da retirada      | Os 29 candidatos: `git show <sha>:<caminho>` igual ao arquivo da base                                                                                                                                                      |
| Referências das páginas de `docs/` | Todas as linhas "Origem" que citam os candidatos usam links fixados por SHA: não dependem da pasta                                                                                                                         |
| Links relativos que prendiam       | `prompts/README.md` (15: os 14 a 26 na lista "Ordem" e a nota do 87), `DECISOES.md` (2: as duas partes do 15, Decisão 49) e `saidas/04-etapas.md` (2: idem). Também os links entre as duas partes do 15, que saem com elas |
| Texto simples                      | `planejamento/04-primeiras-etapas.md` cita o 14 como exemplo de formato, sem link. É um prompt de planejamento feito: fica como está, e o original segue pelo SHA abaixo                                                   |
| Classificação dos que ficam        | Sem mudança: os 13 com referência ativa, a E20 até o fim do Prompt 3 e os concluídos da rodada até a 14                                                                                                                    |

## 2. Lista definitiva — retirados

| Fila · época                             | ID  | Original fixado por SHA                                                                                                                                                                                                                         | Recuperação | Aprovação     |
| ---------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------- |
| Principal · Notion, até a 3.24.4         | 00  | [`feitos/00-fechar-as-pendencias-de-limpeza.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/00-fechar-as-pendencias-de-limpeza.md) · `a4273fd`                                 | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 01  | [`feitos/01-exportacao-epub.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/01-exportacao-epub.md) · `a4273fd`                                                                 | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 02  | [`feitos/02-publicar-a-3-13-1-e-alinhar.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/02-publicar-a-3-13-1-e-alinhar.md) · `a4273fd`                                         | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 03  | [`feitos/03-progresso-da-sessao-em-json.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/03-progresso-da-sessao-em-json.md) · `a4273fd`                                         | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 04  | [`feitos/04-modelo-de-dados-do-caderno-e-revisao.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/04-modelo-de-dados-do-caderno-e-revisao.md) · `a4273fd`                       | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 05  | [`feitos/05-pdf-do-caderno-com-o-json-embutido.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/05-pdf-do-caderno-com-o-json-embutido.md) · `a4273fd`                           | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 06  | [`feitos/06-epub-do-caderno-com-o-json-embutido.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/06-epub-do-caderno-com-o-json-embutido.md) · `a4273fd`                         | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 07  | [`feitos/07-licao-no-lugar-de-sessao.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/07-licao-no-lugar-de-sessao.md) · `a4273fd`                                               | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 08  | [`feitos/08-painel-de-estudo-do-caderno-metadados-e.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/08-painel-de-estudo-do-caderno-metadados-e.md) · `a4273fd`                 | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 09  | [`feitos/09-sumario-com-datas-e-calendario-de-estudo.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/09-sumario-com-datas-e-calendario-de-estudo.md) · `a4273fd`               | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 10  | [`feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/10-arquivos-do-caderno-json-principal-caderno-leve.md) · `a4273fd` | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 11  | [`feitos/11-copia-quebrada-e-recuperacao-do-json-a.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/11-copia-quebrada-e-recuperacao-do-json-a.md) · `a4273fd`                   | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 12  | [`feitos/12-criar-converter-e-incrementar-o-caderno.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/12-criar-converter-e-incrementar-o-caderno.md) · `a4273fd`                 | igual       | Aprovada (D1) |
| Principal · Notion, até a 3.24.4         | 13  | [`feitos/13-editar-licoes-do-caderno.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/a4273fd7dd9365d27b18dcd9704fa3c2c8f0f3e0/prompts/feitos/13-editar-licoes-do-caderno.md) · `a4273fd`                                               | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 14  | [`feitos/14-palavras-repetidas-entre-licoes-do-caderno.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/14-palavras-repetidas-entre-licoes-do-caderno.md) · `36e3049`           | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 15  | [`feitos/15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md) · `36e3049`         | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 15  | [`feitos/15-base-de-qualidade-2-2-logica-cobertura-e-husky.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-2-2-logica-cobertura-e-husky.md) · `36e3049`   | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 16  | [`feitos/16-identificadores-do-codigo-em-ingles.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/16-identificadores-do-codigo-em-ingles.md) · `36e3049`                         | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 17  | [`feitos/17-ci-seguranca-e-cobertura-de-cada-pr.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/17-ci-seguranca-e-cobertura-de-cada-pr.md) · `36e3049`                         | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 18  | [`feitos/18-ci-testes-em-navegador-real-e-validacao.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/18-ci-testes-em-navegador-real-e-validacao.md) · `36e3049`                 | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 19  | [`feitos/19-verificar-se-ha-voz-instalada.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/55b0af5d63800777bc423db27a01a125bcddb268/prompts/feitos/19-verificar-se-ha-voz-instalada.md) · `55b0af5`                                     | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 20  | [`feitos/20-revisao-do-caderno-regras-e-funcoes-puras.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/beaea8119085baea3a10d38c75d22380c711a1c9/prompts/feitos/20-revisao-do-caderno-regras-e-funcoes-puras.md) · `beaea81`             | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 21  | [`feitos/21-salvar-meu-caderno-download-simplificado.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/228dbd383d81c3d8b78ec89a823c52bd27e61f43/prompts/feitos/21-salvar-meu-caderno-download-simplificado.md) · `228dbd3`               | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 22  | [`feitos/22-revisao-do-caderno-estudar-a-licao-e.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/da47e6cad1a267218562b6950c7ce6e7f50b282b/prompts/feitos/22-revisao-do-caderno-estudar-a-licao-e.md) · `da47e6c`                       | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 23  | [`feitos/23-bibliotecas-de-pdf-e-piso-de-navegadores.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/beb7c14178a89dee081ce4e34e8225db41fadb2e/prompts/feitos/23-bibliotecas-de-pdf-e-piso-de-navegadores.md) · `beb7c14`               | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 24  | [`feitos/24-operacoes-do-gerenciar-caderno-e-mapa-de.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/0cdc73635275b3c8018f78c0babb3be55c80a34b/prompts/feitos/24-operacoes-do-gerenciar-caderno-e-mapa-de.md) · `0cdc736`               | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 25  | [`feitos/25-gerenciar-caderno-em-pdf-e-menu-dividido.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/bd2ed3efe0d6cea944d91e12bbadbe10c5e5adb0/prompts/feitos/25-gerenciar-caderno-em-pdf-e-menu-dividido.md) · `bd2ed3e`               | igual       | Aprovada (D1) |
| Principal · numeração antiga             | 26  | [`feitos/26-gerenciar-caderno-em-epub.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/098f805f029acd2bcdb72223746df73d1d53f68a/prompts/feitos/26-gerenciar-caderno-em-epub.md) · `098f805`                                             | igual       | Aprovada (D1) |
| Principal · numeração antiga (encerrado) | 87  | [`feitos/87-ouvir-e-lembrar-revisao-por-audio-em.md`](https://github.com/Joshpcbrrj/projeto-palavras/blob/3986c54938c8a83207e5d5b7b7b0f56a4ecae5cd/prompts/feitos/87-ouvir-e-lembrar-revisao-por-audio-em.md) · `3986c54`                       | igual       | Aprovada (D1) |

Os links relativos da seção 1 foram trocados por estes mesmos links fixados por SHA antes da retirada. Os requisitos vigentes de cada um continuam no destino registrado na seção 3.2 da 12d.

## 3. Ficam

| Conjunto                            | Arquivos | Motivo                                                                                                                                            | Reavaliar                |
| ----------------------------------- | -------: | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ |
| `prompts/feitos/`, referência ativa |       13 | 1 e 2 da fila renumerada, 2a, 32, 33, E01, E02, E03 (duas partes), E10, E11, E12 e E13: um prompt aberto, um plano ou um documento cita o arquivo | Quando a referência sair |
| `prompts/feitos/`, etapa em curso   |        1 | E20, incorporada ao Prompt 3, ainda aberto                                                                                                        | Depois do Prompt 3       |
| `prompts/estabilizacao/feitos/`     |       14 | 00 a 13 (a 13 entra neste PR); a 05 e a 09 também por referência ativa                                                                            | Depois da 14             |

## 4. Links antes e depois

| Momento | `npm run docs:check`                                                                                                                         |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Antes   | 260 documentos conferidos, sem problemas                                                                                                     |
| Depois  | 231 documentos conferidos, sem problemas (29 a menos). Nenhum link relativo para os retirados; `git grep` só acha o texto simples da seção 1 |

## Pendências

| Pendência                                                  | Marco              |
| ---------------------------------------------------------- | ------------------ |
| Reavaliar a E20                                            | Depois do Prompt 3 |
| Reavaliar os concluídos da rodada e os de referência ativa | Estabilização 14   |
