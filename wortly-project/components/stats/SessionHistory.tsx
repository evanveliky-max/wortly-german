// Session history screen: past sessions and their charts (moved from app/page.tsx).
import { SessionHistoryEntry } from "@/app/types";
import { useContext, useState } from "react";
import { LocaleContext, localizeNode } from "@/lib/localize";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { AccuracyChart } from "@/components/stats/AccuracyChart";
import { ActivityChart } from "@/components/stats/ActivityChart";
import { sessionModeName, historyListName } from "@/lib/labels";

export function SessionHistory({ history, onBack }: { history: SessionHistoryEntry[]; onBack: () => void }) {
  const locale = useContext(LocaleContext);
  const [visibleCount, setVisibleCount] = useState(5);
  const answered = history
    .filter((entry) => entry.score.attempts > 0)
    .sort((a, b) => Date.parse(a.updatedAt) - Date.parse(b.updatedAt));
  const answerCount = answered.reduce((sum, entry) => sum + entry.score.attempts, 0);
  const correctCount = answered.reduce((sum, entry) => sum + entry.score.correct, 0);
  const accuracy = answerCount
    ? Math.round(answered.reduce((sum, entry) => sum + entry.score.accuracySum, 0) / answerCount * 100)
    : null;
  const accuracyPoints = answered.slice(-10).map((entry, index) => ({
    session: index + 1,
    accuracy: Math.round(entry.score.accuracySum / entry.score.attempts * 100),
  }));
  const activity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return {
      key: date.toDateString(),
      day: new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : "en-US", { weekday: "short" }).format(date),
      sessions: 0,
    };
  });
  const days = new Map(activity.map((day) => [day.key, day]));
  history.forEach((entry) => {
    const day = days.get(new Date(entry.updatedAt).toDateString());
    if (day) day.sessions += 1;
  });
  return localizeNode((
    <section className="session-history" aria-label="Session history">
      <Button variant="ghost" className="session-history-back" onClick={onBack}>
        <ArrowLeft size={16} /> Word bank
      </Button>
      <div className="session-history-heading">
        <div>
          <span className="eyebrow">Over time</span>
          <h2>Session history</h2>
        </div>
        <span>{history.length} {history.length === 1 ? "session" : "sessions"}</span>
      </div>
      {history.length ? (
        <>
          <div className="history-overview" aria-label="Session totals">
            <div><strong>{history.length}</strong><span>Sessions</span></div>
            <div><strong>{answerCount}</strong><span>Answers</span></div>
            <div><strong>{correctCount}</strong><span>Correct</span></div>
            <div><strong>{accuracy === null ? "—" : `${accuracy}%`}</strong><span>Accuracy</span></div>
          </div>
          <div className="history-charts">
            <section className="history-chart">
              <h3>Accuracy trend</h3>
              {accuracyPoints.length > 0 && <p>Last {accuracyPoints.length} answered {accuracyPoints.length === 1 ? "session" : "sessions"}, oldest to newest</p>}
              {accuracyPoints.length ? (
                <AccuracyChart points={accuracyPoints} />
              ) : <div className="history-chart-empty">Answers will appear here after your first quiz.</div>}
            </section>
            <section className="history-chart">
              <h3>Practice activity</h3>
              <p>Sessions updated in the last 7 days</p>
              <ActivityChart days={activity} />
            </section>
          </div>
          <h3 className="history-records-heading">Sessions</h3>
          <ol className="session-history-list">
            {history.slice(0, visibleCount).map((entry) => {
              const accuracy = entry.score.attempts
                ? Math.round((entry.score.accuracySum / entry.score.attempts) * 100)
                : null;
              const complete = entry.completed >= entry.total;
              return (
                <li key={entry.id} className="session-history-item">
                  <div className="session-history-item-heading">
                    <div>
                      <strong>{sessionModeName[entry.mode]}</strong>
                      <span>{complete ? "Finished" : "Partial"}</span>
                    </div>
                    <time dateTime={entry.updatedAt}>
                      {new Intl.DateTimeFormat(locale === "uk" ? "uk-UA" : "en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(entry.updatedAt))}
                    </time>
                  </div>
                  <div className="session-history-context">
                    <span>Category: {entry.topic}</span>
                    <span>Practice list: {historyListName(entry)}</span>
                  </div>
                  <div className="session-history-results">
                    <span>{entry.completed}/{entry.total} {entry.mode === "learn" ? "sorted" : "words"}</span>
                    {entry.mode !== "learn" && (
                      <>
                        <span>{entry.score.attempts} answered</span>
                        <span>{entry.score.correct} correct</span>
                        <span>{entry.score.withErrors} with mistakes</span>
                        <strong>{accuracy === null ? "—" : `${accuracy}%`} accuracy</strong>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          {visibleCount < history.length && (
            <Button variant="outline" onClick={() => setVisibleCount((count) => count + 5)}>
              Show older sessions
            </Button>
          )}
        </>
      ) : (
        <p>Your sessions will appear here once you start practicing.</p>
      )}
    </section>
  ), locale);
}
