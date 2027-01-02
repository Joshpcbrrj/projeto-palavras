# PROMPT 33 — Remover a leitura de formatos antigos (2/2 do lançamento 4.0.0)

**Critério da revisão de qualidade (Decisão 94)** — Testar rejeição dos avulsos antigos separada da conversão v1 do Caderno. Publicar junto com 32.

- [ ] Feito

> **Ajuste da Decisão 97 (20/12/2026; prevalece sobre os ajustes abaixo):** remover também a leitura do Caderno v1 e dos PDFs e EPUBs completos com a cópia do JSON, junto dos avulsos da versão 3 e do rótulo "Lição" (Decisão 81c). Fica só a recuperação dos arquivos do 1.0 em diante, que recria o `.shn`. O teste de rejeição cobre o Caderno v1, sem caminho de conversão.

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** O Caderno v1 não é recusado: é convertido (Decisão 51). Continuam recusados, com a mensagem de versão anterior, os PDFs, EPUBs e JSONs de progresso avulsos da versão 3. A entrada do CHANGELOG fica "4.0.0 — SkillHNotes 1.0" (Decisão 52). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** Tirar também a leitura do rótulo antigo "LIÇÃO N" (e "Lição N" no sumário, nos avisos e nos rótulos dos links) na recuperação pelas páginas, nos 8 idiomas: a exceção da Decisão 81 (c) termina aqui. Atualizar a regra "Formatos" do CLAUDE.md, que cita a exceção. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: remover a leitura avulsa antiga e manter avisos claros.

Contexto: Projeto SkillHNotes (PWA estático, sem backend). Decisão 34: este prompt e o rebrand (Prompt 32) saem juntos, na mesma versão 4.0.0, pela branch `release/4.0.0`. Ele roda depois do rebrand, porque o formato final dos arquivos só fica definido depois dele, e antes da documentação técnica, dos READMEs, do guia de uso e dos vídeos (Decisão 16). Siga o CLAUDE.md da raiz.

Tarefa: preservar a conversão do Caderno v1 pelo contrato do 31 e remover os leitores avulsos antigos.

## Decisões
- Recusar materiais e progressos avulsos da versão 3. Manter os pacotes internos necessários à conversão, inclusive o estudo explícito (Decisão 79).
- Decisão 6: o texto livre é mantido. Não remover a abertura de TXT, MD, SRT, VTT e PDF/EPUB externos.

## 1. Inventário antes de remover
Liste, com caminho e linha, todo código ligado a formatos antigos:
- `js/files/legacy.js` (leitura de v1 e v2, inteiro).
- O importador de PDF: ramo `ORIGENS.LEGADO`, leitura do JSON do "Verificar estudo". O caminho de texto livre fica (Decisão 6).
- O importador de EPUB (js/epub/importer.js): qualquer leitura de marcador ou versão que não seja a atual.
- O formato do pacote: `versao: Number(dados.versao) || VERSAO_PACOTE`, que aceita versão ausente, e o campo `idioma` mantido "para compatibilidade" ao lado de `idiomaOrigem` (avaliar se ainda tem uso; se não tiver, sai).
- A tela Revisar: selo "formato antigo" e detecção de tipo de arquivo.
- Preservar o reconhecimento do marcador v1 pelo conversor de Cadernos.
- A recuperação do Caderno (`idiomaBasePeloNome` em js/study/caderno-recuperar.js): aceita na capa nomes de variante ("Inglês (EUA)"), usados nos arquivos anteriores à Decisão 22. Com o formato final, a capa traz só o idioma-base: remover essa aceitação e o teste da fixture do Calibre que depende dela.
- `CHAVES_ANTIGAS` no serviço de armazenamento: é limpeza de localStorage e não de arquivo. Manter ou tratar à parte, e registrar a decisão.
- Testes: `tests/legacy.test.js`, `tests/importer.test.js`, `tests/pdf-roundtrip.test.js`, `tests/epub-importer.test.js`, `tests/main.test.js` e os trechos de outros testes que usam arquivos antigos.
- Documentação: os trechos marcados como temporários no Prompt 2 (feito) (FORMATO-PDF, FORMATO-EPUB, ARQUITETURA).
- Os caminhos podem ter mudado nos Prompts 15 (feito), 29 e 32: localizar pelo conteúdo, não só pelo nome.

