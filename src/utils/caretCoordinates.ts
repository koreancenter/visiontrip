/**
 * Computes caret coordinates (top, left, lineHeight) inside an HTMLTextAreaElement
 * relative to the textarea's top-left content box.
 */
export interface CaretCoordinates {
  top: number;
  left: number;
  lineHeight: number;
}

export function getCaretCoordinates(
  element: HTMLTextAreaElement,
  position: number
): CaretCoordinates {
  const div = document.createElement('div');
  const style = window.getComputedStyle(element);
  const properties = [
    'direction',
    'boxSizing',
    'overflowX',
    'overflowY',
    'borderTopWidth',
    'borderRightWidth',
    'borderBottomWidth',
    'borderLeftWidth',
    'paddingTop',
    'paddingRight',
    'paddingBottom',
    'paddingLeft',
    'fontStyle',
    'fontVariant',
    'fontWeight',
    'fontStretch',
    'fontSize',
    'fontSizeAdjust',
    'lineHeight',
    'fontFamily',
    'textAlign',
    'textTransform',
    'textIndent',
    'textDecoration',
    'letterSpacing',
    'wordSpacing',
    'tabSize',
    'MozTabSize',
    'whiteSpace',
    'wordWrap',
    'lineBreak',
  ] as const;

  properties.forEach((prop) => {
    (div.style as any)[prop] = style[prop as any];
  });

  div.style.position = 'absolute';
  div.style.visibility = 'hidden';
  div.style.whiteSpace = 'pre-wrap';
  div.style.wordWrap = 'break-word';
  div.style.top = '0px';
  div.style.left = '-9999px';
  div.style.width = `${element.clientWidth}px`;

  div.textContent = element.value.substring(0, position);
  const span = document.createElement('span');
  span.textContent = element.value.substring(position, position + 1) || ' ';
  div.appendChild(span);

  document.body.appendChild(div);
  const coordinates = {
    top: span.offsetTop,
    left: span.offsetLeft,
    lineHeight: parseInt(style.lineHeight, 10) || 20,
  };
  document.body.removeChild(div);
  return coordinates;
}
