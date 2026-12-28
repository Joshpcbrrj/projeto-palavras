# 04 — Primeiras etapas

Saída do planejamento 04 ([../04-primeiras-etapas.md](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/planejamento/04-primeiras-etapas.md)), em 10/12/2026, na versão 3.24.13. As etapas ficam em [PLANO-EVOLUCAO.md](../../../PLANO-EVOLUCAO.md) ("Próximas etapas"), e os prompts, em `prompts/E01-…` a `E03-…`.

**Como ler:** [F] é fato conferido no código ou nos arquivos, [I] é conclusão a partir dele e [R] é recomendação. As escolhas abaixo foram aprovadas pelo dono do projeto nesta sessão.

## 1. Etapas escolhidas

Critérios do prompt, nesta ordem: dependência, tamanho, aprendizado e valor para quem estuda.

| Etapa                                  | Por que                                                                                                                                                                                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E01 — Modo de revisão e "Estudar"      | [F] O validador monta o objeto campo a campo e descarta o que não conhece (`validarCaderno` e `validarSessao`, `js/study/caderno.js`). [I] Dois campos pequenos testam esse risco, o maior da arquitetura, com o menor esforço. A E03 depende dela (valor inicial de "Estudar") |
| E02 — Notas, Markdown e links internos | Organizar o que se aprende (Decisão 50). Independente dos tipos; mede o risco do Markdown no PDF                                                                                                                                                                                |
| E03 — Tipos de Caderno e de lição      | Abre o app para os outros tipos (Decisão 55). É a maior das três: usa o que a E01 e a E02 ensinaram                                                                                                                                                                             |

## 2. Posição na fila

- **E01 entre o 19 e o 20** (antes, a Decisão 49 a punha depois do 20). [I] O Prompt 20 tinha de "já prever" campos que só a E01 criaria, e as duas etapas mexeriam na mesma regra. Com a E01 antes, `registrarRevisaoLicao` já nasce usando o modo do Caderno. [F] A E01 não precisa de `novaVersaoCaderno`: não edita os campos nem gera download novo. Aprovado; nota de alteração na Decisão 49.
- **E02 e E03 depois do 26**, como na Decisão 49: o Gerenciar (24 a 26) passa a conhecer os campos novos, e o download simplificado (21) já existe.

## 3. Escopo aprovado

- **E01 sem controles para mudar os campos** (Decisão 53e): só mostra o modo e a marca "Fora do estudo" no app, no PDF e no EPUB (princípio 2). A escolha do modo ao criar fica na E03; trocar o modo e marcar a lição, no Gerenciar (24 a 26).
- **Cifra fora da E03**, para ela caber num PR: o tipo `cifra` com o bloco de largura fixa vai para o horizonte. A E03 também deixa fora o tipo Discografia, que só aparece quando a estrutura dele existir (Decisão 56).
- **E02 com links só a partir das notas**: as lições não têm texto em Markdown. Links a partir das lições e links externos clicáveis ficam como pergunta para um ciclo 05.
- **Prompt 15 dividido aqui** (Decisão 49): [15 (1/2)](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-1-2-i18n-dialogos-e-aviso.md) com i18n, diálogos e o aviso dos arquivos avulsos da versão 3 (Decisão 51); [15 (2/2)](https://github.com/Joshpcbrrj/projeto-palavras/blob/36e30490e9104bb2d85e89be4b17861d27c1ebff/prompts/feitos/15-base-de-qualidade-2-2-logica-cobertura-e-husky.md) com a lógica fora das telas, a cobertura e o Husky. O texto antigo foi distribuído entre as duas partes, sem conteúdo novo além do aviso ajustado à Decisão 51.

## 4. Mudanças na fila

| Prompt     | Ajuste                                                                                                                                                                |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 15         | Dividido em 1/2 e 2/2 (arquivos novos; o antigo foi renomeado para a 1/2)                                                                                             |
| 14         | Executa antes das etapas; a E03 ajusta as palavras repetidas (mesmo idioma, só lições de estudo)                                                                      |
| 20         | A E01 vem antes; `registrarRevisaoLicao` usa o modo, recusa lição fora da revisão; o resumo considera só as lições em revisão                                         |
| 22         | A revisão oferece só as lições em revisão; Caderno de recordação sem revisão                                                                                          |
| 24, 25, 26 | Trocar o modo e marcar "Estudar" no Gerenciar (operações no 24, telas no 25 e no 26)                                                                                  |
| 34, 35, 36 | A origem passa a ser `tipo` + `campos` da E03; revistos no ciclo 05 depois da E03                                                                                     |
| 43         | Direção visual do plano, tela inicial pelos Cadernos (decidir), largura no celular, ícones dos tipos, marcas da E01 e painel das notas                                |
| 46         | Campos das etapas com os nomes em inglês da v2 e os pontos do rebrand da saída 03 (slogan, CSP, ícones, `ap:`, ID3, nome dos arquivos, service worker antigo, rodapé) |
| 65         | Corrige a pré-condição ("o app lê só o formato final"), conversão dos pacotes dentro das lições, decisão sobre campos desconhecidos                                   |
| 82         | Regra do mesmo idioma só entre Cadernos de Idiomas (Decisão 64)                                                                                                       |

Os ajustes estão numa nota "Ajustes do planejamento 04" no topo de cada prompt, como as notas da auditoria geral; o texto de cada prompt é revisto no ciclo 05 que vem antes dele. O 70 (FSRS como modo) e o 84 (busca nas notas) já tinham a nota certa.

## 5. Decisões pendentes

- **Links externos nas notas e links a partir das lições** (E02): não decididos; a E02 mostra o link externo como texto.
- **Campos desconhecidos depois do 46** (Prompt 65): proposta no `PLANO-EVOLUCAO.md`, decisão do dono no 65.
- **Tela inicial pelos Cadernos** (Prompt 43).
- **Padrão do modo de revisão nos tipos fora de Idiomas** (E03): escada ou "nenhum"? A E03 propõe no plano.
- [I] **Decisão 52 e a série E:** ela diz que os prompts da série E seguem o versionamento 4.x, mas a E01 a E03 vêm antes do 46 e saem na 3.x. Vale corrigir o texto da decisão no próximo ciclo 05.
- **Prompt 39** (várias traduções por linha com `traducoesAdicionais` na v1): não é tocado pelas etapas; fica para o ciclo 05 antes do 39.

## 6. Validação

- [F] Os arquivos e as funções citados nos prompts E01 a E03 existem hoje (conferidos com busca), salvo os que outros prompts criam antes (`novaVersaoCaderno` e `registrarRevisaoLicao` no 20, `palavrasRepetidas` no 14, os módulos do 15) e os módulos novos de cada etapa, marcados como provisórios.
- [F] A lista do `prompts/README.md` não tem link quebrado; o 15 aparece duas vezes, como 1/2 e 2/2, no padrão da Decisão 16.
- `npm run check` no fim, antes do commit.

## Limitações

- O Notion não foi consultado nem alterado.
- Nenhum código foi executado além dos testes: as estimativas de tamanho das etapas são de leitura.
