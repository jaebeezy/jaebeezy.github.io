export const CURSOR_LABEL_EVENT = "cursor:label";

/**
 * Sets the custom cursor's label from code, for hover targets that aren't DOM
 * elements (e.g. meshes in a 3D scene). Pass null to hand control back to
 * data-cursor attributes.
 */
export function setCursorLabel(text: string | null) {
  window.dispatchEvent(new CustomEvent<string | null>(CURSOR_LABEL_EVENT, { detail: text }));
}
