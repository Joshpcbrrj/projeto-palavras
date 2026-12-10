# Visão e próximos passos

> **Documento histórico.** Este texto descreve o app como era em 22/11/2026, antes do EPUB e do Caderno, e não é mais atualizado. O plano em vigor está em [`prompts/README.md`](../prompts/README.md) (a fila, na ordem da Decisão 49), no [`DECISOES.md`](../DECISOES.md) e, a partir do planejamento 03, no `PLANO-EVOLUCAO.md`. As ideias e as referências do app estão em [`FILOSOFIA-DO-APP.md`](FILOSOFIA-DO-APP.md).

## Objetivo do produto

O Aprendendo Palavras é uma ferramenta gratuita e simples para estudar listening, palavras e frases em diferentes idiomas. A pessoa escolhe um dos três modos e fornece o próprio material:

1. **Textos:** colar, digitar ou abrir um texto para ouvir e acompanhar a leitura;
2. **Frases:** colar um texto com frases completas para praticar cada frase;
3. **Palavras:** informar palavras soltas, uma por linha ou separadas por espaços;
4. baixar um PDF próprio para o tipo escolhido — texto, frases ou palavras — com tipo e data no nome do arquivo;
5. abrir o PDF novamente em **Revisar** quando quiser estudar.

O aplicativo não gera textos por tema, não exige conta e não mantém textos ou progresso entre visitas. A ideia é reduzir configuração e dependência de APIs pagas, mantendo o arquivo exportado sob controle da pessoa.

## Avaliação atual

| Área                        | Estado                               | Observação                                                                                                         |
| --------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Textos                      | Funcional                            | Cola, digita ou abre TXT/MD para ouvir e exportar um PDF de texto.                                                 |
| Frases                      | Funcional                            | Cola um texto; frases completas são separadas por pontuação ou quebras de linha e exportadas em PDF de frases.     |
| Palavras                    | Funcional                            | Recebe palavras soltas, preserva inclusive termos comuns informados pela pessoa e exporta PDF de palavras.         |
| Listening                   | Funcional, dependente do dispositivo | A Web Speech API é gratuita e não exige servidor, mas a lista e a qualidade das vozes variam por sistema e idioma. |
| Estudo de palavras e frases | Funcional                            | Frases oferecem escuta ativa; palavras capturadas no leitor mantêm a frase de origem no flashcard e no PDF.        |
| PDF e retomada              | Funcional                            | O PDF preserva o conteúdo e a revisão. A pessoa precisa baixar o arquivo e selecioná-lo de novo em outra visita.   |
| Tradução no PDF             | Opcional                             | Usa o tradutor nativo do navegador quando disponível; não há garantia de suporte para todos os idiomas.            |
| MP3                         | Extra avançado                       | Kokoro gera MP3 no navegador, apenas em inglês, com download inicial de modelo de 90 a 330 MB.                     |
| Persistência                | Intencionalmente ausente             | A aplicação não guarda texto, preferências, histórico ou andamento no navegador.                                   |

### Decisões de produto

- **Não reintroduzir geração automática de textos por IA** no fluxo principal. A criação fora do app é mais simples e não depende de quota, chave ou serviço do projeto.
- **Não criar uma biblioteca local ou sincronização** enquanto a meta for uma experiência sem conta e sem persistência. O PDF é o formato de continuidade.
- **Manter o player principal baseado na Web Speech API**, com indicação clara de idioma e voz indisponível. Evitar pronúncia com voz de idioma incompatível.
- **Manter a exportação Kokoro como opcional**, fora do botão principal, e explicar o tamanho do download e o limite de idioma.

## Próximas melhorias

