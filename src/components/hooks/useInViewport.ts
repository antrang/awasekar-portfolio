import { useEffect, useRef, useState } from "react";

interface UseInViewportOptions {
  rootMargin?: string;
  threshold?: number | number[];
  initialInView?: boolean;
}

const CONTENT_VISIBILITY_SELECTORS =
  ".work-section, .career-section, .commit-section, .techstack-section, .contact-section";

/**
 * Tracks whether a component is near/inside the active viewport and tab is visible.
 * Combines IntersectionObserver with contentvisibilityautostatechange on the
 * nearest content-visibility container so off-screen simulations pause automatically.
 */
export function useInViewport<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewportOptions = {}
) {
  const { rootMargin = "160px 0px", threshold = 0.01, initialInView = false } = options;
  const ref = useRef<T | null>(null);
  const [isIntersecting, setIsIntersecting] = useState(initialInView);
  const [isContentSkipped, setIsContentSkipped] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document === "undefined" ? true : !document.hidden
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const el = ref.current;
    if (!el) {
      return () => {
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      { rootMargin, threshold }
    );
    observer.observe(el);

    const cvTarget = el.closest(CONTENT_VISIBILITY_SELECTORS) ?? el;
    const handleContentVisibility = (event: Event) => {
      const skipped = (event as Event & { skipped?: boolean }).skipped;
      if (typeof skipped === "boolean") {
        setIsContentSkipped(skipped);
      }
    };
    cvTarget.addEventListener("contentvisibilityautostatechange", handleContentVisibility);

    return () => {
      observer.disconnect();
      cvTarget.removeEventListener("contentvisibilityautostatechange", handleContentVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [rootMargin, threshold]);

  return {
    ref,
    isInView: isIntersecting && !isContentSkipped && isTabVisible,
  };
}
