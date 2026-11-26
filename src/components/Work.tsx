import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { MdArrowOutward } from "react-icons/md";
import { useInViewport } from "./hooks/useInViewport";
import OceanTraceLab from "./labs/OceanTraceLab";
import PlectrumDspLab from "./labs/PlectrumDspLab";
import PrismRefractLab from "./labs/PrismRefractLab";
import RadarSonarHud from "./labs/RadarSonarHud";
import "./styles/Work.css";

interface ProjectImage {
  label: string;
  src: string;
  host: string;
  icon?: string;
}

interface Project {
  id: string;
  title: string;
  tag: string;
  category: "ai" | "audio";
  role: string;
  tagline: string;
  solution: string;
  metrics: string[];
  tech: string[];
  images?: ProjectImage[];
  link?: string;
  tradeoff?: string;
}

const allProjects: Project[] = [
  {
    id: "amber-ocean",
    title: "amber Ocean",
    tag: "Agentic AI Analytics",
    category: "ai",
    role: "Architect & Lead Builder, amber",
    tagline: "Agentic analytics harness with semantic layer and custom MCP server over Redshift",
    solution:
      "Architected an autonomous analytics harness pairing amber's centralized semantic layer and schema-constrained MCP server with multi-model routing.",
    metrics: [
      "<$100 per 15k sessions",
      "80% cut in SQL backlog",
      "3,000+ queries (<$30 compute)",
    ],
    tech: ["Claude / Gemini APIs", "Python", "Semantic Layer", "Custom MCP", "AWS Redshift", "PostgreSQL"],
    images: [
      {
        label: "amber Ocean Dashboard",
        src: "/images/ocean.webp",
        host: "ocean.amberstudent.com",
      },
    ],
    link: "https://amberstudent.com",
    tradeoff:
      "Constrained agent execution through a centralized semantic layer rather than open prompt-to-SQL, eliminating join hallucinations and slashing token cost by 65%.",
  },
  {
    id: "amber-prism",
    title: "amber Prism",
    tag: "Transcript Intelligence & NLP",
    category: "ai",
    role: "Architect & Builder, amber",
    tagline: "Multi-channel transcript intelligence platform and real-time deal risk tracking",
    solution:
      "Ingests omni-channel customer conversations (calls, WhatsApp, email) to extract objections, audit sales quality, and surface at-risk deals.",
    metrics: [
      "100+ daily active users",
      "30% to 90% audit coverage",
      "Real-time pipeline risk alerts",
    ],
    tech: ["Claude API", "Python", "NLP Intent Vectors", "n8n Webhooks", "PostgreSQL"],
    images: [
      {
        label: "amber Prism Architecture",
        src: "/images/prism.webp",
        host: "prism.amberstudent.com",
      },
    ],
    link: "https://amberstudent.com",
    tradeoff:
      "Multi-stage structured prompt extraction and vector intent clustering rather than monolithic context passing, ensuring precision on deal-risk indicators.",
  },
  {
    id: "amber-radar",
    title: "amber Radar",
    tag: "Commercial B2B Market SaaS",
    category: "ai",
    role: "Product & ML Lead, amber",
    tagline: "Client-facing predictive market intelligence for demand, supply, and dynamic pricing",
    solution:
      "Engineered a commercial SaaS product combining daily automated ELT scrapers, Scikit-Learn predictive modeling, and an interactive Next.js application.",
    metrics: [
      "$30k ARR generated",
      "50+ UK property groups",
      "Research cut: weeks to <1 min",
    ],
    tech: ["Next.js", "TypeScript", "Scikit-Learn", "Python", "Automated ELT", "AWS Redshift"],
    images: [
      {
        label: "amber Radar Intelligence",
        src: "/images/radar.webp",
        host: "radar.amberstudent.com",
      },
    ],
    link: "https://radar.amberstudent.com",
    tradeoff:
      "Decoupled scrapers and ML scoring from client queries via S3 staging and pre-aggregated warehouse views, ensuring sub-second dashboard rendering.",
  },
  {
    id: "plectrum",
    title: "PlectrumLabs & Plectrum Live",
    tag: "Audio Systems & Desktop DSP",
    category: "audio",
    role: "Founder & Systems Engineer",
    tagline: "Client-side ML audio tools and 5 native C++17/JUCE 8 desktop DSP plugins",
    solution:
      "Built a dual-tier audio stack: an in-browser studio running client-side AI tools (stem separation, mastering, chord detection) paired with 5 native C++ desktop plugins for zero-latency studio work.",
    metrics: [
      "18+ browser audio tools",
      "5 native desktop products (AU/VST3)",
      "Sub-millisecond local DSP",
    ],
    tech: ["Next.js", "C++17 / JUCE 8", "ONNX Runtime Web", "TensorFlow.js", "Web Audio API"],
    images: [
      {
        label: "PlectrumLabs",
        src: "/images/plectrumlabs.webp",
        host: "plectrumlabs.com",
        icon: "/images/plectrum-labs-logo.webp",
      },
      {
        label: "Plectrum Live",
        src: "/images/plectrumlive.webp",
        host: "live.plectrumlabs.com",
        icon: "/images/plectrum-live-logo.webp",
      },
    ],
    link: "https://plectrumlabs.com",
    tradeoff:
      "Executed ML inference client-side via ONNX Runtime Web rather than server endpoints, achieving $0 compute cost with sub-millisecond local response.",
  },
];

