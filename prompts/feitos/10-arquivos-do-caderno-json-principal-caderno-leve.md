# PROMPT 10 — Arquivos Do Caderno: Json Principal, Caderno Leve E Caderno Completo

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fase P10 do PLANO-DE-MELHORIAS.md e Decisão 11, aprovada em 03/12/2026. Os Prompts 4 a 9 já estão concluídos. Hoje (PR #32) o PDF guarda o JSON inteiro em base64, sem compactação, no campo Keywords, e o EPUB guarda numa linha <meta> do content.opf. No teto medido, a cópia embutida é a maior parte do PDF (JSON de 18,5 MB, PDF de 31,7 MB). A cópia quebrada e a recuperação do JSON a partir das lições ficam para o Prompt 11.

Tarefa: Tornar o JSON o arquivo principal do Caderno e oferecer dois jeitos de guardar: JSON separado com Caderno leve (recomendado) ou só o Caderno completo, com a cópia do JSON compactada e protegida. Avisar a pessoa em todos os pontos em que ela escolhe o jeito menos seguro. PDF e EPUB com a mesma funcionalidade e os mesmos avisos. Nada disso aparece para quem usa o app sem Caderno.

## 1. Levantamento antes de editar
- Ler js/study/caderno.js (codificarCaderno, decodificarCaderno), js/study/caderno-conteudo.js, js/pdf/caderno.js, js/epub/caderno.js, js/pdf/importer.js, js/epub/importer.js, docs/FORMATO-CADERNO.md e a tabela de teto.
- Formato: a mudança entra na v1 (Decisão 13). Conferir antes que o app no ar ainda não permite criar um Caderno (Prompt 12 não mesclado); se já permitir, parar e perguntar.

## 2. Dois modos de geração
- Caderno leve (recomendado, baixado junto com o JSON): sem a cópia do JSON. Leva só uma identificação pequena (id do Caderno, versaoConteudo e data de geração) para o app reconhecer o arquivo e pedir o JSON correspondente.
- Caderno completo (só o Caderno): cópia do JSON compactada com o fflate (já usado no app) antes do base64, com soma de verificação (SHA-256 via crypto.subtle) gravada junto. No EPUB, avaliar guardar a cópia como arquivo dentro do pacote (por exemplo, OEBPS/caderno.json), que o ZIP do EPUB já compacta; manter só se passar no EPUBCheck sem erros.
- A identificação (id e versão) também aparece como texto visível, no rodapé da área de metadados (Prompt 8), só com caracteres latinos e sem rótulo traduzido (id, versão e data em AAAA-MM-DD), para continuar como texto no PDF em qualquer idioma da interface (o PDF desenha como imagem o texto fora do Latin-1). Texto de página sobrevive a "imprimir como PDF" e a conversões, e o Prompt 11 usa isso para reconhecer o Caderno quando a cópia embutida se perdeu.
- Reabertura: conferir a soma. Soma diferente ou cópia ausente: por enquanto, recusar com mensagem clara (o tratamento completo é o Prompt 11). Caderno leve enviado sozinho: avisar que ele depende do JSON e pedir o JSON.
- Medir de novo o teto (mesmos Cadernos do Prompt 5) nos dois modos e atualizar a tabela de docs/FORMATO-CADERNO.md.

## 3. Avisos de escolha
- Tela de download: "Para mais segurança e arquivos menores, baixe o Caderno e o JSON separados", sempre que a pessoa escolher só o Caderno.
- Dentro do Caderno completo, na área de metadados (Prompt 8): o mesmo aviso, explicando que o JSON é o arquivo principal, e a nota "Para reabrir no app, não converta nem edite este arquivo em outros programas."
- Ao enviar um Caderno completo: repetir o aviso e oferecer baixar agora o JSON e o Caderno leve (passar para o modo separado).
- Ao abrir um JSON e um Caderno do mesmo id com versaoConteudo diferente: avisar qual é o mais recente.
- Lembrete fixo no topo da tela do app onde o Caderno é usado: o JSON é o arquivo principal; o PDF e o EPUB são para ler e estudar.
- Todos os avisos deste prompt aparecem só quando um Caderno está em uso (JSON ou arquivo do Caderno aberto, ou Caderno sendo criado). Quem estuda com lições avulsas, sem Caderno, não vê nenhum deles. Testar os dois casos.

## 4. Download
- Duas opções sempre: "Baixar tudo (ZIP)" (o JSON e os formatos escolhidos num arquivo só, com o fflate) e um botão por arquivo. Mesmo nome-base para todos.
- Funções de download prontas para os Prompts 12, 13, 15, 18 e 19 usarem.

## 5. README e documentação
- README: seção "Dois jeitos de estudar": por um Caderno, com metadados, revisão espaçada e painel, ou por lições avulsas, sem Caderno (sem nenhum dos avisos de arquivos).
- README: seção "Quais arquivos guardar", com os dois modos, a recomendação, a importância do JSON (o site não guarda nada) e o que não fazer com o Caderno em outros programas. A parte da recuperação entra no Prompt 11.
- Atualizar docs/FORMATO-CADERNO.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md e o CHANGELOG com a versão nova, e marcar no PLANO-DE-MELHORIAS.md os itens de P10 desta etapa.
- Textos nos 8 idiomas de IDIOMAS_INTERFACE.

## 6. Testes
Avisos ausentes no uso sem Caderno, Caderno leve sem a cópia, Caderno completo com cópia compactada e soma, ida e volta idêntica nos dois formatos e nos dois modos, identificação visível presente como texto no PDF e no EPUB, inclusive com a interface em japonês, chinês e russo, soma diferente e cópia ausente recusadas com mensagem, Caderno leve sozinho pedindo o JSON, avisos de escolha, versões diferentes do mesmo id, ZIP com os arquivos certos e o mesmo nome-base, botões separados, tamanho menor que o atual no teto, EPUBCheck sem erros, textos nos 8 idiomas.

## Validação
`npm run check`. Conferir no navegador (computador e celular) os downloads separados e o ZIP e abrir o PDF e o EPUB em leitores reais.

## Git
- Branch: `feat/caderno-arquivos`. Se o diff ficar grande, entregar em dois PRs: os dois modos e a reabertura (seção 2), depois os avisos, o download e o README (seções 3 a 5), cada um com a versão nova.
- Commit: `feat: make JSON the primary notebook file with light and full modes`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Modos, tamanhos medidos antes e depois, avisos, download, README, testes e limitações.
```
