// HTML-escape visitor-supplied text before it is placed in the internal notification e-mail, so a submission cannot
// inject markup or links into the message the support team reads.
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
