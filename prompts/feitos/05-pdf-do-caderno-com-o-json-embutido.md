# PROMPT 5 — Pdf Do Caderno Com O Json Embutido

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fases P4a, P4c e P4d (parte PDF) do PLANO-DE-MELHORIAS.md. O Prompt 4 já está concluído.

Tarefa: Gerar o PDF do Caderno a partir do JSON, no navegador, com o JSON embutido, e reabrir esse PDF na tela Revisar. O EPUB do Caderno é o Prompt 6; esta etapa deixa pronto o que ele vai reutilizar.

## 1. Biblioteca
- O projeto já usa `jspdf`. Verificar primeiro se ele atende aos requisitos (links internos, fontes embutidas, paginação).
- Se não atender, justificar com medição antes de adicionar outra dependência.
- Alterações em CDN exigem atualizar a CSP.

## 2. Estrutura do PDF
- Capa: título, link do app (`homepage` do package.json), idioma, imagem opcional, criador opcional, data de criação e `versaoConteudo`. Sem imagem, gerar capa alternativa.
- Sumário: data, título, modo e página inicial de cada sessão. Links internos clicáveis.
- Sessões: cada uma começa em nova página, com cabeçalho "Criado em", "Revisar em" e "Etapa". Conteúdo continua automaticamente nas páginas seguintes sem cortar palavras.
- Numeração de páginas atualizada após a geração completa.

## 3. JSON embutido (P4c)
- O PDF leva o JSON completo do Caderno, como o pacote dos materiais hoje, com marcador e versão próprios do Caderno.
- Separar a montagem do conteúdo (dados prontos para desenhar) do desenho em PDF, para que o Prompt 6 reutilize a mesma montagem no EPUB.
- Tamanho: o app não impõe limite. Medir o teto real do PDF com um Caderno grande (por exemplo, 50 sessões de texto longo) e registrar em docs/FORMATO-CADERNO.md. Acima do teto, o JSON continua disponível para download e a pessoa é avisada.

## 4. Reabrir (P4d, parte PDF)
- A tela Revisar reconhece o JSON e o PDF do Caderno e os distingue de um material avulso.
- Arquivo de outra versão do formato: recusado com mensagem. Sem leitura de versões anteriores.

## 5. Fontes e caracteres
- Acentos e caracteres não latinos (japonês, coreano, chinês, russo). Reutilizar a rasterização de rótulos de js/pdf/raster.js.
- Texto selecionável sempre que possível.

## 6. Imagem da capa
- Tratar URL indisponível, CORS, formato não suportado, arquivo muito grande e falha de carga.
- Falha da imagem não impede a geração.
- Informar que imagens externas fazem uma requisição ao servidor de origem.
- Nenhum conteúdo textual do Caderno é enviado a servidores externos.

## 7. Arquitetura
- Dados em `js/study/caderno.js` (Prompt 4). Montagem do conteúdo e desenho em módulos separados, por exemplo `js/study/caderno-conteudo.js` e `js/pdf/caderno.js`.
- Não alterar a exportação PDF dos materiais avulsos.
- Botões de criar e incrementar ficam para o Prompt 12. Aqui, só a geração e a reabertura, chamadas pelos testes.

## 8. Testes
Uma sessão, várias sessões, conteúdo curto e longo, paginação, links do sumário, caracteres especiais, imagem válida e indisponível, JSON inválido, numeração correta, ida e volta JSON → PDF → reabrir com o Caderno idêntico, versão diferente recusada.

## Validação
`npm run check`. Gerar PDFs de exemplo e verificar visualmente antes do commit.

## Git
- Branch: `feat/caderno-pdf`.
- Commit: `feat: add study notebook PDF generation`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Arquivos, estrutura do PDF, teto medido, testes e resultados, limitações.
```
