# Decisão pendente 13 — Formato próprio `.shn` para salvar os Cadernos

- [x] Respondida (S1 e S7 em 18/12/2026; S2 a S6 em 20/12/2026, na Estabilização 13a; viraram a [Decisão 97](../../DECISOES.md). O destino do Marcador em `.json` foi decidido no ciclo 05 do Prompt 3: ele continua, [Decisão 102c](../../DECISOES.md). O prompt é o [4c](https://github.com/Joshpcbrrj/projeto-palavras/blob/c33aadd071f197334b0535967ac9492751bd6633/prompts/abertos/04c-formato-shn.md))

Origem: pedido do dono do projeto em 18/12/2026, durante o Prompt 3 (parte 2a). A parte 2a seguiu sem mudar nada dos formatos, e esta questão foi registrada para o ciclo 05.

## Contexto

Palavras do dono (resumo fiel): o JSON, e o PDF e o EPUB com a cópia do JSON, não guardam um Caderno com imagens (Documentação, Destaques, Receita, imagens arrastadas para o editor geral ou capturadas no modo de leitura, como a página de um mangá). O dono quer uma extensão própria, `.shn` ("Skill Hunter Notes", por exemplo `Caderno_de_destaques.shn`), como o arquivo padrão do programa para salvar, fiel aos dados e ao layout e com as imagens. O JSON continua como opção, com a tela dizendo que ele é mais leve e serve para Cadernos sem imagens. O PDF e o EPUB passam a ser só arquivos de estudo, sem as versões que levam o JSON. "Seria muito importante o programa ter uma extensão própria para salvar os cadernos e que ela fosse fiel no registro dos dados."

## Avaliação (18/12/2026)

A proposta resolve um problema real: hoje uma imagem só cabe no JSON como `data:` em base64 (cerca de 33% maior), e o teto do Caderno (20 MB) chega rápido. Um contêiner próprio guarda as imagens como arquivos e mantém o JSON legível.

Desenho recomendado:

- **Contêiner ZIP** (o app já usa o `fflate` no EPUB), com a extensão `.shn` e o tipo `application/vnd.skillhnotes+zip`:
  - `mimetype` (primeiro e sem compressão, como no EPUB), para reconhecer o arquivo sem abrir o resto;
  - `manifest.json`: formato, versão, id e `versaoConteudo` do Caderno, a lista dos arquivos com o tamanho e a soma SHA-256 de cada um;
  - `caderno.json`: o mesmo Caderno de hoje, com as imagens trocadas por referências (`imagens/<sha256>.webp`);
  - `imagens/`: cada imagem uma vez só (o nome é a soma), sem base64.
- **Abrir:** o app confere o `mimetype`, o manifesto e a soma de cada arquivo antes de abrir, como faz com a cópia do EPUB completo. Arquivo alterado ou incompleto é recusado com o motivo.
- **O JSON sem imagens** continua: ao salvar em JSON um Caderno com imagens, o app avisa que elas ficam de fora (ou recusa) e sugere o `.shn`.
- **Conteúdo avulso com imagens** também em `.shn` (o mesmo contêiner, com o pacote no lugar do Caderno). Na avaliação, o **Marcador** continuava `.json`, por não ter imagens; o dono corrigiu esse ponto (S7): o progresso também vai no `.shn`.
- **PDF e EPUB:** viram só arquivos de estudo, sem a cópia do JSON, a partir da versão que o dono escolher. Os completos já baixados continuam abrindo até a 4.0.0 (Prompt 33), como os outros formatos antigos.
- **Recuperação pelas páginas:** sem a cópia, o PDF e o EPUB só voltam pela leitura das páginas, que perde as imagens. A questão é se ela continua depois do `.shn`.

Riscos:

- O seletor de arquivos do iPhone e do iPad não filtra por uma extensão desconhecida: o `accept` precisa levar também o tipo genérico, e o app confere o conteúdo.
- Abrir o `.shn` com dois cliques no computador depende do `file_handlers` do app instalado (Prompt 40).
- Tamanho: as imagens precisam de um limite por imagem e no total, e de uma compressão ao entrar (por exemplo, WebP com lado máximo), para o arquivo não crescer sem controle.

## Resposta do dono (em parte, 18/12/2026)

Palavras do dono: "Eu quero que o .shn seja o arquivo chave do programa. Ele deve conter o progresso também e melhorar a precisão em relação ao JSON. Quero que registre isso também, pois vi que uma das suas análises foi deixar o progresso apenas no JSON."

- **S1 respondida:** o `.shn` é o arquivo principal do programa (alternativa A).
- **S7 respondida:** o progresso também vai no `.shn`, que fica mais preciso que o JSON: o Caderno, as imagens e o progresso de cada item (as marcações "Entendi" e "Revisar", as etapas e as datas) num arquivo só, conferido pela soma de cada parte. O Marcador em `.json` deixa de ser o único jeito de guardar o progresso; o que acontece com ele (continua como opção leve ou sai) fica para o ciclo 05.

## Resposta do dono (20/12/2026, Estabilização 13a)

Palavras do dono: "Eu não quero o suporte a livros antigos mais. O suporte vai ser do SkillHNotes lançado pra frente." Sobre o PDF e o EPUB: "Eu não quero mais que o EPUB e PDF tenham a opção de ter o Json dentro. Eles vão ter apenas o conteúdo, e quero que veja se dá pra recriar o .shn a partir deles. [...] Para cadernos comuns de apenas textos sem imagens, deixar salvar no json. Se tiver imagens, aí permitir apenas no .shn (ou epub ou pdf, que são os formatos para estudo offline)."

- **Suporte só do 1.0 em diante:** os Cadernos v1 não são convertidos (revê a Decisão 51); a leitura dos arquivos antigos sai na 4.0.0, no Prompt 33.
- **S2:** prompt próprio antes do Prompt 5, com o formato fechado no 31 (alternativa A). O prompt é escrito no ciclo 05 depois do Prompt 3.
- **S3:** o JSON é recusado quando o Caderno tem imagens (alternativa B); só de texto, continua.
- **S4:** outra solução: PDF e EPUB levam só o conteúdo, sem a opção da cópia do JSON; os completos já baixados abrem até a 4.0.0.
- **S5:** a recuperação dos arquivos da versão 3 sai no Prompt 33 (alternativa A); a dos arquivos do 1.0 em diante recria um `.shn` a partir do EPUB e do PDF, com a lista das perdas.
- **S6:** `.shn` (alternativa A). A extensão também é a do Shorten, um formato de áudio raro; o app confere o `mimetype` dentro do ZIP.

## Quadro

- **Estado:** respondida (Decisões 97 e 102c): o `.shn` e o JSON convivem, inclusive o Marcador em `.json`, e o app recomenda o `.shn` com imagens. Não bloqueia o Prompt 3 (a parte 2b, a Nota).
- **Evidência:** o Caderno v1 só guarda texto e a imagem de capa em `data:` (`docs/FORMATO-CADERNO.md`); o PDF e o EPUB completos levam a cópia do JSON com a soma SHA-256 (`study/notebook-copy.js`); o EPUB já é um ZIP gerado pelo `fflate`.

| #   | Questão                   | Alternativas                                                                                                                                                                                                                | Resposta do dono                            |
| --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| S1  | Adotar o `.shn`           | A. Sim, como o arquivo padrão de salvar, com o contêiner ZIP acima (recomendado). B. Sim, mas só para Cadernos com imagens; o padrão continua o JSON. C. Manter como está (imagens em base64 no JSON, com o teto de 20 MB). | A: o arquivo chave do programa (18/12/2026) |
| S2  | Quando entra              | A. Num prompt próprio antes do primeiro tipo com imagens (antes do Prompt 10), com o formato fechado no Prompt 31 (recomendado). B. Junto com o rebrand (Prompt 32). C. Depois da 4.0.0.                                    | A, prompt antes do 5 (20/12/2026)           |
| S3  | O JSON com imagens        | A. O app avisa e salva sem as imagens, sugerindo o `.shn` (recomendado). B. O app recusa o JSON quando há imagens. C. O JSON leva as imagens em base64, como hoje.                                                          | B, recusa o JSON com imagens (20/12/2026)   |
| S4  | PDF e EPUB com o JSON     | A. Saem só de estudo a partir do `.shn`; os completos antigos abrem até a 4.0.0 (recomendado). B. Continuam com a opção "completo" para quem quiser. C. Saem só de estudo já, antes do `.shn`.                              | Outra: só o conteúdo, sem a cópia do JSON   |
| S5  | Recuperação pelas páginas | A. Continua para os arquivos antigos até o Prompt 33 e depois sai (recomendado). B. Continua sempre, sem as imagens. C. Sai junto com o `.shn`.                                                                             | A; recria o `.shn` do 1.0+ (20/12/2026)     |
| S7  | O progresso no `.shn`     | A. O `.shn` guarda o progresso junto com o Caderno (pedido do dono). B. O progresso continua só no Marcador `.json`. Em aberto: o Marcador `.json` continua como opção leve ou sai.                                         | A (18/12/2026); o Marcador no ciclo 05      |
| S6  | O nome                    | A. `.shn` ("Skill Hunter Notes"), como pedido. B. Outro nome ligado ao SkillHNotes. Conferir antes se a extensão não está em uso por um programa conhecido.                                                                 | A, `.shn` (20/12/2026)                      |

- **Bloqueio:** não bloqueia o Prompt 3. Bloqueia os prompts que guardam imagens (5, 8, 9, 10, 13b e 13c) e entra no contrato dos formatos (31), no rebrand (32) e no app instalado (40).
- **Critério de aceite:** um Caderno com imagens e progresso é salvo e reaberto sem perda nenhuma (dados, layout, imagens e progresso de cada item, conferidos pela soma de cada arquivo); o JSON de um Caderno sem imagens continua igual ao de hoje; a tela de salvar diz quando usar cada formato.

## Prompts afetados

3 (o ciclo 05 depois dele), 5, 7, 8, 9, 10, 13b, 13c, 31, 32, 33 e 40 (o 7 pela revisão por conteúdo, que grava o progresso).
