// Handlers that stay the same function from render to render and always run the newest version, so a memo()
// component that receives them is not drawn again for nothing.
import { useRef, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Handlers = Record<string, (...args: any[]) => any>;

/** Give it the same names on every render. Not for functions called while rendering. */
export function useStableHandlers<H extends Handlers>(handlers: H): H {
  const latest = useRef(handlers);
  latest.current = handlers;
  const [stable] = useState(
    () => Object.fromEntries(Object.keys(handlers).map((name) => [name, (...args: unknown[]) => latest.current[name](...args)])) as H,
  );
  return stable;
}
