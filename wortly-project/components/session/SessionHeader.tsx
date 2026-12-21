// Session header: close button, round progress with the running Wursti, streak, and the word menu (moved verbatim from app/page.tsx).
import { useContext, type Dispatch, type SetStateAction } from "react";
import { X, MoreHorizontal, BookOpen, Brain, Check, RefreshCw } from "lucide-react";
import { sessionProgressLabel } from "@/lib/labels";
import { Progress } from "@/components/ui/progress";
import { Char, StreakFire } from "@/components/pixel-fx";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import type { Mode, Status } from "@/app/types";
import { LocaleContext, localizeNode } from "@/lib/localize";
import type { sessionRounds } from "@/lib/rounds";
import type { useMascotState } from "@/hooks/use-mascot";

export type SessionHeaderProps = {
  mascot: ReturnType<typeof useMascotState>;
  rounds: ReturnType<typeof sessionRounds>;
  sessionOpen: boolean;
  setSessionOpen: Dispatch<SetStateAction<boolean>>;
  mode: Mode;
  animations: boolean;
  resolved: Mode;
  questionStatus: Status;
  moveCurrentWordTo: (nextStatus: "learning" | "needs" | "known") => void;
  resetSession: () => void;
};

export function SessionHeader({ mascot, rounds, sessionOpen, setSessionOpen, mode, animations, resolved, questionStatus, moveCurrentWordTo, resetSession }: SessionHeaderProps) {
  const { charRun, cheer, streak, streakBroke } = mascot;
  const { inRounds, roundNumber, roundCount, roundProgress, roundCompleted, roundTotal } = rounds;
  const locale = useContext(LocaleContext);
  return localizeNode((
    <div className="session-header">
      {sessionOpen && (
        <button
          type="button"
          className="session-close"
          aria-label="Close session"
          onClick={() => setSessionOpen(false)}
        >
          <X size={20} strokeWidth={2.6} />
        </button>
      )}
      <div className="session-progress-label">
        <span className="sr-only">{sessionProgressLabel[mode]}</span>
        {inRounds && <span className="sr-only">{`Round ${roundNumber} of ${roundCount}`}</span>}
        <div className="progress-run">
          <Progress value={roundProgress} />
          {animations && (
            <span
              className="char-slot"
              style={{ left: `clamp(11px, ${roundProgress}%, calc(100% - 11px))` }}
            >
              <Char pose={charRun ? "run" : "idle"} hopKey={cheer} />
            </span>
          )}
        </div>
        <div className="session-progress-actions">
          {resolved !== "learn" && <StreakFire streak={streak} broke={streakBroke} />}
          <strong>
            <span key={roundCompleted} className="tick">{roundCompleted}</span> / {roundTotal}
          </strong>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="practice-word-menu-trigger"
                aria-label="Practice actions"
              >
                <MoreHorizontal size={18} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="practice-word-menu"
            >
              <DropdownMenuLabel>Move word to</DropdownMenuLabel>
              <DropdownMenuItem
                disabled={questionStatus === "learning"}
                onSelect={() => moveCurrentWordTo("learning")}
              >
                <BookOpen /> Learning
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={questionStatus === "needs"}
                onSelect={() => moveCurrentWordTo("needs")}
              >
                <Brain /> Needs practice
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={questionStatus === "known"}
                onSelect={() => moveCurrentWordTo("known")}
              >
                <Check /> Known
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={resetSession}>
                <RefreshCw /> Reset session
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      </div>
  ), locale);
}
