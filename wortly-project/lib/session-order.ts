// Order of a new session of the same list, so it does not repeat the previous one (owner, 2026-12-20).
// The words are shuffled, then:
// - words that were in the previous session's first round go to the end, and the other rounds move up
//   one place (words not in the previous session come first);
// - no word keeps its previous position, so the first question is never the same as last time.

export function nextSessionOrder(
  shuffled: readonly string[],
  previous: readonly string[] | null | undefined,
  roundSize: number,
): string[] {
  const ids = [...shuffled];
  if (!previous?.length || ids.length < 2) return ids;
  const prevPos = new Map(previous.map((id, index) => [id, index]));
  const size = Number.isFinite(roundSize) && roundSize > 0 ? roundSize : previous.length;
  const rounds = Math.max(1, Math.ceil(previous.length / size));
  const group = (id: string) => {
    const pos = prevPos.get(id);
    if (pos === undefined) return -1;
    return (Math.floor(pos / size) - 1 + rounds) % rounds;
  };
  // Array.prototype.sort is stable: inside a group the shuffled order stays.
  ids.sort((a, b) => group(a) - group(b));
  // Remove fixed points (a word at the same position as in the previous session).
  const fixed = ids.flatMap((id, index) => (prevPos.get(id) === index ? [index] : []));
  if (fixed.length >= 2) {
    // Rotate the words among their own positions: each lands on another word's old spot.
    const moved = fixed.map((index) => ids[index]);
    fixed.forEach((index, k) => {
      ids[index] = moved[(k + 1) % moved.length];
    });
  } else if (fixed.length === 1) {
    const i = fixed[0];
    // Swap with a neighbour that does not then sit on its own old spot (only the word at i had spot i).
    const j = i + 1 < ids.length ? i + 1 : i - 1;
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

// The order seed of a list carries how many times the list was started again: "<random>~<count>".
// Older seeds have no count (0). Smart mix uses it to rotate each word's exercise type.
export function seedCount(seed: string): number {
  const match = /~(\d+)$/.exec(seed);
  return match ? Number(match[1]) : 0;
}

export function withSeedCount(randomSeed: string, count: number): string {
  return `${randomSeed}~${count}`;
}
