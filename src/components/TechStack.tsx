import { useState } from "react";
import * as m from "motion/react-m";
import { MdWorkspacePremium, MdArrowOutward } from "react-icons/md";
import "./styles/TechStack.css";

type SystemId = "all" | "ocean" | "prism" | "radar" | "plectrum";

interface SkillItem {
  name: string;
  note: string;
  systems?: Exclude<SystemId, "all">[];
}

interface SkillCategory {
  title: string;
  tag: string;
  skills: SkillItem[];
}

const SYSTEM_FILTERS: { id: SystemId; label: string }[] = [
  { id: "all", label: "All Stack" },
  { id: "ocean", label: "amber Ocean" },
  { id: "prism", label: "amber Prism" },
  { id: "radar", label: "amber Radar" },
  { id: "plectrum", label: "PlectrumLabs" },
];

const skillCategories: SkillCategory[] = [
  {
    title: "Applied AI & Agentic Systems",
    tag: "LLMs & HARNESSES",
    skills: [
      { name: "Ollama", note: "Local & Private LLM inference", systems: ["prism"] },
      { name: "Custom MCP Servers", note: "Model Context Protocol tools", systems: ["ocean"] },
      { name: "Semantic Layers", note: "Central metric definitions", systems: ["ocean"] },
      { name: "Claude & Gemini APIs", note: "Structured extraction & analysis", systems: ["ocean", "prism"] },
      { name: "RAG & Vector Retrieval", note: "Injection-guarded retrieval", systems: ["ocean", "prism"] },
      { name: "RLHF & Model Evals", note: "MMMU benchmark annotations", systems: ["ocean", "prism"] },
      { name: "n8n Workflow Triggers", note: "Multi-channel automated alerts", systems: ["prism"] },
      { name: "Token Optimization", note: "<$100 / 15k user sessions", systems: ["ocean", "prism"] },
    ],
  },
  {
    title: "Languages & Core Systems",
    tag: "SOFTWARE & CODE",
    skills: [
      { name: "Python", note: "Pandas, Scikit-Learn, SQLAlchemy", systems: ["ocean", "prism", "radar"] },
      { name: "TypeScript", note: "Strict type-safe applications", systems: ["radar", "plectrum"] },
      { name: "SQL (Certified)", note: "Advanced query tuning & ELT", systems: ["ocean", "radar"] },
      { name: "C++17", note: "JUCE 8 native desktop DSP", systems: ["plectrum"] },
      { name: "Next.js 15/16", note: "App Router, SSR, Turbopack", systems: ["radar", "plectrum"] },
      { name: "React 18/19", note: "Modern state & leaf rendering", systems: ["radar", "plectrum"] },
      { name: "Node.js", note: "Streaming & RESTful APIs", systems: ["ocean", "prism", "plectrum"] },
      { name: "Web Audio & ONNX", note: "Client-side ML inference", systems: ["plectrum"] },
    ],
  },
  {
    title: "Data Warehousing & BI",
    tag: "DATA PLATFORMS",
    skills: [
      { name: "AWS Redshift", note: "Node downsizing (-2 nodes, -$600/mo)", systems: ["ocean", "radar"] },
      { name: "Apache Superset", note: "Self-hosted, $40k+/yr saved (120 seats)", systems: ["ocean"] },
      { name: "Snowflake", note: "Warehouse modeling & transforms" },
      { name: "PostgreSQL", note: "Production relational data", systems: ["ocean", "prism", "radar"] },
      { name: "Google BigQuery", note: "Serverless analytical queries" },
      { name: "Metabase", note: "Query caching & operational dashboards" },
      { name: "Tableau", note: "Enterprise BI & conversion funnels" },
      { name: "Looker Studio", note: "Cross-functional team visibility" },
    ],
  },
  {
    title: "Cloud, MLOps & Delivery",
    tag: "INFRASTRUCTURE",
    skills: [
      { name: "AWS S3 & ECR", note: "Artifact & asset storage pipelines", systems: ["radar", "prism"] },
      { name: "AWS EC2 & Lambda", note: "Compute instances & serverless triggers", systems: ["ocean", "prism", "radar"] },
      { name: "AWS DMS", note: "Database migration & query tuning" },
      { name: "Docker", note: "Containerized deployments", systems: ["ocean", "prism", "radar"] },
      { name: "Jenkins", note: "Automated daily scraper pipelines", systems: ["radar"] },
      { name: "Vercel", note: "Edge hosting & deployment", systems: ["plectrum", "radar"] },
      { name: "Supabase", note: "Auth, database & edge functions", systems: ["plectrum"] },
      { name: "PostHog & Sentry", note: "Consent-gated telemetry & error tracking", systems: ["plectrum", "radar"] },
    ],
  },
];

