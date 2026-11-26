import { useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import { MdArrowOutward, MdCheck, MdContentCopy, MdDownload, MdEmail } from "react-icons/md";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { copyTextToClipboard } from "./utils/domHelpers";
import "./styles/Contact.css";

const COLOPHON_LINES = [
  "ELT >>> ETL",
  "Transform in warehouse > brittle staging",
  "Zero-drama pipelines > 3am PagerDuty",
] as const;

const Contact = () => {
  const [emailCopied, setEmailCopied] = useState(false);
  const [eggIdx, setEggIdx] = useState(0);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    await copyTextToClipboard("work@awasekar.com");
    setEmailCopied(true);
    copyTimerRef.current = setTimeout(() => setEmailCopied(false), 2000);
  };

  return (
    <footer className="contact-section" id="contact">
      <div className="section-container">
        <h2 className="sr-only">Contact Channels, Founder Advisory &amp; Recruiting Inquiries</h2>

        <div className="contact-grid">
          {/* Founder Advisory Callout */}
          <div className="advisory-card">
            <span className="advisory-tag">Founder Advisory</span>
            <h3 className="advisory-title">
              Data &amp; AI <span className="text-accent">Advisory</span>
            </h3>
            <p className="advisory-desc">
              Hands-on technical advisory for startups and engineering teams building data pipelines, semantic layers, and applied AI systems.
            </p>
            <div className="advisory-points">
              <div className="adv-point">◈ 0-to-1 AI product prototyping &amp; architecture</div>
              <div className="adv-point">◈ Semantic layer &amp; text-to-SQL system design</div>
              <div className="adv-point">◈ Data warehouse cost optimization &amp; ELT pipelines</div>
            </div>
            <a
              href="mailto:work@awasekar.com?subject=Founder%20Advisory%20/%20Consulting%20Inquiry"
              className="btn-primary adv-btn"
              data-cursor="disable"
            >
              <MdEmail />
              <span>Reach Out for Advisory</span>
            </a>
          </div>

          {/* Recruiter & Career Channels */}
          <div className="recruiter-card">
            <span className="advisory-tag">Engineering Roles</span>
            <h3 className="advisory-title">
              Let’s Build <span className="text-accent">Together</span>
            </h3>
            <p className="advisory-desc">
              Exploring roles in <strong>Applied AI Engineering</strong>, <strong>AI Product Engineering</strong>, and <strong>Forward-Deployed Engineering</strong>.
            </p>

            <div className="contact-links-grid">
              <div className="contact-channel contact-channel-split">
                <a
                  href="mailto:work@awasekar.com"
                  className="channel-main-link"
                  data-cursor="disable"
                  data-umami-event="Email Click"
                  data-umami-event-location="Contact Section"
                >
                  <div className="channel-icon">
                    <MdEmail />
                  </div>
                  <div className="channel-meta">
                    <span className="channel-label">Email</span>
                    <span className="channel-val">work@awasekar.com</span>
                  </div>
                </a>
                <button
                  type="button"
                  className={`channel-copy-btn ${emailCopied ? "is-copied" : ""}`}
                  onClick={handleCopyEmail}
                  aria-label={emailCopied ? "Copied email address" : "Copy work@awasekar.com"}
                  title="Copy email address"
                  data-cursor="disable"
                >
                  {emailCopied ? <MdCheck /> : <MdContentCopy />}
                </button>
              </div>

              <a
                href="https://www.linkedin.com/in/awasekar/"
                target="_blank"
                rel="noreferrer"
                className="contact-channel"
                data-cursor="disable"
                data-umami-event="Social Link Click"
                data-umami-event-platform="LinkedIn"
                data-umami-event-location="Contact Section"
              >
                <div className="channel-icon">
                  <FaLinkedin />
                </div>
                <div className="channel-meta">
                  <span className="channel-label">LinkedIn</span>
                  <span className="channel-val">in/awasekar</span>
                </div>
                <MdArrowOutward className="channel-arrow" />
              </a>

              <a
                href="https://github.com/antrang"
                target="_blank"
                rel="noreferrer"
                className="contact-channel"
                data-cursor="disable"
                data-umami-event="Social Link Click"
                data-umami-event-platform="GitHub"
                data-umami-event-location="Contact Section"
              >
                <div className="channel-icon">
                  <FaGithub />
                </div>
                <div className="channel-meta">
                  <span className="channel-label">GitHub</span>
                  <span className="channel-val">github.com/antrang</span>
                </div>
                <MdArrowOutward className="channel-arrow" />
              </a>

              <a
                href="/Awasekar_Sourabh_Resume_2026.pdf"
                className="contact-channel resume-channel"
                target="_blank"
                rel="noreferrer"
                download="Awasekar_Sourabh_Resume_2026.pdf"
                data-cursor="disable"
                data-umami-event="Resume Download"
                data-umami-event-location="Contact Section"
              >
                <div className="channel-icon">
                  <MdDownload />
                </div>
                <div className="channel-meta">
                  <span className="channel-label">Canonical Resume</span>
                  <span className="channel-val">Download PDF</span>
                </div>
                <MdArrowOutward className="channel-arrow" />
              </a>
            </div>
          </div>
        </div>

        {/* Colophon & Interactive Engineering Philosophy Toggle */}
        <div className="contact-colophon">
          <div className="colophon-left">
            <span>© {new Date().getFullYear()} Sourabh Awasekar</span>
            <span className="colophon-hairline">|</span>
            <span>Pune, India</span>
            <span className="colophon-hairline">|</span>
            <span>React 18 &amp; TypeScript</span>
          </div>

          <button
            type="button"
            className="colophon-egg-btn"
            onClick={() => setEggIdx((prev) => (prev + 1) % COLOPHON_LINES.length)}
            title="Click to cycle engineering axiom"
            data-cursor="disable"
          >
            <AnimatePresence mode="wait">
              <m.span
                key={eggIdx}
                className="colophon-egg-text"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -2 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                {COLOPHON_LINES[eggIdx]}
              </m.span>
            </AnimatePresence>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Contact;
