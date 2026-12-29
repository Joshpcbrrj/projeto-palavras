# Tema claro e escuro

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Interface

| Ficha    |                                                                                                                                                                                                                                        |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                             |
| Acesso   | Botão de tema no cabeçalho                                                                                                                                                                                                             |
| Módulos  | [`ui/theme.js`](../../js/ui/theme.js), tokens em [`css/settings/tokens.css`](../../css/settings/tokens.css), troca dos ícones em [`css/layout/structure.css`](../../css/layout/structure.css), script de tema e ícones no `index.html` |
| Testes   | [`theme.test.js`](../../tests/theme.test.js), [`stylesheets.test.js`](../../tests/stylesheets.test.js), [`e2e/app.spec.js`](../../e2e/app.spec.js)                                                                                     |
| Decisões | 67 e 82 (CSS por camada e tokens)                                                                                                                                                                                                      |
| Origem   | [Estabilização 04](https://github.com/Joshpcbrrj/projeto-palavras/blob/be636210831942699f8079eca0cbf5ec4f34e4c7/prompts/estabilizacao/feitos/04-acessibilidade.md)                                                                     |

## Comportamento

- Sem escolha, segue a preferência do sistema e acompanha a mudança dela.
- O botão alterna claro e escuro e muda a cor da barra do navegador.
- O ícone mostra o tema em uso: o sol (+) no claro e a lua (−) no escuro, em referência ao Sun and Moon de Hunter x Hunter. Os dois são SVG desenhados no `index.html`, com a cor do texto do botão.
- A escolha vale durante a visita.

## Regras

Estilos novos usam os tokens (`--superficie`, `--texto`, `--primaria`), para o tema escuro funcionar. Mudança no script de tema do `index.html` atualiza a Content-Security-Policy.

## Acessibilidade

O botão tem `aria-pressed` e rótulo ("Ativar modo claro" ou "Ativar modo escuro"), que diz a ação; os ícones ficam escondidos do leitor de tela (`aria-hidden`). Os testes de ponta a ponta passam o axe nos dois temas.
