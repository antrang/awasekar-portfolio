export function initialFX() {
  if (typeof window === "undefined") return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const selectors = [
    ".landing-top-bar",
    ".landing-headline",
    ".landing-tagline",
    ".landing-cta-group",
    ".landing-photo-card",
    ".proof-bar",
  ];

  selectors.forEach((selector, idx) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    el.style.animationDelay = `${idx * 45}ms`;
    el.classList.add("fx-fade-in-up");
  });
}
