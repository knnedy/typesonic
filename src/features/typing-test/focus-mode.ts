/**
 * Fades out controls while a test runs, without moving the text. They return
 * on keyboard focus, and when the pointer moves (see `useTypingFocus`).
 */
export const stepsBackWhileTyping =
  "transition-opacity duration-200 typing:pointer-events-none typing:opacity-0 typing:duration-600 typing:focus-within:pointer-events-auto typing:focus-within:opacity-100";