Apresente o inventário e aguarde aprovação antes de editar.

## 2. Comportamento para arquivo não aceito
- Arquivo de formato antigo (PDF, EPUB ou JSON, exceto Caderno v1): mensagem clara de que foi gerado por uma versão anterior e não é compatível com esta versão.
- Não aceitar arquivo parcialmente. Validar antes de qualquer alteração na tela.
- Textos nos 8 idiomas de `IDIOMAS_INTERFACE`. Reaproveitar o texto que já existe para o JSON incompatível.
- PDF ou EPUB antigo do app (marcador de versão anterior): não cair calado no texto livre. Avisar que é um arquivo de versão anterior e oferecer abri-lo como texto, deixando claro que o progresso não vem junto.

## 3. Remoção
- Remover o código sem uso. Não deixar funções órfãs nem exportações não usadas (critério da seção 7 do plano).
- Não alterar o formato atual nem o pacote gerado.
- Não mexer no Caderno além do necessário para as novas mensagens.

## 4. Versão
- Sem número novo: a versão 4.0.0 já foi posta pelo Prompt 32 (Decisão 34). Conferir que `package.json`, `package-lock.json`, `js/config.js` (`APP.versao`) e `sw.js` estão em 4.0.0.
- Completar a entrada 4.0.0 do `CHANGELOG.md` (tirar o "em preparação") com a seção "Mudanças incompatíveis" e a lista exata do que deixou de abrir (PDF, EPUB e JSON).
- `docs/FORMATO-PDF.md` e `docs/FORMATO-EPUB.md`: somente o marcador atual é aceito.

## 5. Plano de melhorias
Marcar como concluído o item "Remover a leitura de formatos antigos", criado no Prompt 2 (feito), com a Decisão 6 registrada.

## 6. Testes
- PDF e EPUB avulsos com marcador antigo (v1, v2, v3 e o marcador anterior ao rebrand): recusados com mensagem, sem alterar a sessão atual.
- Caderno (JSON, PDF e EPUB) v1: validar, converter e conferir o resultado v2. Bloquear perda e orientar atualização em caso de incompatibilidade.
- PDF, EPUB, JSON de progresso e Caderno no formato atual: importados com todos os campos.
- JSON do "Verificar estudo": recusado.
- Texto livre: continua abrindo TXT, MD, SRT, VTT e PDF/EPUB externos (Decisão 6), e o arquivo antigo do app recebe o aviso de versão anterior.
- Mensagens nos 8 idiomas.
- Cobertura acima do limite da CI.

## Validação
- `npm run check`.
- Abrir na tela Revisar cada tipo de arquivo de exemplo (novo e antigo, PDF e EPUB, inválido) e confirmar a mensagem.
- Confirmar que a exportação de PDF, de EPUB e do Caderno não mudou.

## Git
- Branch: `refactor/remover-formatos-antigos`, criada a partir de `release/4.0.0`.
- Commit: `refactor!: remove support for legacy file formats`.
- Abrir PR contra `release/4.0.0`, com a lista do que deixa de abrir. Não fazer push sem autorização.
- Antes de publicar: conferir o plano de volta do Prompt 32, com quem faz, o que fazer e o aviso para quem já salvou arquivos da 4.0.0 (Decisão 130).
- Depois do merge: abrir o PR `release/4.0.0` → main, com o resumo dos dois prompts. É ele que publica a 4.0.0 no site. Depois do merge, apagar a branch de lançamento.

## Relatório final
Inventário, código removido, arquivos alterados, versão nova, mensagens criadas, testes e resultados, e impacto para quem já tem arquivos antigos.
```
