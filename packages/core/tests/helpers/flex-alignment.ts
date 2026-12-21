/**
 * What the browser running the tests reports as the computed value of
 * `flex-start` and `flex-end`: Chrome 159 computes them to `flow-start` and
 * `flow-end`, earlier versions keep them as written. Compare computed styles
 * with these instead of the literal keywords.
 */
function computedAlignment(value: string): string {
  const element = document.createElement('div');
  element.style.display = 'flex';
  element.style.alignItems = value;
  document.body.append(element);
  const computed = getComputedStyle(element).alignItems;
  element.remove();

  return computed;
}

export const FLEX_START = computedAlignment('flex-start');
export const FLEX_END = computedAlignment('flex-end');
