/**
 * Fades out controls while a test runs, without moving the text. They return
 * on keyboard focus, and when the pointer moves (see `useTypingFocus`).
 */
export const stepsBackWhileTyping =
  "transition-opacity duration-500 typing:pointer-events-none typing:opacity-0 typing:focus-within:pointer-events-auto typing:focus-within:opacity-100";
