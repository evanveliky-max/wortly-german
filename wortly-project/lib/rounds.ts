// Session progress and rounds of ROUND_SIZE words, worked out from the queue (moved verbatim from Home).
// A round break shows after every ROUND_SIZE answered words until the owner continues (roundAck).
import type { VocabWord } from "@/app/word-data";
import type { Mode } from "@/app/types";
import { ROUND_SIZE } from "@/app/config";

export function sessionRounds({ mode, refreshTotal, pool, queue, sessionOpen, question, roundAck }: { mode: Mode; refreshTotal: number; pool: VocabWord[]; queue: VocabWord[]; sessionOpen: boolean; question: VocabWord | undefined; roundAck: number }) {
  const sessionTotal =
    mode === "refresh" ? refreshTotal : pool.length;
  const sessionCompleted =
    mode === "refresh"
      ? Math.max(0, sessionTotal - queue.length)
      : Math.max(0, sessionTotal - queue.length);
  const sessionProgress = sessionTotal
    ? (sessionCompleted / sessionTotal) * 100
    : 0;
  const inRounds = sessionTotal > ROUND_SIZE;
  const roundBreak =
    inRounds &&
    sessionOpen &&
    Boolean(question) &&
    sessionCompleted > 0 &&
    sessionCompleted % ROUND_SIZE === 0 &&
    roundAck !== sessionCompleted;
  const roundStart = !inRounds
    ? 0
    : roundBreak
      ? sessionCompleted - ROUND_SIZE
      : Math.floor(sessionCompleted / ROUND_SIZE) * ROUND_SIZE;
  const roundTotal = inRounds
    ? Math.min(ROUND_SIZE, sessionTotal - roundStart)
    : sessionTotal;
  const roundCompleted = sessionCompleted - roundStart;
  const roundNumber = Math.floor(roundStart / ROUND_SIZE) + 1;
  const roundCount = Math.ceil(sessionTotal / ROUND_SIZE);
  const roundProgress = roundTotal ? (roundCompleted / roundTotal) * 100 : 0;
  return { sessionTotal, sessionCompleted, sessionProgress, inRounds, roundBreak, roundStart, roundTotal, roundCompleted, roundNumber, roundCount, roundProgress };
}
