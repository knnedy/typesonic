/** Fades out controls without moving the text; they return on keyboard focus. */
export const hiddenWhen = (hidden: boolean) =>
  `transition-opacity duration-200 ${
    hidden ? "pointer-events-none opacity-0 focus-within:opacity-100" : ""
  }`;
