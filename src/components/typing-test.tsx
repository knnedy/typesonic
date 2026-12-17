"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import Confetti from "react-confetti";
import { Card } from "@/components/ui/card";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useSettings } from "@/features/settings/settings-store";
import { THEMES } from "@/features/themes/themes";
import { useSession } from "@/features/typing-test/session-store";
import { removeLegacyData } from "@/lib/storage";
import { cn } from "@/lib/utils";
import TypingTestContent from "./typing-test-content";
import TypingTestFooter from "./typing-test-footer";
import TypingTestHeader from "./typing-test-header";

export default function TypingTest() {
  const theme = useSettings((s) => s.theme);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => removeLegacyData(), []);

  useEffect(() => {
    if (!fullscreen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        setFullscreen(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEscape);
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
              onToggleFullscreen={() => setFullscreen((on) => !on)}
            />
            <TypingTestContent fullscreen={fullscreen} />
            <TypingTestFooter />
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
