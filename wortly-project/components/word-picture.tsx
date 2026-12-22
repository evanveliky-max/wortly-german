import { createContext, useContext } from "react";
import { WORD_EMOJI } from "@/app/word-emoji";

// Own photos by word id (loaded from `wortly-img-v1-<id>` keys in hooks/use-stored-data.ts).
// null: word pictures are turned off (WORD_PICTURES_ENABLED in app/config.ts), nothing is drawn.
export const PictureContext = createContext<Record<string, string> | null>({});

// The picture for a word: the user's own photo first, then the built-in emoji, else nothing.
// Decorative only (the word itself is the label) and never animated (mascot rules in AGENTS.md).
export function WordPicture({
  wordId,
  size = "md",
  className = "",
}: {
  wordId: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const photos = useContext(PictureContext);
  if (!photos) return null;
  const photo = photos[wordId];
  const emoji = WORD_EMOJI[wordId];
  if (!photo && !emoji) return null;
  return (
    <span
      className={`word-picture word-picture-${size}${photo ? " has-photo" : ""}${className ? ` ${className}` : ""}`}
      aria-hidden="true"
      data-word-picture={photo ? "photo" : "emoji"}
    >
      {photo ? <img src={photo} alt="" decoding="async" draggable={false} /> : emoji}
    </span>
  );
}
