import { relative } from 'node:path';

function file(context) {
  return relative(context.cwd, context.filename).replaceAll('\\', '/');
}

function property(node) {
  const key = node.property ?? node.key;
  if (key?.type === 'TemplateLiteral' && !key.expressions.length) return key.quasis[0].value.cooked;
  return node.computed ? key?.value : (key?.name ?? key?.value);
}

const html = {
  create(context) {
    // Único módulo que cria SafeHtml e materializa templates escapados.
    if (file(context) === 'js/core/dom.js') return {};
    function report(node) {
      context.report({ node, message: 'Use a tag html e as funções de js/core/dom.js.' });
    }
    return {
      AssignmentExpression(node) {
        if (['innerHTML', 'outerHTML'].includes(property(node.left))) report(node);
      },
      MemberExpression(node) {
        const name = property(node);
        if (
          name === 'insertAdjacentHTML' ||
          (name === 'write' && isObject(node.object, 'document'))
        )
          report(node);
      },
      NewExpression(node) {
        if (isObject(node.callee, 'SafeHtml')) report(node);
      },
    };
  },
};

function isObject(node, name) {
  return node.name === name || property(node) === name;
}

const storage = new Set(['localStorage', 'sessionStorage', 'indexedDB']);
const privacy = {
  create(context) {
    const cleanup = file(context) === 'js/services/storage.js';
    function check(node, name, object) {
      if (storage.has(name)) {
        // A limpeza das versões antigas só pode remover chaves.
        const member = node.parent;
        if (
          cleanup &&
          name === 'localStorage' &&
          member.object === node &&
          property(member) === 'removeItem' &&
          member.parent.type === 'CallExpression' &&
          member.parent.callee === member
        )
          return;
      } else if (
        !(name === 'cookie' && isObject(object, 'document')) &&
        !(name === 'sendBeacon' && isObject(object, 'navigator'))
      )
        return;
      context.report({
        node,
        message: 'Uso proibido de ' + name + ': mantenha os dados da pessoa em memória.',
      });
    }
    return {
      Identifier(node) {
        if (
          storage.has(node.name) &&
          (node.parent.property !== node || node.parent.computed) &&
          (node.parent.key !== node || node.parent.computed) &&
          node.parent.parent?.type !== 'ObjectPattern'
        )
          check(node, node.name);
      },
      MemberExpression(node) {
        check(node, property(node), node.object);
      },
      ObjectPattern(node) {
        for (const item of node.properties)
          check(item, property(item), node.parent.init ?? node.parent.right ?? {});
      },
    };
  },
};

export default { rules: { html, privacy } };
