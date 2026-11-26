export type HeroMode = "systems" | "dsp";

export type LedCommandId =
  | "git push"
  | "git status"
  | "git blame"
  | "git diff"
  | "git merge"
  | "git stats";

export const PORTFOLIO_EVENTS = {
  OPEN_BRIEF: "portfolio:open-brief",
  COPY_SUMMARY: "portfolio:copy-summary",
  TRIGGER_LED: "portfolio:trigger-led",
} as const;

export interface PortfolioEventPayloads {
  [PORTFOLIO_EVENTS.OPEN_BRIEF]: undefined;
  [PORTFOLIO_EVENTS.COPY_SUMMARY]: undefined;
  [PORTFOLIO_EVENTS.TRIGGER_LED]: { cmdLabel: LedCommandId };
}

export function dispatchPortfolioEvent<K extends keyof PortfolioEventPayloads>(
  name: K,
  ...args: PortfolioEventPayloads[K] extends undefined ? [] : [PortfolioEventPayloads[K]]
) {
  if (typeof window === "undefined") return;
  const detail = args[0];
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function onPortfolioEvent<K extends keyof PortfolioEventPayloads>(
  name: K,
  handler: (detail: PortfolioEventPayloads[K]) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (event: Event) => {
    handler((event as CustomEvent<PortfolioEventPayloads[K]>).detail);
  };
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
}
