// Pinned footer of the session window. SessionFooter is a portal: its children render in the footer element,
// so they are not inside [data-result] (see AGENTS.md).
import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

export const SessionFooterContext = createContext<HTMLElement | null>(null);
// In the focused session window, action buttons render into the fixed footer at the bottom.
export function SessionFooter({ children }: { children: React.ReactNode }) {
  const el = useContext(SessionFooterContext);
  return el ? createPortal(children, el) : <>{children}</>;
}
