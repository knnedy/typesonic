import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Volume2, VolumeX, Maximize, Minimize } from "lucide-react";
import SettingsPanel from "@/features/settings/settings-panel";
import HistoryPanel from "@/features/history/history-panel";
import {
  updateSettings,
  useSettings,
} from "@/features/settings/settings-store";
import { hiddenWhen } from "@/features/typing-test/focus-mode";
import { useSession } from "@/features/typing-test/session-store";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function TypingTestHeader({
  fullscreen,
  onToggleFullscreen,
}: {
  fullscreen: boolean;
  onToggleFullscreen: () => void;
}) {
  const { soundEnabled, focusMode } = useSettings();
  const running = useSession((s) => s.session?.status === "running");

  return (
    <CardHeader
      className={`flex flex-row items-center justify-between pb-2 ${hiddenWhen(
        focusMode && running
      )}`}>
      <div>
        <CardTitle>Speed Typing Test</CardTitle>
        <CardDescription>Test your typing speed and accuracy</CardDescription>
      </div>
      <div className="flex gap-2">
        <SettingsPanel />
        <HistoryPanel />

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                className="text-foreground"
                onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
                aria-label={soundEnabled ? "Disable sound" : "Enable sound"}
              />
            }>
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4" />
            )}
          </TooltipTrigger>
          <TooltipContent>{soundEnabled ? "Mute" : "Unmute"}</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                onClick={onToggleFullscreen}
                aria-label={
                  fullscreen ? "Exit fullscreen" : "Enter fullscreen"
                }
                className="text-foreground transition-all duration-200 hover:scale-105"
              />
            }>
            {fullscreen ? (
              <Minimize className="h-4 w-4" />
            ) : (
              <Maximize className="h-4 w-4" />
            )}
          </TooltipTrigger>
          <TooltipContent>
            {fullscreen ? "Minimize" : "Maximize"}
          </TooltipContent>
        </Tooltip>
      </div>
    </CardHeader>
  );
}
