import { memo } from "react";
import { cn } from "@/lib/utils";

type PromptTextProps = {
  text: string;
  input: string;
  /** When off, typed characters look the same whether right or wrong. */
  showMistakes: boolean;
};

export const PromptText = memo(function PromptText({
  text,
  input,
  showMistakes,
}: PromptTextProps) {
  return (
    <p className="max-h-[400px] overflow-auto whitespace-pre-wrap">
      {[...text].map((char, index) => {
        const typed = index < input.length;
        const wrong = typed && showMistakes && input[index] !== char;
        return (
          <span
            key={index}
            className={cn(
              "text-gray-400 transition-colors duration-150",
              typed && "font-medium text-primary",
              wrong && "bg-red-100 text-red-500 dark:bg-red-900/30",
              index === input.length &&
                "animate-pulse border-b-2 border-primary motion-reduce:animate-none"
            )}>
            {char === "\n" ? "↵\n" : char}
          </span>
        );
      })}
    </p>
  );
});
