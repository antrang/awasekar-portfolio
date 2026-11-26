import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MdClose,
  MdContentCopy,
  MdFlashOn,
  MdGraphicEq,
  MdSearch,
  MdTerminal,
} from "react-icons/md";
import {
  dispatchPortfolioEvent,
  HeroMode,
  LedCommandId,
  PORTFOLIO_EVENTS,
} from "./utils/portfolioEvents";
import { scrollToSection as scrollToPortfolioSection } from "./utils/domHelpers";
import { PORTFOLIO_NAV_SECTIONS } from "./utils/sections";
import "./styles/CommandConsole.css";

interface CommandConsoleProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  heroMode: HeroMode;
  onToggleHeroMode: () => void;
}

interface ConsoleAction {
  id: string;
  group: string;
  label: string;
  hint: string;
  keywords: string;
  run: () => void;
}

const CommandConsole: React.FC<CommandConsoleProps> = ({
  isOpen,
  onOpen,
  onClose,
  heroMode,
  onToggleHeroMode,
}) => {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [inlineOutput, setInlineOutput] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingTarget =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          onOpen();
        }
        return;
      }

      if (!isOpen && !isTypingTarget && e.key === "/") {
        e.preventDefault();
        onOpen();
        return;
      }

      if (isOpen && e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [isOpen, onOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setActiveIdx(0);
      setInlineOutput(null);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [isOpen]);

  const jumpToSection = useCallback(
    (selector: string) => {
      scrollToPortfolioSection(selector);
      onClose();
    },
    [onClose]
  );

  const triggerLed = useCallback(
    (cmdLabel: LedCommandId) => {
      scrollToPortfolioSection("#telemetry", false);
      dispatchPortfolioEvent(PORTFOLIO_EVENTS.TRIGGER_LED, { cmdLabel });
      onClose();
    },
    [onClose]
  );

  const actions = useMemo<ConsoleAction[]>(
    () => [
      {
        id: "mode-toggle",
        group: "Identity",
        label:
          heroMode === "systems"
            ? "Switch Hero to After Hours (Audio DSP / antrang)"
            : "Switch Hero to Day Systems (Applied AI @ amber)",
        hint: "mode",
        keywords: "dsp audio music antrang systems mode toggle",
        run: () => {
          onToggleHeroMode();
          onClose();
        },
      },
      {
        id: "whoami",
        group: "Identity",
        label: "whoami --philosophy",
        hint: "stdout",
        keywords: "whoami philosophy chemeng bits pilani elt etl story",
        run: () => {
          setInlineOutput(
            "BITS Pilani -> Junglee Games -> 5X -> Turing -> leading Data & AI Products @ amber. After hours: C++17 audio DSP & antrang music. Rule #1: ELT >>> ETL."
          );
        },
      },
      {
        id: "brief-open",
        group: "Recruiter",
        label: "Open 60-Second Executive Brief",
        hint: "modal",
        keywords: "recruiter brief summary drawer executive",
        run: () => {
          dispatchPortfolioEvent(PORTFOLIO_EVENTS.OPEN_BRIEF);
          onClose();
        },
      },
      {
        id: "copy-summary",
        group: "Recruiter",
        label: "Copy 60-Second Recruiter Summary to Clipboard",
        hint: "copy",
        keywords: "copy clipboard recruiter summary resume",
        run: () => {
          dispatchPortfolioEvent(PORTFOLIO_EVENTS.COPY_SUMMARY);
          setInlineOutput("Copied canonical recruiter summary to clipboard.");
        },
      },
      ...PORTFOLIO_NAV_SECTIONS.map((sec) => ({
        id: `jump-${sec.id}`,
        group: "Navigate",
        label: sec.consoleTitle,
        hint: sec.href,
        keywords: sec.keywords,
        run: () => jumpToSection(sec.href),
      })),
      {
        id: "led-push",
        group: "LED Matrix",
        label: "$ git push  ->  GIT PUSH",
        hint: "run fx",
        keywords: "git push led commit matrix",
        run: () => triggerLed("git push"),
      },
      {
        id: "led-status",
        group: "LED Matrix",
        label: "$ git status  ->  ALL GREEN",
        hint: "run fx",
        keywords: "git status sonar radar led",
        run: () => triggerLed("git status"),
      },
      {
        id: "led-blame",
        group: "LED Matrix",
        label: "$ git blame  ->  ANTRANG",
        hint: "run fx",
        keywords: "git blame antrang decrypt led",
        run: () => triggerLed("git blame"),
      },
      {
        id: "led-diff",
        group: "LED Matrix",
        label: "$ git diff  ->  +COMMITS -0",
        hint: "run fx",
        keywords: "git diff mesh delta commits led",
        run: () => triggerLed("git diff"),
      },
      {
        id: "led-merge",
        group: "LED Matrix",
        label: "$ git merge  ->  MAINLINE",
        hint: "run fx",
        keywords: "git merge mainline matrix rain led",
        run: () => triggerLed("git merge"),
      },
      {
        id: "led-stats",
        group: "LED Matrix",
        label: "$ git stats  ->  VELOCITY",
        hint: "run fx",
        keywords: "git stats velocity equalizer led",
        run: () => triggerLed("git stats"),
      },
    ],
    [heroMode, jumpToSection, onClose, onToggleHeroMode, triggerLed]
  );

  const filteredActions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!isOpen || typeof document === "undefined") return null;

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (filteredActions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % filteredActions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + filteredActions.length) % filteredActions.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      filteredActions[activeIdx]?.run();
    }
  };

  return createPortal(
    <div
      className="console-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Systems Command Console"
    >
      <div className="console-panel" onClick={(e) => e.stopPropagation()}>
        <div className="console-input-row">
          <MdSearch className="console-search-icon" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            className="console-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a command, section, or 'whoami'..."
            aria-label="Filter console commands"
          />
          <button
            type="button"
            className="console-close-btn"
            onClick={onClose}
            aria-label="Close console"
          >
            <MdClose />
          </button>
        </div>

        {inlineOutput && (
          <div className="console-stdout" role="status">
            <span className="stdout-prefix">$ stdout</span>
            <p className="stdout-text">{inlineOutput}</p>
          </div>
        )}

        <div className="console-list" role="listbox" aria-label="Commands">
          {filteredActions.length === 0 ? (
            <div className="console-empty">
              No matching command for <code>{query}</code>. Try <code>git</code>,{" "}
              <code>whoami</code>, or <code>dsp</code>.
            </div>
          ) : (
            filteredActions.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`console-item ${isSelected ? "is-selected" : ""}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={item.run}
                >
                  <span className="console-item-icon" aria-hidden="true">
                    {item.group === "Identity" ? (
                      <MdGraphicEq />
                    ) : item.group === "Recruiter" ? (
                      item.id === "copy-summary" ? <MdContentCopy /> : <MdFlashOn />
                    ) : (
                      <MdTerminal />
                    )}
                  </span>
                  <span className="console-item-group">{item.group}</span>
                  <span className="console-item-label">{item.label}</span>
                  <span className="console-item-hint">{item.hint}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="console-footer">
          <span>↑↓ navigate</span>
          <span>↵ execute</span>
          <span>esc close</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CommandConsole;
