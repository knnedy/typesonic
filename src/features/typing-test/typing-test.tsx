"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import Confetti from "react-confetti";
import { Card } from "@/components/ui/card";
import { TooltipProvider } from "@/components/ui/tooltip";
import { contentKey } from "@/features/content/choices";
import { useCustomText } from "@/features/content/texts-store";
import { remapKey } from "@/features/layouts/layouts";
import { useSettings } from "@/features/settings/settings-store";
import { soundKeyDown } from "@/features/sounds/key-sounds";
import { THEMES } from "@/features/themes/themes";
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
import { cn } from "@/lib/utils";
import { Results } from "./results";
import TypingTestContent from "./typing-test-content";
import TypingTestFooter from "./typing-test-footer";
import TypingTestHeader from "./typing-test-header";

export default function TypingTest() {
  const theme = useSettings((s) => s.theme);
  const content = useSettings(contentKey);
  const duration = useSettings((s) => s.duration);
  const ghost = useSettings((s) => s.ghost);
  const customText = useCustomText()?.text;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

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
        else setFullscreen(false);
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

  useEffect(() => {
    if (!fullscreen) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  return (
    <TooltipProvider>
      <div
        className={cn(
          fullscreen &&
            "fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-xl"
        )}>
        <div
          className={cn(
            fullscreen &&
              "max-h-[95vh] w-full max-w-7xl overflow-auto [scrollbar-width:none]"
          )}>
          <Card
            className={cn(
              "border-2 shadow-lg transition-all duration-300",
              THEMES[theme],
              fullscreen && "border-primary/20 shadow-2xl"
            )}>
            <TypingTestHeader
              fullscreen={fullscreen}
              onToggleFullscreen={() => {
                setFullscreen((on) => !on);
                focusInput();
              }}
            />
            <TypingTestContent inputRef={inputRef} />
            <TypingTestFooter
              onNewTest={() => {
                startTest();
                focusInput();
              }}
            />
            {/* After the buttons, so Tab reaches "New test" first. */}
            <Results />
          </Card>
        </div>
      </div>
      <Celebration />
    </TooltipProvider>
  );
}

function Celebration() {
  const isNewBest = useSession((s) => s.result?.isNewBest ?? false);
  const reducedMotion = useReducedMotion();
  if (!isNewBest || reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-60">
      <Confetti
        width={window.innerWidth}
        height={window.innerHeight}
        recycle={false}
        numberOfPieces={200}
        gravity={0.15}
      />
    </div>
  );
}
