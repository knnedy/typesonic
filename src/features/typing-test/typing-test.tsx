"use client";

import { useEffect, useRef } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { contentKey } from "@/features/content/choices";
import { useCustomText } from "@/features/content/texts-store";
import { remapKey } from "@/features/layouts/layouts";
import { useSettings } from "@/features/settings/settings-store";
import { soundKeyDown } from "@/features/sounds/key-sounds";
import { enterCharacter } from "@/features/typing-test/enter-text";
import {
  discardTest,
  startTest,
  stopTest,
  useSession,
} from "@/features/typing-test/session-store";
import {
  handlesOwnKeys,
  startsTyping,
} from "@/features/typing-test/typing-keys";
import { removeLegacyData } from "@/lib/storage";
import { Results } from "./results";
import TypingArea, { TestOptions } from "./typing-test-content";
import TypingTestFooter from "./typing-test-footer";

export default function TypingTest() {
  const content = useSettings(contentKey);
  const duration = useSettings((s) => s.duration);
  const ghost = useSettings((s) => s.ghost);
  const customText = useCustomText()?.text;
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const focusInput = () => inputRef.current?.focus({ preventScroll: true });

  useEffect(() => {
    removeLegacyData();
    focusInput();
  }, []);

  // Picking other texts or another length deals a fresh text.
  useEffect(() => {
    startTest();
    return discardTest;
  }, [content, duration, ghost, customText]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      const status = useSession.getState().session?.status;
      const inInput = event.target === inputRef.current;
      if (!inInput && handlesOwnKeys(event.target)) return;

      if (event.key === "Escape") {
        if (status === "running") stopTest();
        return;
      }
      const onControl = event.target !== document.body;
      if (status === "finished" || !startsTyping(event, onControl && !inInput)) {
        return;
      }
      if (!inInput) {
        // Focus moves before the browser inserts the character.
        focusInput();
        soundKeyDown(event);
      }
      const char = remapKey(useSettings.getState().keyboardLayout, event);
      if (char !== null) {
        event.preventDefault();
        enterCharacter(char);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);


  useTypingFocus();

  return (
    <TooltipProvider>
      <div className="mx-auto flex w-full max-w-5xl flex-col px-4 sm:px-8">
        <TestOptions inputRef={inputRef} />
        <TypingArea inputRef={inputRef} className="order-1 mt-[clamp(3rem,10vh,7rem)]" />
        <TypingTestFooter
          className="order-3 mt-10"
          onNewTest={() => {
            startTest();
            focusInput();
          }}
        />
        {/* After the buttons in the page, so Tab reaches "New test" first. */}
        <Results className="order-2 mt-[clamp(2rem,6vh,4rem)]" />
      </div>
    </TooltipProvider>
  );
}

/**
 * Marks the page while a test runs, so everything but the text steps back.
 * Moving the pointer brings it back until the next key.
 */
function useTypingFocus() {
  const running = useSession((s) => s.session?.status === "running");
  const focusMode = useSettings((s) => s.focusMode);

  useEffect(() => {
    const root = document.documentElement;
    if (!running || !focusMode) return;
    // Only touched when it changes: it restyles the whole page.
    const hide = () => {
      if (!("typing" in root.dataset)) root.dataset.typing = "";
    };
    const show = () => {
      if ("typing" in root.dataset) delete root.dataset.typing;
    };
    hide();
    window.addEventListener("keydown", hide);
    window.addEventListener("pointermove", show);
    return () => {
      window.removeEventListener("keydown", hide);
      window.removeEventListener("pointermove", show);
      show();
    };
  }, [running, focusMode]);
}
