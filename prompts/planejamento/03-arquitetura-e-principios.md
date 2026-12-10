# PLANEJAMENTO 03 — Arquitetura e princípios

- [x] Feito

```txt
Escopo: definir a arquitetura-alvo, o modelo de dados e os princípios que todas as etapas seguem, e criar o PLANO-EVOLUCAO.md. Sem código e sem prompts de implementação (04). Arquivos que este prompt grava: PLANO-EVOLUCAO.md e prompts/planejamento/saidas/03-arquitetura.md.

Contexto: SkillHNotes (Decisão 47), desenvolvimento iterativo (Decisão 48). O PR do 01 e do 02 está mesclado: saidas/01-diagnostico.md, saidas/02-decisoes.md e as decisões novas em DECISOES.md. Este prompt cobre as seções F, G, I e J e a parte de interface do 05 do Notion (contexto/originais/05-analise-tecnica.md), dentro do que foi decidido.

Tarefa: Propor e registrar a arquitetura e os princípios da nova visão, sem detalhar etapas além do necessário.

## 1. Ler antes
CLAUDE.md, DECISOES.md (com as decisões do 02), saidas/01 e 02, docs/ARQUITETURA.md, docs/FORMATO-CADERNO.md e contexto/04-identidade-visual.md.

## 2. Pré-condições
O PR do 01 e do 02 está mesclado na main e `npm run check` passa. Nenhuma linha de CONFLITOS-E-SOBREPOSICOES.md está sem decisão. Se faltar decisão, parar e perguntar; não decidir pelo dono do projeto.

## 3. Princípios
Escrever de 5 a 10 princípios curtos que valem para todas as etapas, derivados da Decisão 37 e das decisões do 02 (por exemplo: o Caderno é a estrutura central; modalidades ativam recursos, não criam apps paralelos; nada salvo no site, se continuar valendo; cada etapa entrega algo usável e testado). Cada princípio aponta a decisão de origem.

## 4. Modelo de dados (a parte mais importante)
- Propor como representar modalidade do caderno, tipo da lição, etiquetas e campos por modalidade, com exemplos JSON lado a lado do Caderno v1 atual. Mostrar a estrutura comum e o que é próprio de cada modalidade aprovada no 02, e as consequências de permitir caderno de um tipo só e caderno misto. Não desenhar campos para modalidades que o 02 adiou.
- Separar o que precisa entrar no formato final (Prompt 46) do que pode entrar depois como campo opcional. Lembrar: depois do 46, mudança no formato exige a leitura da versão anterior (Prompt 65).
- Estratégia de compatibilidade conforme a decisão do 02 sobre C3. Se a regra atual continuar, não propor migração antes do formato final.
- Imagens e mídias conforme a decisão sobre C4 e C6.

## 5. Módulos e responsabilidades
- Diferenciar o que existe hoje (com caminhos) do que é proposto. Onde moram os recursos de cada modalidade, o editor (se aprovado), a exportação por modalidade.
- Para cada mudança estrutural: problema que resolve, por que a estrutura atual não serve, benefício, risco, esforço aproximado e alternativa mais simples.
- Dependências externas: só com versão fixa no objeto CDN e CSP atualizada; dizer qual, por quê e o tamanho.
- Plataformas: para cada mudança, o efeito na instalação pelo navegador (Prompt 54, cache do sw.js) e nas extensões (Prompts 56–63, porta js/platform/ da Decisão 31). Não recomendar refatoração sem um problema do 01 ou uma necessidade aprovada no 02.

## 6. Interface e identidade visual
Usar a skill frontend-design com contexto/04-identidade-visual.md e capturas do app atual (npm run dev, navegador do app, claro e escuro, desktop e celular). Entregar a direção: paleta completa sobre os tokens de css/base.css, tipografia, ícones e o que pode ser só ajuste de estilo. Não editar CSS nem criar imagens: o resultado alimenta o Prompt 43.

## 7. Rebrand
O nome está decidido (Decisão 47). Partir das ocorrências do nome antigo levantadas no 01 e listar o impacto em interface e textos dos 8 idiomas, manifest (name, short_name, id, scope e start_url: mudar id ou scope faz a instalação antiga virar outro app), nome do cache do sw.js, metadados, armazenamento, marcador do Caderno, documentação e endereço do site. Aplicar a decisão C9 do 02 sobre a versão. Confirmar que o Prompt 46 cobre tudo; o que faltar vai para a lista de ajustes do 04. A escolha do endereço continua no Prompt 46.

## 8. PLANO-EVOLUCAO.md
Criar na raiz, com estas seções: Princípios; Arquitetura-alvo; Modelo de dados; Direção visual; Horizonte (etapas prováveis, só uma linha cada, sem prompt); Próximas etapas (vazio, o 04 preenche); Diário de aprendizado (vazio, o 05 preenche). Citar o PLANO-EVOLUCAO.md no CLAUDE.md, na lista de documentos.

## Validação
`npm run check`. Cada proposta aponta a decisão em que se apoia; nada contraria uma regra do CLAUDE.md sem decisão registrada.

## Git
- Branch: `docs/planejamento-arquitetura-e-etapas` (o 04 continua nela). Commit: `docs: add evolution plan with architecture and principles`.
- Sem PR ainda: o PR sai no fim do 04.

## Relatório final
Princípios, o que entra no formato final, riscos e o que o 04 precisa saber.
```
