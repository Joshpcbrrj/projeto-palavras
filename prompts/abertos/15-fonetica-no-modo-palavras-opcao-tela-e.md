# PROMPT 15 — Fonética no modo Palavras: opção, tela e formato

**Critério da revisão de qualidade (Decisão 94)** — Diferenciar IPA indisponível, opção desativada e ausência no dicionário. Conferir teclado e leitor de tela.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** A imagem da palavra entra logo depois do 16, no [Prompt 16a](16a-imagem-da-palavra.md) (Decisões 100a e 102k): o cartão desenhado aqui reserva o lugar dela. Os campos por item passam também pelo `.shn` (4c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajuste da Decisão 81 (17/12/2026):** A Fonética passa a ser uma etiqueta de funcionalidade dos conteúdos de Palavras (Decisão 81g), já reservada pela [Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md), com o padrão do tipo marcado ao criar e o valor em cada conteúdo. Este prompt liga a etiqueta à opção de fonética do modo Palavras, em vez de criar uma opção à parte. Na interface, "lição" se lê "conteúdo" (Decisão 81c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: opção, tela e campos no formato. Fica para depois: PDF, EPUB e Caderno (Prompt 16) e a escrita da interface (Prompt 17).

Contexto: Projeto "Aprendendo Palavras". Fase P11 do docs/plans/PLANO-DE-MELHORIAS.md e Decisões 12, 18, 20, 22 e 35. Os prompts anteriores a este na fila já estão concluídos: os dicionários e a consulta no navegador existem desde o Prompt 14. A fonética foi dividida em dois prompts (Decisão 16): este cuida da opção, da tela e dos dados; o PDF, o EPUB e o Caderno em arquivo são o Prompt 16.

Tarefa: Mostrar a fonética (IPA) das palavras no modo Palavras, na tela, com uma opção para o app todo que liga e desliga, e guardar a fonética no material, no progresso e no Caderno. Textos e Frases ficam de fora.

## 1. Levantamento antes de editar
- Ler js/contracts/package.js (criarPacote, validarPacote e a lista de campos por item do Prompt 24 (feito)), o modo Palavras (tela e TTS), js/study/progresso.js, js/services/settings.js, js/study/caderno-itens.js (Prompt 24, feito) e o diálogo "Editar" (js/ui/cadernoEditar.js).
- Formato do material: validarPacote aceita só os campos que conhece e descarta os outros sem recusar o arquivo. O campo novo `fonetica` (lista na ordem dos itens, como `significados` e `notas`) é opcional e compatível: não precisa subir o marcador do material. Confirmar com teste.
- Caderno: as lições usam o mesmo pacote, então `fonetica` entra como campo opcional (Decisão 13: depois do Prompt 12 (feito), só campos opcionais). Confirmar que um Caderno sem o campo abre igual.
- Onde a opção fica guardada (Decisão 20): na memória do app (js/services/settings.js, como o tema e o idioma) e nas preferências de estudo do arquivo gerado (`preferenciasEstudo`). Nada é gravado no navegador. O app começa com a fonética desligada; abrir um arquivo aplica a escolha guardada nele; a pessoa muda a qualquer momento.

## 2. Dados
- `fonetica` e `leituraKana` (japonês, Decisão 18: `leitura` já é um modo de estudo em js/contracts/package.js) entram na lista única de campos por item do Prompt 24 (feito). Assim editar, remover, mover e combinar itens mantêm as duas listas alinhadas sem código novo em cada operação. Testar o alinhamento em cada operação.
- Consulta com a função do Prompt 14, gravando o resultado no material. No Caderno, a fonética e a voz seguem a variante de cada lição (Decisão 22).
- Progresso em JSON: o material vai no mesmo pacote; confirmar que a fonética viaja junto.

## 3. App
- Opção geral no menu, para o app todo: "Mostrar fonética". Ligada, aparece na tela; desligada, não aparece. (Nos arquivos, a partir do Prompt 16.)
- Na tela: a fonética aparece junto da palavra quando ela é falada, inclusive na revisão de uma lição do Caderno (Prompt 22, feito), que usa a mesma tela.
- Material em japonês (Decisões 18 e 35): com a fonética ligada, a pessoa escolhe a escrita da leitura: IPA, hiragana, katakana ou rōmaji. A palavra continua como está e a leitura aparece ao lado (食べる ・ たべる ou 食べる ・ taberu). O katakana e o rōmaji são calculados na hora a partir de `leituraKana`, sem campo novo.
- Rōmaji (Decisão 35): só o sistema Hepburn modificado, o mais usado nos materiais de estudo, numa função pura (por exemplo, `kanaToRomaji` em js/text/), com a tabela completa: vogais longas com mácron (おう e おお → ō, うう → ū, ああ → ā, ええ → ē; いい → ii e えい → ei ficam como estão; ー do katakana alonga a vogal anterior), っ dobrando a consoante seguinte (っち → tchi), ん antes de vogal ou y com apóstrofo (n'a), sons combinados (きゃ → kya, しゃ → sha, ちゃ → cha, じゃ → ja) e し, ち, つ, ふ, じ e ぢ como shi, chi, tsu, fu e ji. A leitura vem de palavras soltas, então は, を e へ dentro da palavra ficam ha, wo e he só se o JMdict trouxer a partícula isolada (registrar o caso). Sem Kunrei-shiki, Nihon-shiki ou wāpuro. A escolha fica no mesmo lugar aprovado para a opção de fonética.
- Palavra fora do dicionário: fica sem fonética. A pessoa pode digitar a fonética à mão; a edição fica salva no material e no progresso.
- "Editar" do Caderno (Prompt 13, feito): permitir corrigir a fonética de um item.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/FORMATO-CADERNO.md e docs/FORMATO-PROGRESSO.md (campos novos, ainda sem aparecer no arquivo), docs/ARQUITETURA.md e o CHANGELOG com a versão nova.
- Testes: campo `fonetica` aceito e material sem o campo abrindo normalmente, `leituraKana` aceito e material sem ele abrindo normalmente, japonês nas quatro escritas na tela, tabela do Hepburn (vogais longas, っ, ん antes de vogal, sons combinados, ー do katakana, palavras só em katakana), material em outro idioma sem a escolha de escrita, Caderno com e sem os campos, listas alinhadas depois de editar, remover, mover e combinar, progresso levando a fonética, edição à mão no material e no "Editar", opção ligada e desligada, opção na memória e no arquivo (desligada ao começar, aplicada ao abrir um arquivo, nada gravado no navegador), Textos e Frases sem fonética.

## Validação
`npm run check`. Conferir na tela, em alemão e japonês (nas quatro escritas), no estudo avulso e na revisão de uma lição do Caderno.

## Git
- Branch: `feat/fonetica-tela`.
- Commit: `feat: show IPA phonetics in word study`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Onde a opção fica, campos novos, arquivos, testes e limitações.
```
