import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useDragControls, useReducedMotion, type PanInfo } from "motion/react";
import * as m from "motion/react-m";
import {
  MdArrowOutward,
  MdDownload,
  MdContentCopy,
  MdCheck,
  MdClose,
  MdFlashOn,
  MdSwapHoriz,
} from "react-icons/md";
import { useInViewport } from "./hooks/useInViewport";
import { copyTextToClipboard } from "./utils/domHelpers";
import { HeroMode, onPortfolioEvent, PORTFOLIO_EVENTS } from "./utils/portfolioEvents";
import "./styles/Landing.css";

interface LandingProps {
  mode: HeroMode;
  onModeChange: (mode: HeroMode) => void;
}

const recruiterBlurbText = `SOURABH AWASEKAR
Applied AI & Product Systems Engineer
Current: Lead, Data & Analytics (+ AI Data Products) at amber
Location: Pune, India (Open to Remote / Select Relocation)
Education: BITS Pilani (5+ YOE)

Target Roles:
• Applied AI Engineer
• Forward Deployed Engineer (FDE)
• AI Product Systems Engineer
• Lead, Data & Analytics

Key Verified Impact:
• amber Ocean: Agentic text-to-SQL harness with custom MCP & semantic layer over Redshift (<$100 / 15k sessions, 3,000+ queries).
• amber Prism: Multi-channel LLM transcript platform (100+ DAU, 30% to 90% audit coverage, real-time deal-risk alerts).
• Warehouse & BI Scaling: Saved $40k+/yr migrating 120 seats to self-hosted Apache Superset; trimmed 2 Redshift nodes (-$600/mo).
• Frontier AI Alignment: 100+ multimodal prompt evaluations & RLHF annotations for MMMU benchmark at Turing.

Core Tech Stack:
• Applied AI & Agents: Custom MCP Servers, Semantic Layers, Production RAG, Claude & OpenAI APIs, Ollama, RLHF & Evals (MMMU)
• Languages & Systems: Python (Certified), TypeScript, SQL (Certified), Next.js, React, Node.js, C++17 (JUCE DSP)
• Data Platforms & BI: AWS Redshift, Apache Superset (Self-Hosted), PostgreSQL, Snowflake, BigQuery, Metabase, Tableau
• Cloud & MLOps: AWS (S3, EC2, Lambda, DMS), Docker, Jenkins Pipelines, n8n Automation, PostHog

Contact & Links:
• Email: work@awasekar.com
• Portfolio: https://awasekar.com
• LinkedIn: https://www.linkedin.com/in/awasekar/
• GitHub: https://github.com/antrang
• Canonical Resume: https://awasekar.com/Awasekar_Sourabh_Resume_2026.pdf`;

const HERO_STORY_COPY: Record<HeroMode, string> = {
  systems:
    "Shipping grounded AI systems, semantic layers, and production data platforms @ amber.",
  dsp: "After hours: building C++17 / JUCE 8 audio plugins, Web Audio ML tools, and producing music.",
};

const PHOTO_AVAILABILITY_COPY: Record<HeroMode, string> = {
  systems: "Open to Applied AI and FDE roles",
  dsp: "18+ client-side audio ML tools & 5 C++17 VST3/AU plugins",
};

const PROOF_ITEMS = [
  {
    id: "yoe",
    metric: "5+ YOE",
    label: "Applied AI, Data & Product",
    receipt:
      "Progression across real-time gaming telemetry (Junglee), SaaS billing/IAM (5X), RLHF alignment (Turing), and production AI harnesses (amber).",
  },
  {
    id: "ocean-cost",
    metric: "<$100 / 15k",
    label: "User sessions on amber Ocean AI",
    receipt:
      "Constrained text-to-SQL through a centralized semantic layer and schema-validated MCP server over Redshift, slashing token burn by 65% across 3,000+ queries.",
  },
  {
    id: "superset",
    metric: "$40k+/yr",
    label: "Saved via Superset migration (120 seats)",
    receipt:
      "Migrated 120 BI seats to self-hosted Apache Superset and pruned 2 Redshift nodes (-$600/mo) with zero reporting downtime.",
  },
  {
    id: "bits",
    metric: "BITS Pilani",
    label: "BE Chem + MSc Chem + Finance",
    receipt:
      "Dual degree in Chemical Engineering & Chemistry with a Finance minor — quantitative modeling, hard constraints, and systems-level problem solving.",
  },
] as const;