interface Certification {
  title: string;
  issuer: string;
  url: string;
}

const certifications: Certification[] = [
  {
    title: "AI Agents Fundamentals",
    issuer: "Hugging Face",
    url: "/certificates/ai-agents-fundamentals-huggingface.png",
  },
  {
    title: "Machine Learning",
    issuer: "Cutshort",
    url: "https://cutshort.io/certificate/107824",
  },
  {
    title: "Applied Data Science I: Scientific Computing & Python (with honors)",
    issuer: "WorldQuant University • Credly",
    url: "https://www.credly.com/badges/2315b781-f7ee-4e2b-af6d-666ef81d9a91",
  },
  {
    title: "Applied Data Science II: Machine Learning & Statistical Analysis (with honors)",
    issuer: "WorldQuant University • Credly",
    url: "https://www.credly.com/badges/7051fb57-3b02-40e4-b142-d9cd9ab76c27",
  },
  {
    title: "Big Data Analytics",
    issuer: "Programming Hub",
    url: "https://storage.googleapis.com/programminghub/certificate%2F1621792894661.pdf",
  },
  {
    title: "SQL (SoloLearn)",
    issuer: "SoloLearn",
    url: "https://www.sololearn.com/Certificate/CT-6FPN0BCJ/pdf",
  },
  {
    title: "SQL (Programming Hub)",
    issuer: "Programming Hub",
    url: "https://storage.googleapis.com/programminghub/certificate%2F1619888362677.pdf",
  },
  {
    title: "Python 3",
    issuer: "Programming Hub",
    url: "https://storage.googleapis.com/programminghub/certificate%2F1618586556710.pdf",
  },
];

const TechStack = () => {
  const [selectedSystem, setSelectedSystem] = useState<SystemId>("all");

  return (
    <section className="techstack-section" id="stack">
      <div className="section-container">
        <span id="techstack" className="sr-only" aria-hidden="true" />
        <span id="skills" className="sr-only" aria-hidden="true" />

        <div className="techstack-header">
          <div className="techstack-title-wrap">
            <h2 className="techstack-title">
              Technical Stack &amp; <span className="text-accent">Credentials</span>
            </h2>
            <p className="techstack-subtitle">
              Languages, AI harnesses, warehouses, and infrastructure I ship with. Filter by product to see what powers each build.
            </p>
          </div>

          <div className="stack-system-tabs" role="tablist" aria-label="Highlight skills by system">
            {SYSTEM_FILTERS.map((sys) => {
              const isActive = selectedSystem === sys.id;
              return (
                <button
                  key={sys.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`stack-system-btn ${isActive ? "is-active" : ""}`}
                  onClick={() => setSelectedSystem(sys.id)}
                  data-cursor="disable"
                >
                  {isActive && (
                    <m.span
                      layoutId="stack-system-pill"
                      className="stack-system-pill"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    />
                  )}
                  <span>{sys.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="techstack-grid">
          {skillCategories.map((cat, idx) => (
            <div className="tech-category-card" key={idx}>
              <div className="cat-top">
                <span className="cat-tag">{cat.tag}</span>
                <h4 className="cat-title">{cat.title}</h4>
              </div>

              <div className="cat-skills-list">
                {cat.skills.map((skill, sIdx) => {
                  const isFiltering = selectedSystem !== "all";
                  const isMatch =
                    isFiltering && skill.systems?.includes(selectedSystem);
                  const stateClass = !isFiltering
                    ? ""
                    : isMatch
                      ? "is-system-match"
                      : "is-system-dimmed";

                  return (
                    <div className={`cat-skill-item ${stateClass}`} key={sIdx}>
                      <div className="skill-name-row">
                        <span className="skill-item-name">{skill.name}</span>
                        <span className="skill-item-note">{skill.note}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Certifications Strip */}
        <div className="certifications-box">
          <div className="cert-header">
            <div className="cert-header-left">
              <MdWorkspacePremium className="cert-icon" />
              <span className="cert-title">Verified Certifications &amp; Honors</span>
            </div>
            <span className="cert-count-badge">8 Credentials</span>
          </div>

          <div className="cert-grid">
            {certifications.map((cert, idx) => (
              <a
                key={idx}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="cert-item cert-link"
                data-cursor="disable"
                aria-label={`Verify ${cert.title} certificate on ${cert.issuer} (opens in new tab)`}
              >
                <span className="cert-bullet">◈</span>
                <div className="cert-info">
                  <span className="cert-text">{cert.title}</span>
                  <span className="cert-issuer">{cert.issuer}</span>
                </div>
                <MdArrowOutward className="cert-arrow" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