| Prioridade | Proposta                                         | Critério de conclusão                                                                                                                                                                    |
| ---------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Concluída  | Unificar a entrada de texto e a abertura de PDFs | PDFs com texto selecionável podem ser abertos pelo menu e encaminhados para ouvir textos, praticar frases ou extrair palavras; PDFs digitalizados são identificados como não suportados. |
| P0         | Melhorar a preparação do player por idioma       | Antes de iniciar, mostrar se existe voz compatível e permitir testar uma amostra; em caso negativo, explicar a limitação sem fallback de outro idioma.                                   |
| P1         | Validar a experiência em navegadores reais       | Testar leitura, pausa/retomada, vozes ausentes, navegação móvel e revisão de PDFs em Chrome, Edge, Firefox e Safari.                                                                     |
| P1         | Refinar acessibilidade e adaptação móvel         | Verificar foco do teclado, leitores de tela, alvos de toque, contraste e telas estreitas em cada etapa principal.                                                                        |
| P2         | Avaliar idiomas de tradução                      | Documentar os pares suportados pelo tradutor nativo; só anunciar suporte quando validado no navegador.                                                                                   |
| P2         | Reavaliar o MP3                                  | Medir tamanho, tempo e uso em aparelhos móveis antes de ampliar idiomas ou promover o recurso.                                                                                           |

## Qualidade técnica

O projeto prioriza HTML/CSS/ES modules nativos, funções pequenas, entrada de dados tratada como texto, testes focados e nenhuma infraestrutura de backend. A suíte cobre regras de extração, sessões, player simulado, PDFs reais e integridade do PWA. Para mudanças futuras:

- execute `npm run check` antes de enviar uma contribuição;
- acrescente testes para mudanças observáveis do fluxo;
- mantenha pelo menos 95% de cobertura global de statements, branches, functions e lines, sem testes artificiais;
- atualize este documento e o README quando produto, telas ou limitações mudarem;
- atualize as capturas em `docs/screenshots/` quando uma tela documentada mudar;
- mantenha a CSP e a lista do service worker alinhadas aos arquivos e serviços realmente utilizados.

## Plano de melhorias aprovado

O plano será executado em etapas, preservando a experiência sem conta, backend ou persistência de materiais. A cobertura será acompanhada durante todo o trabalho; cada funcionalidade nova deve chegar com testes de comportamento.

| Etapa           | Melhoria                                 | Critério de conclusão                                                                                                                                                                    |
| --------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Concluída   | Reforçar os testes existentes            | Cobrir comportamentos relevantes nas áreas com baixa cobertura, mantendo todos os testes atuais e alcançando pelo menos 95% global em statements, branches, functions e lines.           |
| 2 — Concluída   | Importar texto de PDFs                   | Abrir PDFs com texto selecionável e encaminhar o conteúdo aos modos Textos, Frases ou Palavras; informar claramente que PDFs digitalizados sem camada de texto não são suportados.       |
| 3 — Concluída   | Adicionar escuta ativa                   | Tocar uma frase antes de revelá-la e permitir marcar “entendi” ou “revisar”; manter as marcações apenas na sessão e permitir exportar o material marcado para revisão.                   |
| 4 — Concluída   | Capturar vocabulário com contexto        | Selecionar palavras ou expressões no texto, preservar a frase de origem e enviá-las ao modo Palavras e ao PDF, sem armazenamento entre visitas.                                          |
| 5 — Em execução | Validar navegador e acessibilidade       | Testar em navegador real os fluxos críticos de voz, teclado, foco e telas móveis; incluir no CI as verificações automatizadas que forem estáveis.                                        |
| 6 — Em execução | Atualizar documentação e qualidade final | Atualizar README, arquitetura, roadmap, capturas e orientação de contribuição; executar os checks completos e confirmar que a cobertura permanece em pelo menos 95% nas quatro métricas. |

Validação manual parcial: os fluxos de escuta ativa e captura de vocabulário foram exercitados no Chromium integrado; em viewport de 390 px não houve rolagem horizontal. A matriz Chrome, Edge, Firefox e Safari, leitores de tela e testes físicos de toque ainda precisa ser concluída.

## Fora do escopo atual

- geração de texto por tema, chave de IA ou backend próprio;
- conta, sincronização e armazenamento de progresso;
- OCR de PDFs digitalizados e importação irrestrita de páginas web;
- prometer voz natural ou MP3 para idiomas sem suporte validado.