const Landing = ({ mode, onModeChange }: LandingProps) => {
  const [copied, setCopied] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [activeProofId, setActiveProofId] = useState<string | null>(null);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const dragControls = useDragControls();
  const { ref: sectionRef, isInView } = useInViewport<HTMLElement>({ initialInView: true });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 768px)");
    const syncViewport = () => setIsMobileViewport(mq.matches);
    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => mq.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    await copyTextToClipboard(recruiterBlurbText);
    setCopied(true);
    timeoutRef.current = setTimeout(() => setCopied(false), 2400);
  }, []);

  useEffect(() => {
    const offOpenBrief = onPortfolioEvent(PORTFOLIO_EVENTS.OPEN_BRIEF, () => setShowDrawer(true));
    const offCopySummary = onPortfolioEvent(PORTFOLIO_EVENTS.COPY_SUMMARY, () => {
      void handleCopy();
    });
    return () => {
      offOpenBrief();
      offCopySummary();
    };
  }, [handleCopy]);

  useEffect(() => {
    if (!showDrawer) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowDrawer(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDrawer]);

  const handleDrawerDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 320) {
      setShowDrawer(false);
    }
  };

  const activeProof = PROOF_ITEMS.find((p) => p.id === activeProofId) || null;

  return (
    <section
      className="landing-section"
      id="landingDiv"
      ref={sectionRef}
      data-paused={!isInView ? "true" : "false"}
    >
      <div className="landing-container section-container">
        {/* Status bar & Recruiter Fast-Action */}
        <div className="landing-top-bar">
          <button
            type="button"
            className={`landing-status-badge ${mode === "dsp" ? "is-dsp" : ""}`}
            onClick={() => onModeChange(mode === "systems" ? "dsp" : "systems")}
            aria-pressed={mode === "dsp"}
            aria-label="Toggle between Systems mode and After Hours DSP mode"
            data-cursor="disable"
          >
            <span className="status-ping" />
            <span className="status-text">
              {mode === "systems"
                ? "Leading Data Intelligence @ amber"
                : "After Hours · PlectrumLabs & antrang DSP"}
            </span>
            <MdSwapHoriz className="status-swap-icon" aria-hidden="true" />
          </button>

          <div className="recruiter-quick-actions">
            <button
              type="button"
              onClick={handleCopy}
              className="btn-recruiter-pill"
              aria-label="Copy 60-second recruiter summary"
              data-cursor="disable"
            >
              {copied ? <MdCheck className="icon-success" /> : <MdContentCopy />}
              <span>{copied ? "Copied Summary" : "Copy Recruiter Summary"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDrawer(true)}
              className="btn-recruiter-details"
              aria-label="Open recruiter executive brief"
              data-cursor="disable"
            >
              <MdFlashOn />
              <span>Executive Brief</span>
            </button>
          </div>
        </div>

        <div className="landing-hero-grid">
          <div className="landing-content">
            <h1 className="landing-headline">
              <span className="landing-name">
                Sourabh <span className="landing-name-accent">Awasekar</span>
              </span>
              <span className="landing-title">Applied AI and Systems Engineer</span>
            </h1>

            <p className="landing-tagline">
              Building production text-to-SQL agents, semantic layers, and full-stack data products.
            </p>

            <div className="hero-story-note" aria-live="polite">
              <span className="story-note-dot" />
              <span className="story-note-slot">
                <span className="story-note-sizer" aria-hidden="true">
                  {HERO_STORY_COPY.systems}
                </span>
                <span className="story-note-sizer" aria-hidden="true">
                  {HERO_STORY_COPY.dsp}
                </span>
                <AnimatePresence mode="wait">
                  <m.span
                    key={mode}
                    className="story-note-active"
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {HERO_STORY_COPY[mode]}
                  </m.span>
                </AnimatePresence>
              </span>
            </div>

            <div className="landing-cta-group">
              <a
                href="/Awasekar_Sourabh_Resume_2026.pdf"
                className="btn-primary"
                target="_blank"
                rel="noreferrer"
                download="Awasekar_Sourabh_Resume_2026.pdf"
                data-cursor="disable"
                data-umami-event="Resume Download"
                data-umami-event-location="Hero Section"
              >
                <MdDownload />
                <span>Resume (PDF)</span>
              </a>

              <a href="#work" className="btn-secondary" data-cursor="disable">
                <span>Explore Systems</span>
                <MdArrowOutward />
              </a>

              <a href="mailto:work@awasekar.com" className="btn-ghost" data-cursor="disable">
                <span>Get in Touch</span>
              </a>
            </div>
          </div>

          <div className="landing-photo-wrapper">
            <div className={`landing-photo-card ${mode === "dsp" ? "is-dsp-mode" : ""}`}>
              <div className="landing-photo-frame">
                <img
                  src="/Sourabh_Awasekar_Picture.webp"
                  alt="Sourabh Awasekar, Applied AI Engineer"
                  width={300}
                  height={300}
                  className="landing-photo"
                  loading="eager"
                  decoding="async"
                />
                {mode === "dsp" && (
                  <div className="photo-dsp-meter" aria-hidden="true">
                    <span className="dsp-bar dsp-bar-1" />
                    <span className="dsp-bar dsp-bar-2" />
                    <span className="dsp-bar dsp-bar-3" />
                    <span className="dsp-bar dsp-bar-4" />
                    <span className="dsp-bar dsp-bar-5" />
                    <span className="dsp-label">DSP // 48kHz</span>
                  </div>
                )}
              </div>

              <div className="photo-caption">
                <div className="photo-caption-bar">
                  <span className="photo-tag">
                    {mode === "systems" ? "Pune, India · @amber" : "antrang // PlectrumLabs"}
                  </span>

                  <div className="photo-mode-switch" role="group" aria-label="Identity Mode">
                    <button
                      type="button"
                      className={`mode-switch-btn ${mode === "systems" ? "is-active" : ""}`}
                      onClick={() => onModeChange("systems")}
                      aria-pressed={mode === "systems"}
                      data-cursor="disable"
                    >
                      {mode === "systems" && (
                        <m.span
                          layoutId="hero-mode-pill"
                          className="mode-switch-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span>Systems</span>
                    </button>
                    <button
                      type="button"
                      className={`mode-switch-btn ${mode === "dsp" ? "is-active" : ""}`}
                      onClick={() => onModeChange("dsp")}
                      aria-pressed={mode === "dsp"}
                      data-cursor="disable"
                    >
                      {mode === "dsp" && (
                        <m.span
                          layoutId="hero-mode-pill"
                          className="mode-switch-pill"
                          transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span>DSP</span>
                    </button>
                  </div>
                </div>

                <div className="photo-availability-slot">
                  <span className="photo-availability photo-availability-sizer" aria-hidden="true">
                    {PHOTO_AVAILABILITY_COPY.systems}
                  </span>
                  <span className="photo-availability photo-availability-sizer" aria-hidden="true">
                    {PHOTO_AVAILABILITY_COPY.dsp}
                  </span>
                  <AnimatePresence mode="wait">
                    <m.span
                      key={mode}
                      className="photo-availability photo-availability-active"
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {PHOTO_AVAILABILITY_COPY[mode]}
                    </m.span>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Executive Proof Bar with click-to-inspect micro-receipts */}
        <div className="proof-bar-wrap">
          <div className="proof-bar">
            {PROOF_ITEMS.map((item) => {
              const isOpen = activeProofId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`proof-item ${isOpen ? "is-expanded" : ""}`}
                  onClick={() => setActiveProofId((prev) => (prev === item.id ? null : item.id))}
                  aria-expanded={isOpen}
                  data-cursor="disable"
                >
                  <div className="proof-metric num">{item.metric}</div>
                  <div className="proof-label">{item.label}</div>
                  <span className="proof-cue">{isOpen ? "Hide receipt" : "Inspect"}</span>
                </button>
              );
            })}
          </div>

          <div className="proof-receipt-slot" aria-live="polite">
            {PROOF_ITEMS.map((item) => (
              <div key={item.id} className="proof-receipt proof-receipt-sizer" aria-hidden="true">
                <span className="proof-receipt-tag num">{item.metric}</span>
                <p className="proof-receipt-text">{item.receipt}</p>
              </div>
            ))}

            <AnimatePresence mode="wait">
              {activeProof ? (
                <m.div
                  key={activeProof.id}
                  className="proof-receipt proof-receipt-active"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -3 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="proof-receipt-tag num">{activeProof.metric}</span>
                  <p className="proof-receipt-text">{activeProof.receipt}</p>
                </m.div>
              ) : (
                <m.div
                  key="idle"
                  className="proof-receipt proof-receipt-idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                >
                  <span className="proof-receipt-idle-text">
                    Select any metric above to inspect the engineering receipt
                  </span>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Modal / Mobile Swipeable Bottom Sheet for Recruiter Executive Brief (portaled above page stacking contexts) */}
        {typeof document !== "undefined" &&
          createPortal(
            <AnimatePresence>
              {showDrawer && (
                <m.div
                  className="recruiter-drawer-overlay"
                  onClick={() => setShowDrawer(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <m.div
                    className="recruiter-drawer-card"
                    onClick={(e) => e.stopPropagation()}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="brief-title"
                    drag={isMobileViewport && !shouldReduceMotion ? "y" : false}
                    dragControls={dragControls}
                    dragListener={false}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0.06, bottom: 0.45 }}
                    onDragEnd={handleDrawerDragEnd}
                    initial={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : isMobileViewport
                          ? { y: "100%", opacity: 0.9 }
                          : { scale: 0.96, opacity: 0 }
                    }
                    animate={
                      shouldReduceMotion
                        ? { opacity: 1 }
                        : isMobileViewport
                          ? { y: 0, opacity: 1 }
                          : { scale: 1, opacity: 1 }
                    }
                    exit={
                      shouldReduceMotion
                        ? { opacity: 0 }
                        : isMobileViewport
                          ? { y: "100%", opacity: 0.85 }
                          : { scale: 0.96, opacity: 0 }
                    }
                    transition={{
                      duration: isMobileViewport ? 0.28 : 0.22,
                      ease: isMobileViewport ? [0.32, 0.72, 0, 1] : [0.16, 1, 0.3, 1],
                    }}
                  >
                    <div
                      className="drawer-drag-zone"
                      onPointerDown={(e) => {
                        if (isMobileViewport && !shouldReduceMotion) {
                          dragControls.start(e);
                        }
                      }}
                    >
                      <span className="drawer-drag-handle" aria-hidden="true" />
                      <div className="drawer-header">
                        <div className="drawer-title-wrap">
                          <MdFlashOn className="drawer-icon" />
                          <h3 id="brief-title" className="drawer-title">
                            Recruiter Fast-Track <span className="text-accent">Summary</span>
                          </h3>
                        </div>
                        <button
                          type="button"
                          className="drawer-close-btn"
                          onClick={() => setShowDrawer(false)}
                          aria-label="Close brief"
                          data-cursor="disable"
                        >
                          <MdClose />
                        </button>
                      </div>
                    </div>

                    <div className="drawer-body">
                      <div className="drawer-grid">
                        <div className="drawer-col-primary">
                          <div className="drawer-roles">
                            <span className="drawer-subhead">Target Roles</span>
                            <div className="drawer-pills">
                              <span className="drawer-pill">Applied AI Engineer</span>
                              <span className="drawer-pill">Forward Deployed Engineer (FDE)</span>
                              <span className="drawer-pill">AI Product Systems Engineer</span>
                              <span className="drawer-pill">Lead, Data &amp; Analytics</span>
                            </div>
                          </div>

                          <div className="drawer-meta-list">
                            <div className="drawer-meta-item">
                              <span className="meta-term">Location:</span>
                              <span className="meta-detail">Pune, India (Open to Remote &amp; Select Relocation)</span>
                            </div>
                            <div className="drawer-meta-item">
                              <span className="meta-term">Current:</span>
                              <span className="meta-detail">Lead, Data &amp; Analytics (+ AI Data Products), amber</span>
                            </div>
                            <div className="drawer-meta-item">
                              <span className="meta-term">Alma Mater:</span>
                              <span className="meta-detail">BITS Pilani (BE Chemical + MSc Chemistry + Minor in Finance)</span>
                            </div>
                          </div>

                          <div className="drawer-impact-list">
                            <span className="drawer-subhead">Verified Production Impact</span>
                            <ul className="drawer-bullets">
                              <li>
                                <strong>amber Ocean:</strong> Agentic text-to-SQL harness at &lt;$100 / 15k sessions
                              </li>
                              <li>
                                <strong>amber Prism:</strong> Multi-channel LLM transcript platform (100+ DAU)
                              </li>
                              <li>
                                <strong>Infra &amp; Efficiency:</strong> Saved $40k+/yr migrating 120 seats to Superset
                              </li>
                            </ul>
                          </div>
                        </div>

                        <div className="drawer-col-secondary">
                          <div className="drawer-stack-list">
                            <span className="drawer-subhead">Core Tech Stack</span>
                            <div className="drawer-stack-grid">
                              <div className="drawer-stack-item">
                                <span className="stack-cat-title">Applied AI &amp; Agents:</span>
                                <span className="stack-cat-skills">
                                  Custom MCP, Semantic Layers, Production RAG, Claude &amp; OpenAI APIs, Ollama, RLHF
                                </span>
                              </div>
                              <div className="drawer-stack-item">
                                <span className="stack-cat-title">Languages &amp; Systems:</span>
                                <span className="stack-cat-skills">
                                  Python (Certified), TypeScript, SQL (Certified), Next.js, React, Node.js, C++17 (JUCE)
                                </span>
                              </div>
                              <div className="drawer-stack-item">
                                <span className="stack-cat-title">Data Platforms &amp; BI:</span>
                                <span className="stack-cat-skills">
                                  AWS Redshift, Apache Superset, PostgreSQL, Snowflake, BigQuery, Metabase, Tableau
                                </span>
                              </div>
                              <div className="drawer-stack-item">
                                <span className="stack-cat-title">Cloud &amp; MLOps:</span>
                                <span className="stack-cat-skills">
                                  AWS (S3, EC2, Lambda, DMS), Docker, Jenkins Pipelines, n8n, PostHog
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="drawer-actions">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="btn-primary drawer-btn"
                        data-cursor="disable"
                        data-umami-event="Copy 60s Summary"
                      >
                        {copied ? <MdCheck /> : <MdContentCopy />}
                        <span>{copied ? "Copied to Clipboard!" : "Copy 60s Summary"}</span>
                      </button>

                      <a
                        href="/Awasekar_Sourabh_Resume_2026.pdf"
                        className="btn-secondary drawer-btn"
                        target="_blank"
                        rel="noreferrer"
                        download="Awasekar_Sourabh_Resume_2026.pdf"
                        data-cursor="disable"
                        data-umami-event="Resume Download"
                        data-umami-event-location="Executive Summary Drawer"
                      >
                        <MdDownload />
                        <span>Download Resume PDF</span>
                      </a>
                    </div>
                  </m.div>
                </m.div>
              )}
            </AnimatePresence>,
            document.body
          )}
      </div>
    </section>
  );
};

export default Landing;
