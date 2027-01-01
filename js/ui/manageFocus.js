/** Atributos que identificam um controle da área de trabalho depois do redesenho. */
const FOCUS_ATTRIBUTES = [
  'data-action',
  'data-lesson-id',
  'data-level',
  'data-study',
  'data-review-date',
  'data-section',
];

/**
 * O controle com o foco, para devolver o foco depois do redesenho: o seletor dele e a lição
 * a que pertence. Fora da área de trabalho, nada.
 * @returns {{selector: string, lesson: string|null}|null}
 */
export function focusTarget(element, root) {
  const workspace = root.querySelector('#manageWorkspace');
  if (!element || !workspace?.contains(element) || element === workspace) return null;
  // Os valores são do próprio app (ids das lições, ações e níveis); o JSON.stringify põe as
  // aspas e escapa o que precisar, como o CSS aceita.
  const attribute = (name) => `[${name}=${JSON.stringify(element.getAttribute(name))}]`;
  const selector = element.id
    ? attribute('id')
    : FOCUS_ATTRIBUTES.filter((name) => element.hasAttribute(name))
        .map(attribute)
        .join('');
  return {
    selector: selector || '[data-action="undo"]',
    lesson: element.closest('[data-lesson]')?.dataset.lesson ?? null,
  };
}
