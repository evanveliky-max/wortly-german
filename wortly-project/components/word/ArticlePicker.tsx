// der / die / das buttons in Recall and Noun forms (moved from app/page.tsx).
import { Article } from "@/app/word-data";
import { genderClass } from "@/lib/words";

export function ArticlePicker({
  value,
  set,
  checked,
  answer,
  shake = false,
}: {
  value: Article | "";
  set: (a: Article) => void;
  checked: boolean;
  answer: Article;
  shake?: boolean;
}) {
  return (
    <div className={`article-picker${shake ? " shake" : ""}`}>
      {(["der", "die", "das"] as Article[]).map((a) => (
        <button
          type="button"
          disabled={checked}
          key={a}
          onClick={() => set(a)}
          className={`${genderClass[a]} ${checked ? (a === answer ? "right" : a === value ? "wrong" : "dim") : a === value ? "picked" : ""}`}
        >
          {a}
        </button>
      ))}
    </div>
  );
}
