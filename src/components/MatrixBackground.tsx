import { useEffect, useRef } from "react";
import "./styles/MatrixBackground.css";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  tier: "far" | "near";
}

interface ArcSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface ActiveDischarge {
  cx: number;
  cy: number;
  radius: number;
  startTime: number;
  duration: number;
  segments: ArcSegment[];
  branchSegments: ArcSegment[];
}

function buildDisplacedArcSegments(
  points: { x: number; y: number }[],
  displacement = 7
): ArcSegment[] {
  const segments: ArcSegment[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    let sub: { x: number; y: number }[] = [points[i], points[i + 1]];

    // Two subtle midpoint subdivisions once per discharge so arcs stay crisp without strobing
    for (let depth = 0; depth < 2; depth++) {
      const next: { x: number; y: number }[] = [sub[0]];
      const spread = displacement / (depth + 1);
      for (let j = 0; j < sub.length - 1; j++) {
        const a = sub[j];
        const b = sub[j + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const offset = (Math.random() - 0.5) * 2 * spread;
        next.push({
          x: (a.x + b.x) * 0.5 + nx * offset,
          y: (a.y + b.y) * 0.5 + ny * offset,
        });
        next.push(b);
      }
      sub = next;
    }

    for (let k = 0; k < sub.length - 1; k++) {
      segments.push({
        x1: sub[k].x,
        y1: sub[k].y,
        x2: sub[k + 1].x,
        y2: sub[k + 1].y,
      });
    }
  }

  return segments;
}

const MatrixBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const minParticles = isCoarsePointer ? 24 : 44;
    const maxParticles = isCoarsePointer ? 32 : 84;
    const densityDivisor = isCoarsePointer ? 14 : 16;
    const particleCount = Math.max(
      minParticles,
      Math.min(Math.floor(Math.min(w, 1400) / densityDivisor), maxParticles)
    );
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const isNear = i % 3 === 0;
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: prefersReducedMotion
          ? 0
          : isNear
            ? (Math.random() - 0.36) * 0.24
            : (Math.random() - 0.42) * 0.13,
        vy: prefersReducedMotion
          ? 0
          : isNear
            ? 0.18 + Math.random() * 0.2
            : 0.08 + Math.random() * 0.12,
        size: isNear ? 1.25 + Math.random() * 0.75 : 0.7 + Math.random() * 0.5,
        alpha: isNear ? 0.28 + Math.random() * 0.18 : 0.15 + Math.random() * 0.12,
        tier: isNear ? "near" : "far",
      });
    }

    let mouseX = -9999;
    let mouseY = -9999;
    let animationFrameId: number | null = null;
    let isPaused = document.hidden;
    let lastRenderTime = performance.now();

    // Constellation micro-arc schedule (every ~1.8-3.8 seconds; quick initial pulse)
    let activeDischarge: ActiveDischarge | null = null;
    let nextFlashAt = performance.now() + 700 + Math.random() * 800;

    const spawnDischarge = (now: number) => {
      if (particles.length < 3) return;
      const seedIdx = Math.floor(Math.random() * particles.length);
      const seed = particles[seedIdx];
      const maxSearchRadiusSq = 245 * 245;

      // Chain up to 6 nearby particles for the primary constellation arc
      const chain: Particle[] = [seed];
      const used = new Set<number>([seedIdx]);

      for (let step = 0; step < 5; step++) {
        const last = chain[chain.length - 1];
        let bestIdx = -1;
        let bestDistSq = maxSearchRadiusSq;

        for (let i = 0; i < particles.length; i++) {
          if (used.has(i)) continue;
          const p = particles[i];
          const dx = p.x - last.x;
          const dy = p.y - last.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > 360 && dSq < bestDistSq) {
            bestDistSq = dSq;
            bestIdx = i;
          }
        }

        if (bestIdx === -1) break;
        used.add(bestIdx);
        chain.push(particles[bestIdx]);
      }

      if (chain.length < 2) return;

      // Optional secondary fork branching off a midpoint node
      const branchChain: Particle[] = [];
      if (chain.length >= 3) {
        const forkAnchor = chain[Math.floor(chain.length / 2)];
        let branchTarget: Particle | null = null;
        let bestBranchDistSq = maxSearchRadiusSq;

        for (let i = 0; i < particles.length; i++) {
          if (used.has(i)) continue;
          const p = particles[i];
          const dx = p.x - forkAnchor.x;
          const dy = p.y - forkAnchor.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > 400 && dSq < bestBranchDistSq) {
            bestBranchDistSq = dSq;
            branchTarget = particles[i];
          }
        }

        if (branchTarget) {
          branchChain.push(forkAnchor, branchTarget);
        }
      }

      let cx = 0;
      let cy = 0;
      for (const p of chain) {
        cx += p.x;
        cy += p.y;
      }
      cx /= chain.length;
      cy /= chain.length;

      activeDischarge = {
        cx,
        cy,
        radius: 260,
        startTime: now,
        duration: 620,
        segments: buildDisplacedArcSegments(chain, 7.5),
        branchSegments: branchChain.length >= 2 ? buildDisplacedArcSegments(branchChain, 5.5) : [],
      };
    };

    const drawFrame = (now: number, advance: boolean) => {
      ctx.clearRect(0, 0, w, h);

      let dischargeIntensity = 0;
      if (advance && !prefersReducedMotion) {
        if (!activeDischarge && now >= nextFlashAt) {
          spawnDischarge(now);
          nextFlashAt = now + 1800 + Math.random() * 2000;
        }
        if (activeDischarge) {
          const elapsed = now - activeDischarge.startTime;
          if (elapsed >= activeDischarge.duration) {
            activeDischarge = null;
          } else {
            const p = elapsed / activeDischarge.duration;
            dischargeIntensity = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.75);
          }
        }
      }

      // Soft localized cloud bloom during discharge (never full-screen strobe)
      if (activeDischarge && dischargeIntensity > 0.01) {
        const { cx, cy, radius } = activeDischarge;
        const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        bloom.addColorStop(0, `rgba(45, 212, 191, ${0.13 * dischargeIntensity})`);
        bloom.addColorStop(0.45, `rgba(148, 163, 184, ${0.045 * dischargeIntensity})`);
        bloom.addColorStop(1, "rgba(45, 212, 191, 0)");
        ctx.fillStyle = bloom;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      }

      // Cursor spotlight directly inside canvas
      if (!isCoarsePointer && mouseX > -500 && mouseY > -500) {
        const grad = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 280);
        grad.addColorStop(0, "rgba(45, 212, 191, 0.09)");
        grad.addColorStop(0.5, "rgba(45, 212, 191, 0.025)");
        grad.addColorStop(1, "rgba(45, 212, 191, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(Math.max(0, mouseX - 280), Math.max(0, mouseY - 280), 560, 560);
      }

      const count = particles.length;
      const maxConnectDistSq = isCoarsePointer ? 8100 : 11025;
      const maxConnectDist = isCoarsePointer ? 90 : 105;
      const dischargeRadiusSq = activeDischarge ? activeDischarge.radius * activeDischarge.radius : 0;

      for (let i = 0; i < count; i++) {
        const p = particles[i];

        if (advance) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;
        }

        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const isNearCursor = !isCoarsePointer && dx * dx + dy * dy < 19600;

        let chargeBoost = 0;
        if (activeDischarge && dischargeIntensity > 0.01) {
          const cdx = p.x - activeDischarge.cx;
          const cdy = p.y - activeDischarge.cy;
          const cDistSq = cdx * cdx + cdy * cdy;
          if (cDistSq < dischargeRadiusSq) {
            chargeBoost = (1 - Math.sqrt(cDistSq) / activeDischarge.radius) * dischargeIntensity;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + chargeBoost * 0.6, 0, Math.PI * 2);
        if (isNearCursor || chargeBoost > 0.1) {
          ctx.fillStyle = `rgba(45, 212, 191, ${Math.min(0.95, p.alpha + 0.38 + chargeBoost * 0.5)})`;
        } else {
          ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
        }
        ctx.fill();

        for (let j = i + 1; j < count; j++) {
          const p2 = particles[j];
          const pdx = p.x - p2.x;
          const pdy = p.y - p2.y;
          const pdistSq = pdx * pdx + pdy * pdy;
          if (pdistSq < maxConnectDistSq) {
            const dist = Math.sqrt(pdistSq);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(45, 212, 191, ${(1 - dist / maxConnectDist) * 0.11})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // Draw primary charged arc with soft outer halo + crisp ice-teal core (zero shadowBlur cost)
      if (activeDischarge && dischargeIntensity > 0.02 && activeDischarge.segments.length > 0) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();
        for (const seg of activeDischarge.segments) {
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
        }
        ctx.strokeStyle = `rgba(45, 212, 191, ${0.24 * dischargeIntensity})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.strokeStyle = `rgba(167, 243, 208, ${0.9 * dischargeIntensity})`;
        ctx.lineWidth = 1.15;
        ctx.stroke();

        if (activeDischarge.branchSegments.length > 0) {
          ctx.beginPath();
          for (const seg of activeDischarge.branchSegments) {
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
          }
          ctx.strokeStyle = `rgba(153, 246, 228, ${0.42 * dischargeIntensity})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
        ctx.restore();
      }
    };

    const minFrameMs = isCoarsePointer ? 32 : 0; // ~30fps cap on coarse mobile pointers

    const renderLoop = (now: number) => {
      if (isPaused || prefersReducedMotion) {
        animationFrameId = null;
        return;
      }

      if (minFrameMs === 0 || now - lastRenderTime >= minFrameMs) {
        lastRenderTime = now;
        drawFrame(now, true);
      }

      animationFrameId = requestAnimationFrame(renderLoop);
    };

    drawFrame(performance.now(), false);

    if (!prefersReducedMotion && !isPaused) {
      animationFrameId = requestAnimationFrame(renderLoop);
    }

    const handleResize = () => {
      resizeCanvas();
      if (prefersReducedMotion) {
        drawFrame(performance.now(), false);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleVisibilityChange = () => {
      isPaused = document.hidden;
      if (isPaused) {
        activeDischarge = null;
        if (animationFrameId !== null) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = null;
        }
      } else if (!prefersReducedMotion && animationFrameId === null) {
        lastRenderTime = performance.now();
        nextFlashAt = lastRenderTime + 900 + Math.random() * 900;
        animationFrameId = requestAnimationFrame(renderLoop);
      }
    };

    window.addEventListener("resize", handleResize, { passive: true });
    if (!isCoarsePointer) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      if (!isCoarsePointer) {
        window.removeEventListener("mousemove", handleMouseMove);
      }
    };
  }, []);

  return (
    <div className="matrix-bg" aria-hidden="true">
      <canvas ref={canvasRef} className="matrix-canvas" />
    </div>
  );
};

export default MatrixBackground;
