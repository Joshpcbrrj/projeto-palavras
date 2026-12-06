# PROMPT 12 — Criar, Converter E Incrementar O Caderno

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fases P5a, P5b, P5c, P5g e P7 do PLANO-DE-MELHORIAS.md. Os Prompts 4 a 11 já estão concluídos (inclui a troca para "Lição", o painel de estudo, o calendário, os arquivos do Caderno e a recuperação do JSON). Depois deste prompt, qualquer pessoa consegue criar um Caderno no site: a partir daí, o JSON do Caderno só ganha campos opcionais (Decisão 13).

Tarefa: Criar a interface para criar um Caderno, converter um material em Caderno e incrementar um Caderno com uma lição nova.

## 1. Ações
- "Criar Caderno": usa o material atual (o que está aberto para estudo, com o progresso) como primeira lição (P5a).
- "Converter em Caderno": um PDF ou EPUB de material avulso no formato atual vira a primeira lição de um Caderno novo, com o progresso preservado (P5b).
- "Incrementar ao Caderno": a pessoa envia o JSON, o PDF ou o EPUB do Caderno e acrescenta o material atual como lição nova (P5c).
- Validar o arquivo enviado antes de qualquer alteração. Arquivo de outra versão: recusado com mensagem.
- Caderno leve enviado sozinho: pedir o JSON correspondente e oferecer também "Refazer o JSON a partir das lições" (Prompt 11), como a tela Revisar já faz. Caderno completo enviado sem o JSON: o aviso da Decisão 11, com a oferta de passar para o JSON separado. Cópia quebrada: o tratamento do Prompt 11. Usar as funções dos Prompts 10 e 11.
- Idioma (Decisão 22): o campo `idioma` do Caderno guarda só o idioma-base (`"en"`, `"pt"`), escolhido ao criar e que não muda depois. Cada lição guarda a variante em `conteudo.idioma` (`"en-US"`, `"en-GB"`, `"pt-BR"`, `"pt-PT"`). A variante vem do material e pode ser trocada ao criar, ao converter e ao incrementar (seletor só nos idiomas com mais de uma variante em IDIOMAS). O Caderno convertido de um material avulso herda o idioma dele. A escolha da pessoa vale mais que a detecção automática.
- Material em outro idioma é recusado ao incrementar: "Este material está em espanhol; este Caderno é de inglês. Crie outro Caderno para ele." `validarCaderno` e `incrementarSessao` exigem que o idioma-base da variante de cada lição seja o `idioma` do Caderno.
- PDF e EPUB: o nome do idioma-base ("Inglês", nos 8 idiomas) na capa e no painel; o cabeçalho de cada lição mostra a variante ("Idioma: Inglês (Reino Unido)"); a lista de lições do app também. O sumário não mostra a variante. Atualizar os leitores da recuperação (Prompt 11) para o cabeçalho novo e o nome do idioma-base, tirar a perda `idiomaLicaoPdf` e rodar de novo os testes da recuperação.
- Atualizar docs/FORMATO-CADERNO.md e docs/ARQUITETURA.md (campo `idioma` com o idioma-base e a variante por lição; o formato do Caderno ainda pode mudar na v1, Decisão 13).
- Cada lição registra `dataCriacao` e `horaCriacao` (Prompt 8). A lição nova entra inteira; as palavras repetidas entre lições são marcadas no Prompt 14.

## 2. Nova versão para download (P5g)
- Soma 1 em `versaoConteudo` e atualiza `dataAtualizacao` (funções do Prompt 4).
- Oferece o novo JSON, o novo PDF e o novo EPUB. A pessoa escolhe quais baixar; o JSON é sempre oferecido.
- Usar os dois modos e o download do Prompt 10 (Decisão 11): JSON separado com Caderno leve (recomendado) ou só o Caderno completo, com o aviso de segurança na tela; "Baixar tudo (ZIP)" e um botão por arquivo.
- Nomes: `caderno_<título>_<AAAA-MM-DD>_<HHhMM>` com a extensão de cada formato, o mesmo nome-base para os três.
- Montar a versão para download com `cadernoParaDownload` (Prompt 11), que consome o aviso da cópia quebrada, como a tela Revisar já faz.
- Dia de estudo (Decisão 9, funções do Prompt 8): criar o Caderno registra o dia da criação; acrescentar uma lição registra o dia de hoje (`incrementarSessao` já faz isso). Se ainda houver lições atrasadas ou para hoje (`revisoesPendentes`), mostrar na tela o aviso "Lição nova adicionada, mas falta revisar X lições" (`avisoRevisoesPendentes(caderno, EVENTOS_ESTUDO.licaoNova)`) e gerar o PDF e o EPUB com a opção `evento: EVENTOS_ESTUDO.licaoNova`, para o painel de estudo mostrar o mesmo aviso (sem o `evento`, o painel não mostra o aviso). O "Status do caderno" vem de `statusCaderno`: "Dia de estudo adicionado, mas revisões em atraso" ou "..., mas revisões para hoje", e as lições pendentes ficam marcadas no sumário.
- O arquivo enviado nunca é alterado.

## 3. Falhas (P7)
- Se o PDF ou o EPUB falhar, o JSON continua disponível e o erro é informado.
- Uma falha num formato não impede o download do outro.
- "Baixar tudo (ZIP)": se um formato falhar, o ZIP sai com os arquivos que deram certo (no jeito separado, o JSON sempre vai) e o app informa qual faltou. Hoje `gerarZipCaderno` (js/services/caderno-arquivos.js, Prompt 10) falha inteiro: ajustar aqui, com teste.

## 4. Interface
- Botões na área de exportação, junto das opções PDF e EPUB, com o padrão visual atual.
- Termos (Decisão 10): no Caderno, a interface, o PDF e o EPUB dizem "Lição"; no estudo avulso, "sessão" continua no sentido do tempo de estudo.
- Textos nos 8 idiomas de IDIOMAS_INTERFACE.

## 5. Testes
Criar, converter a partir de PDF, converter a partir de EPUB, incrementar enviando JSON, PDF e EPUB, idioma-base fixo e variante por lição (escolhida e herdada), material em outro idioma recusado com a mensagem, Caderno leve sozinho oferecendo a recuperação, recuperação lendo a variante do cabeçalho, aviso da cópia quebrada consumido ao baixar, preservação do progresso, `versaoConteudo`, dia de estudo registrado na criação e na lição nova (sem duplicar), aviso de revisões pendentes e Status do caderno, escolha de formatos, arquivo inválido ou de outra versão recusado, falha do PDF sem perder o JSON e o EPUB, falha do EPUB sem perder o JSON e o PDF, textos nos 8 idiomas.

## Validação
`npm run check`. Fazer o fluxo completo no navegador nos dois formatos antes do commit.

## Git
- Branch: `feat/caderno-criar-incrementar`.
- Commit: `feat: create, convert and extend study notebooks`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Funcionalidades, arquivos, testes e limitações.
```
