type Key = Pick<
  KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "altKey" | "isComposing"
>;

/** Places that use typed keys themselves. */
const OWN_KEYS =
  "input, textarea, [contenteditable], [role=dialog], [role=listbox], [role=combobox]";

export const handlesOwnKeys = (target: EventTarget | null) =>
  target instanceof Element && target.closest(OWN_KEYS) !== null;

/** Whether a key pressed outside the typing field should be typed into it. */
export function startsTyping(event: Key, onControl: boolean): boolean {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) {
    return false;
  }
  // Space activates a focused button or tab.
  return event.key.length === 1 && !(event.key === " " && onControl);
}
