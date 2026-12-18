import { memo, useLayoutEffect, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";

type PromptTextProps = {
  text: string;
  input: string;
  /** When off, typed characters look the same whether right or wrong. */
  showMistakes: boolean;
  caret: "hidden" | "waiting" | "typing";
  /** Where the ghost is, as an index into the text. Null for no race. */
  ghost: number | null;
  /** The text's language, for screen readers, when it isn't the page's. */
  lang?: string;
};

export function PromptText({
  text,
  input,
  showMistakes,
  caret,
  ghost,
  lang,
}: PromptTextProps) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLSpanElement>(null);
  const words = useMemo(() => splitWords(text), [text]);
  const position = input.length;

  useLayoutEffect(() => {
    const place = () => {
      const letter = placeCaret(textRef.current, caretRef.current, position);
      if (letter) keepInView(textRef.current!, letter);
    };
    place();
    // Wrapping changes with the width, and once when the font loads.
    const observer = new ResizeObserver(place);
    if (textRef.current) observer.observe(textRef.current);
    document.fonts.addEventListener("loadingdone", place);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", place);
    };
  }, [position, text]);

  useLayoutEffect(() => {
    if (ghost !== null) placeCaret(textRef.current, ghostRef.current, ghost);
  }, [ghost, text]);

  return (
    <p
      ref={textRef}
      lang={lang}
      className="relative h-full overflow-auto whitespace-pre-wrap [scrollbar-width:none]">
      {words.map(({ word, start }) => (
        <Word
          key={start}
          word={word}
          start={start}
          typed={input.slice(start, start + word.length)}
          showMistakes={showMistakes}
        />
      ))}
      {ghost !== null && (
        <span
          ref={ghostRef}
          aria-hidden
          data-slot="ghost"
          className="pointer-events-none absolute top-0 left-0 w-0.5 rounded-full bg-ghost opacity-80 transition-transform duration-100 ease-linear motion-reduce:transition-none"
        />
      )}
      <span
        // A new text gets a new caret, so it doesn't fly back to the start.
        key={text}
        ref={caretRef}
        aria-hidden
        data-slot="caret"
        className={cn(
          "pointer-events-none absolute top-0 left-0 w-0.5 rounded-full bg-sonic transition-transform duration-[90ms] ease-out motion-reduce:transition-none",
          caret === "hidden" && "invisible",
          caret === "waiting" && "animate-pulse motion-reduce:animate-none"
        )}
      />
    </p>
  );
}

/** Only re-renders when its own letters change, so long texts stay fast. */
const Word = memo(function Word({
  word,
  start,
  typed,
  showMistakes,
}: {
  word: string;
  start: number;
  typed: string;
  showMistakes: boolean;
}) {
  return (
    <span>
      {word.split("").map((char, i) => {
        const done = i < typed.length;
        const wrong = done && showMistakes && typed[i] !== char;
        return (
          <span
            key={i}
            data-index={start + i}
            className={cn(
              "text-untyped",
              done && "text-foreground",
              wrong && "rounded-[3px] bg-mistake/12 text-mistake"
            )}>
            {char === "\n" ? <NewLine /> : char}
          </span>
        );
      })}
    </span>
  );
});

function NewLine() {
  return (
    <>
      <span className="opacity-50">↵</span>
      {"\n"}
    </>
  );
}

/** Splits after each run of whitespace, keeping every character. */
function splitWords(text: string) {
  let start = 0;
  return (text.match(/\S*\s+|\S+/g) ?? []).map((word) => {
    const item = { word, start };
    start += word.length;
    return item;
  });
}

function placeCaret(
  container: HTMLElement | null,
  caret: HTMLElement | null,
  position: number
): HTMLElement | null {
  const letter = container?.querySelector<HTMLElement>(
    `[data-index="${position}"]`
  );
  if (!caret || !letter) return null;

  const { offsetLeft: x, offsetTop: y, offsetHeight: height } = letter;
  caret.style.height = `${height}px`;
  // Block and underline carets take the letter's size.
  caret.style.setProperty("--letter-w", `${letter.offsetWidth}px`);
  caret.style.setProperty("--letter-h", `${height}px`);
  caret.style.transform = `translate(${Math.max(x - 1, 0)}px, ${y}px)`;
  return letter;
}

function keepInView(container: HTMLElement, letter: HTMLElement) {
  const { offsetTop: y, offsetHeight: height } = letter;
  // Keep the next line in view too, so you can read ahead.
  const lineBelow = y + height * 2.5;
  if (y < container.scrollTop) container.scrollTop = y;
  else if (lineBelow > container.scrollTop + container.clientHeight) {
    container.scrollTop = lineBelow - container.clientHeight;
  }
}
