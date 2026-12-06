# PROMPT 11 — Cópia Quebrada E Recuperação Do Json A Partir Das Lições

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fase P10 do PLANO-DE-MELHORIAS.md e Decisão 11 (parte da recuperação). Os Prompts 4 a 10 já estão concluídos: o Caderno tem modo leve e completo, soma de verificação e a identificação (id e versão) como texto visível na área de metadados.

Tarefa: Tratar o Caderno cuja cópia do JSON foi quebrada (convertido ou editado fora do app) e permitir refazer o JSON a partir do conteúdo visível das lições, numa recuperação parcial que mostra o que se perdeu. PDF e EPUB com a mesma funcionalidade e os mesmos avisos.

## 1. Levantamento antes de editar
- Ler a reabertura do Prompt 10 (soma, cópia ausente, identificação visível), js/pdf/importer.js (extrairTextoPdf, já com o pdf.js), js/epub/importer.js e o desenho das lições em js/pdf/caderno.js e js/epub/caderno.js.
- Formato: os campos novos (`copiaQuebradaEm`, `recuperadoEm`) entram na v1 (Decisão 13). Conferir antes que o Prompt 12 não foi mesclado; se foi, parar e perguntar.

## 2. Cópia quebrada
- Ao enviar um Caderno reconhecido pela identificação visível, mas com a cópia ausente ou com a soma diferente: avisar na hora que a cópia do JSON foi quebrada (provavelmente o arquivo foi convertido ou editado fora do app) e pedir o JSON separado ou outro Caderno íntegro do mesmo id.
- Com o JSON em mãos, a pessoa estuda e revisa normalmente. O app grava no JSON o registro da quebra (`copiaQuebradaEm` com a data).
- Antes do download seguinte, e dentro do novo Caderno (área de metadados), o app reforça: "Na última vez, a cópia do seu JSON de progresso foi quebrada. Evite abrir ou converter o arquivo fora do app para impedir o problema." O aviso continua até a pessoa reabrir um Caderno íntegro, ou some depois de um número definido de downloads (propor a regra).
- Sem o JSON e sem outro Caderno íntegro: oferecer "Refazer o JSON a partir das lições" (seção 3).
- Caderno leve aberto sozinho (Prompt 10, "Aguardando o JSON"): primeiro pedir o JSON do mesmo id; se a pessoa não o tiver mais, oferecer também "Refazer o JSON a partir das lições", com a mesma recuperação parcial, a lista do que se perde e a confirmação. Aqui não há cópia quebrada: não gravar `copiaQuebradaEm`.

## 3. Refazer o JSON a partir das lições (recuperação parcial)
- O JSON refaz o Caderno (geração normal). O Caderno refaz o JSON a partir do conteúdo visível das lições quando a cópia embutida quebrou.
- EPUB: ler o XHTML de cada capítulo (estrutura com classes estáveis, que o gerador já controla). PDF: ler o texto das páginas com o pdf.js, usando os rótulos de cada idioma da interface e o layout conhecidos do gerador. Medir a fidelidade nos dois formatos, inclusive depois de "imprimir como PDF" e de uma conversão no Calibre.
- Limite do PDF (Decisão 11): só se recupera o que foi escrito como texto; o que o gerador desenhou como imagem (texto fora do Latin-1) se perde. Com a interface em japonês, chinês ou russo, a recuperação pelo PDF não é oferecida (o Prompt 22 estende a regra às escritas em kana): o app explica o motivo e indica o EPUB ou o JSON. Com a interface em alfabeto latino, as lições de material em japonês, coreano, chinês ou russo perdem o conteúdo e entram na lista do que se perde; se nenhuma lição puder ser recuperada, recusar com a mesma explicação. O EPUB recupera em todos os idiomas. Sem OCR.
- Recuperável em princípio: título, idioma e metadados visíveis, cada lição (título, modo, itens ou texto, tradução, datas de criação e de revisão, etapa) e os dias de estudo visíveis no calendário (Prompt 9). Se o nível fácil/difícil de cada item não aparecer na página, passar a mostrá-lo (marca com texto) para ele também ser recuperável.
- Não recuperável: o que nunca aparece na página (por exemplo, configurações de áudio e dias de estudo anteriores ao período do calendário). Levantar a lista exata.
- O JSON refeito é uma nova versão do Caderno, marcado como recuperado (`recuperadoEm`), validado como qualquer JSON. Antes de aceitar, mostrar o que foi recuperado e a lista do que se perdeu; a pessoa confirma.
- PDF ou imagem sem texto (escaneado): recusar a recuperação com mensagem clara.
- O Prompt 16 atualiza o pdf.js depois deste prompt: deixar testes de recuperação do PDF que o Prompt 16 possa rodar para provar o mesmo resultado.

## 4. README e documentação
- README, na seção "Quais arquivos guardar" (Prompt 10): a recuperação. O JSON refaz o Caderno, e o Caderno refaz o JSON a partir das lições se a cópia quebrar, com perda do que não aparece na página.
- README, em destaque bem visível: "É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:" seguido da lista exata do que não é recuperável. Dizer também que o EPUB tende a recuperar melhor que o PDF, porque por dentro é HTML organizado, e que PDF escaneado ou só com imagem não é recuperável. Listar os idiomas em que o PDF não permite a recuperação ou perde o conteúdo das lições (Decisão 11). Usar os números de fidelidade medidos neste prompt.
- Atualizar docs/FORMATO-CADERNO.md (campos novos e recuperação), docs/ARQUITETURA.md e o CHANGELOG com a versão nova, e marcar no PLANO-DE-MELHORIAS.md os itens de P10 desta etapa.
- Textos nos 8 idiomas de IDIOMAS_INTERFACE.

## 5. Testes
Cópia ausente (simulando "imprimir como PDF") e soma diferente tratadas como cópia quebrada, identificação visível lida do PDF e do EPUB, registro `copiaQuebradaEm` no JSON e o aviso reforçado antes do download e dentro do novo Caderno, regra de quando o aviso some, JSON refeito a partir das lições no PDF e no EPUB (inclusive após "imprimir como PDF"), `recuperadoEm`, lista do que se perdeu, confirmação antes de aceitar, recuperação pelo PDF recusada com a interface em japonês, chinês e russo, lições de material em japonês, coreano, chinês ou russo listadas como perdidas no PDF e recuperadas pelo EPUB, PDF sem texto recusado, avisos ausentes no uso sem Caderno, textos nos 8 idiomas.

## Validação
`npm run check`. Testar um PDF passado por "imprimir como PDF" e um EPUB convertido no Calibre, no computador e no celular.

## Git
- Branch: `feat/caderno-recuperar-json`. Se o diff ficar grande, entregar em dois PRs na ordem das seções (cópia quebrada, depois recuperação), cada um com a versão nova.
- Commit: `feat: detect broken notebook copies and rebuild JSON from lessons`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Cópia quebrada, fidelidade medida da recuperação em cada formato e idioma, lista exata do que se perde, README, testes e limitações.
```
