/**
 * Scroll Reveal Engine
 * High-performance IntersectionObserver + MutationObserver scroll orchestrator.
 * Strictly respects prefers-reduced-motion and avoids permanent will-change promotion.
 */

const REVEAL_SELECTORS = [
  ".reveal-on-scroll",
  ".work-header",
  ".tech-category-card",
  ".career-header",
  ".career-layout",
  ".commit-header",
  ".commit-kpi-grid",
  ".commit-heatmap-card",
  ".certifications-box",
  ".advisory-card",
  ".recruiter-card",
].join(", ");

export function initScrollFX(): () => void {
  if (typeof window === "undefined") return () => {};

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initialTargets = document.querySelectorAll<HTMLElement>(REVEAL_SELECTORS);

  if (prefersReducedMotion) {
    initialTargets.forEach((el) => {
      el.classList.add("is-visible");
    });
    return () => {};
  }

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
  );

  const observeElement = (el: HTMLElement) => {
    if (el.classList.contains("is-observed")) return;
    el.classList.add("reveal-on-scroll", "is-observed");
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      el.classList.add("is-visible");
    } else {
      revealObserver.observe(el);
    }
  };

  initialTargets.forEach(observeElement);

  const mutationObserver = new MutationObserver(() => {
    const unobserved = document.querySelectorAll<HTMLElement>(
      `${REVEAL_SELECTORS}`
    );
    unobserved.forEach((el) => {
      if (!el.classList.contains("is-observed")) {
        observeElement(el);
      }
    });
  });

  mutationObserver.observe(document.body, { childList: true, subtree: true });

  return () => {
    revealObserver.disconnect();
    mutationObserver.disconnect();
  };
}
