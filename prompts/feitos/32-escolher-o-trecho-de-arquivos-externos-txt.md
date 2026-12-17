# PROMPT 32 — Escolher o trecho de arquivos externos: TXT, MD, SRT e VTT

- [x] Feito (encerrado)

> **Encerrado sem execução própria (Decisão 81 (l), 17/12/2026):** substituído pela [E15](../abertos/05-visualizador-de-arquivos.md) (visualizador de arquivos, Decisão 74f), que cobre o que este prompt pedia. O texto abaixo é o registro do pedido.

> **Ajuste da Decisão 74 (f) (12/12/2026):** Substituído pela [E15](../abertos/05-visualizador-de-arquivos.md) (visualizador de arquivos), que cobre a escolha do trecho de todos os formatos e leva o trecho também para lições de qualquer tipo. Não executar como está: o PR da E15 marca "Feito" com a nota "coberto pela E15" e move este arquivo para `prompts/feitos/`.

```txt
Escopo: escolher o trecho de TXT, MD, SRT e VTT. Fica para depois: EPUB e PDF (33).

Contexto: Projeto "Aprendendo Palavras". Fase P12 do PLANO-DE-MELHORIAS.md e Decisão 14, aprovada em 04/12/2026. Decisão 6: o app continua abrindo arquivos externos como texto. Os Prompts 4 a 31 já estão concluídos. A escolha do trecho foi dividida em dois prompts (Decisão 16): este cria a tela de escolha e cobre os formatos de texto e legendas, sem visualizador de páginas; o Prompt 33 acrescenta EPUB e PDF, com os visualizadores dos Prompts 25 e 26.

Tarefa: Ao abrir um TXT, MD, SRT ou VTT externo, deixar a pessoa escolher o que entra para estudar, em vez de usar o arquivo inteiro. O trecho escolhido segue para os modos Texto, Frases ou Palavras como hoje.

## 1. Levantamento antes de editar
- Ler js/text/subtitles.js, js/text/extract.js e as telas que abrem arquivos (ReviewScreen, StudyScreen, TextScreen).
- Separar a leitura do arquivo (lista de partes) da criação do material (texto das partes escolhidas), num módulo puro que o Prompt 33 reutiliza para EPUB e PDF. Os arquivos gerados pelo app (pacote, Caderno, progresso) continuam abrindo direto.

## 2. Partes por formato
- MD: seções pelos títulos (#, ##). TXT: parágrafos, com seleção de um intervalo.
- SRT e VTT: falas com o tempo de cada uma; intervalo de falas ou de tempo.
- Arquivo pequeno (por exemplo, uma parte só ou poucas centenas de palavras): pular a escolha e abrir direto. Definir o limite no levantamento; ele vale também para o Prompt 33.

## 3. Ver o arquivo na tela e selecionar
- TXT e MD: o texto na tela (MD com formatação simples, sem executar HTML do arquivo). SRT e VTT: a lista de falas com o tempo de cada uma.
- Seleção de dois jeitos: por partes (seção, parágrafo ou fala, com toque ou clique) e por trecho livre (selecionar o texto com o mouse ou o dedo e "Usar a seleção"). No celular, a seleção por partes é o caminho principal, porque selecionar texto com o dedo é impreciso.

## 4. Tela de escolha
- Lista das partes com caixas de seleção, "Selecionar tudo", intervalo e contagem de palavras do que está marcado.
- Prévia do começo de cada parte. Botão "Estudar o trecho escolhido" e escolha do modo (Texto, Frases ou Palavras), como hoje.
- O título do material indica o trecho (por exemplo, "Legenda — falas 10 a 40").
- A tela recebe a lista de partes de qualquer formato, para o Prompt 33 só acrescentar EPUB, PDF e os visualizadores.
- Acessível por teclado e no celular. Usar os tokens de css/base.css (tema escuro). Textos nos 8 idiomas de IDIOMAS_INTERFACE.

## 5. Desempenho e privacidade
- Ler o arquivo uma vez, guardar as partes em memória e montar só o texto escolhido. Nada sai do navegador.

## 6. Documentação e testes
- Atualizar o README, docs/ARQUITETURA.md e o CHANGELOG com a versão nova; marcar no PLANO-DE-MELHORIAS.md a parte de P12 desta etapa.
- Testes: seções do MD, intervalo do TXT, falas do SRT e do VTT (por fala e por tempo), arquivo pequeno abrindo direto, MD sem executar HTML do arquivo, seleção por partes e por trecho livre, texto montado só com as partes marcadas, título do trecho, arquivos do app abrindo direto sem a tela de escolha, textos nos 8 idiomas.

## Validação
`npm run check`. Conferir no navegador (computador e celular) com um TXT longo, um MD com seções e uma legenda.

## Git
- Branch: `feat/escolher-trecho-texto`.
- Commit: `feat: let users choose which part of a text or subtitle file to study`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Formatos cobertos, tela, limite para abrir direto, módulo de partes, arquivos, testes e limitações.
```