const FlagshipCard = ({ project }: { project: Project }) => {
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const shouldReduceMotion = useReducedMotion();
  const { ref, isInView } = useInViewport<HTMLElement>({ rootMargin: "140px 0px" });

  const images = project.images || [];
  const currentImg = images[activeImgIdx];

  return (
    <m.article
      ref={ref}
      layout={!shouldReduceMotion}
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="flagship-card"
      id={project.id}
      data-paused={!isInView ? "true" : "false"}
    >
      {/* Background Creative Animation: Pure Ocean Swell */}
      {project.id === "amber-ocean" && (
        <div className="ocean-wave-container" aria-hidden="true">
          <div className="ocean-ambient-tide" />
          <div className="ocean-svg-wrap">
            <svg className="ocean-wave-svg" viewBox="0 0 1440 320" preserveAspectRatio="none">
              <defs>
                <linearGradient id="oceanBackGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.22" />
                  <stop offset="60%" stopColor="var(--color-accent)" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="var(--color-paper)" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="oceanFrontGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.30" />
                  <stop offset="40%" stopColor="var(--color-accent)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--color-paper)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                className="wave-layer wave-layer-back"
                fill="url(#oceanBackGrad)"
                d="M0,160 C320,80 480,240 800,140 C1120,40 1280,200 1440,120 L1440,320 L0,320 Z"
              />
              <path
                className="wave-layer wave-layer-front"
                fill="url(#oceanFrontGrad)"
                d="M0,192 C240,110 400,270 720,160 C1040,50 1200,230 1440,140 L1440,320 L0,320 Z"
              />
            </svg>
          </div>
        </div>
      )}

      {/* Card Content Column */}
      <div className="flagship-content">
        <div className="flagship-top">
          <div className="project-tag-wrap">
            <span className="project-tag">{project.tag}</span>
            {project.id === "plectrum" && (
              <div className="audio-equalizer-badge" title="Real-time Audio DSP Engine" aria-label="Audio DSP Active">
                <span className="eq-bar eq-bar-1" />
                <span className="eq-bar eq-bar-2" />
                <span className="eq-bar eq-bar-3" />
                <span className="eq-bar eq-bar-4" />
                <span className="eq-bar eq-bar-5" />
              </div>
            )}
          </div>
          <span className="project-role">{project.role}</span>
        </div>

        <h3 className="project-title">
          {project.id === "plectrum" ? (
            <a href={`#${project.id}`} className="project-title-link project-title-dual">
              <span className="brand-entity">
                <img
                  src="/images/plectrum-labs-logo.webp"
                  alt="PlectrumLabs"
                  width={22}
                  height={22}
                  className="brand-badge-inline"
                />
                <span>PlectrumLabs</span>
              </span>
              <span className="brand-ampersand">&amp;</span>
              <span className="brand-entity">
                <img
                  src="/images/plectrum-live-logo.webp"
                  alt="Plectrum Live"
                  width={22}
                  height={22}
                  className="brand-badge-inline"
                />
                <span>Plectrum Live</span>
              </span>
            </a>
          ) : (
            <a href={`#${project.id}`} className="project-title-link">
              {project.title}
            </a>
          )}
        </h3>
        <p className="project-tagline">{project.tagline}</p>

        {/* Compact Scannable Stat Pills Row */}
        <div className="metric-pills-row" aria-label="Verified Impact Metrics">
          {project.metrics.map((metric, i) => (
            <div className="metric-pill" key={i}>
              <span className="pill-dot" />
              <span className="num">{metric}</span>
            </div>
          ))}
        </div>

        {/* Streamlined Architecture & Trade-Off Box */}
        <div className="project-summary-box">
          <div className="summary-line">
            <span className="summary-label">Architecture</span>
            <p className="summary-text">{project.solution}</p>
          </div>
          {project.tradeoff && (
            <div className="summary-line summary-tradeoff">
              <span className="summary-label">Trade-off</span>
              <p className="summary-text">{project.tradeoff}</p>
            </div>
          )}
        </div>

        {/* Interactive Mini-Lab */}
        {project.id === "amber-ocean" && <OceanTraceLab />}
        {project.id === "amber-prism" && <PrismRefractLab />}
        {project.id === "plectrum" && <PlectrumDspLab isInView={isInView} />}

        <div className="project-footer">
          <div className="tech-chip-list">
            {project.tech.map((t, i) => (
              <span className="tech-chip" key={i}>
                {t}
              </span>
            ))}
          </div>

          {project.link && (
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="project-link-btn"
              data-cursor="disable"
            >
              <span>Inspect</span>
              <MdArrowOutward />
            </a>
          )}
        </div>
      </div>

      {/* Media Column */}
      <div className="flagship-media">
        {currentImg && (
          <div className="browser-mockup">
            <div className="browser-bar">
              <div className="browser-dots">
                <span className="dot dot-red" />
                <span className="dot dot-yellow" />
                <span className="dot dot-green" />
              </div>
              <div className="browser-address">{currentImg.host}</div>

              {images.length > 1 && (
                <div className="browser-switcher">
                  {images.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      className={`switch-tab ${activeImgIdx === idx ? "switch-tab-active" : ""}`}
                      onClick={() => setActiveImgIdx(idx)}
                      data-cursor="disable"
                    >
                      {img.icon && (
                        <img
                          src={img.icon}
                          alt=""
                          width={14}
                          height={14}
                          className="switch-tab-icon"
                        />
                      )}
                      <span>{img.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="browser-body">
              <AnimatePresence mode="wait">
                <m.img
                  key={currentImg.src}
                  src={currentImg.src}
                  alt={`${project.title}, ${currentImg.label}`}
                  width={800}
                  height={500}
                  loading="lazy"
                  decoding="async"
                  className="media-img"
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                />
              </AnimatePresence>

              {project.id === "amber-radar" && <RadarSonarHud paused={!isInView} />}

              {project.id === "amber-prism" && (
                <div className="prism-ambient-overlay" aria-hidden="true">
                  <div className="prism-light-sweep" />
                  <div className="prism-caustic-pulse" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </m.article>
  );
};

const FILTER_TABS = [
  { id: "all", label: `All Flagships (${allProjects.length})` },
  { id: "ai", label: "Applied AI (3)" },
  { id: "audio", label: "Audio DSP (1)" },
] as const;

type WorkFilter = (typeof FILTER_TABS)[number]["id"];

const Work = () => {
  const [selectedFilter, setSelectedFilter] = useState<WorkFilter>("all");

  const filteredProjects =
    selectedFilter === "all"
      ? allProjects
      : allProjects.filter((p) => p.category === selectedFilter);

  return (
    <section className="work-section" id="work">
      <div className="section-container">
        <div className="work-header">
          <div className="work-title-wrap">
            <h2 className="work-title">
              Shipped Systems &amp; <span className="text-accent">Production AI</span>
            </h2>
            <p className="work-subtitle">
              Production AI systems, commercial data products, and native audio software running in the wild.
            </p>
          </div>

          <div className="filter-tabs" role="tablist" aria-label="Project Categories">
            {FILTER_TABS.map((tab) => {
              const isActive = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`filter-tab ${isActive ? "filter-tab-active" : ""}`}
                  onClick={() => setSelectedFilter(tab.id)}
                  data-cursor="disable"
                >
                  {isActive && (
                    <m.span
                      layoutId="work-filter-pill"
                      className="filter-tab-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    />
                  )}
                  <span className="filter-tab-label">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flagship-grid">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <FlagshipCard project={project} key={project.id} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Work;
