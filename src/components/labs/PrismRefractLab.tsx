import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import "./../styles/labs.css";

interface SignalSample {
  channel: string;
  excerpt: string;
  intent: string;
  audit: string;
  alert: string;
}

const SAMPLES: SignalSample[] = [
  {
    channel: "Call #4821",
    excerpt: "\"Deposit due Friday feels tight before visa clears...\"",
    intent: "Objection: Visa Timing",
    audit: "QA 92%",
    alert: "Risk Alert -> Slack",
  },
  {
    channel: "WhatsApp",
    excerpt: "\"Found a competitor studio £25/wk cheaper near UCL\"",
    intent: "Price Sensitivity",
    audit: "QA 89%",
    alert: "Price Match Trigger",
  },
];

const PrismRefractLab = () => {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const current = SAMPLES[sampleIdx];

  const handleTrigger = () => {
    setSampleIdx((prev) => (prev + 1) % SAMPLES.length);
    setPulseKey((prev) => prev + 1);
  };

  return (
    <div className="lab-box lab-prism" aria-label="amber Prism transcript refraction demo">
      <div className="lab-header-row">
        <span className="lab-title">Signal Refraction</span>
        <button
          type="button"
          className="lab-action-btn"
          onClick={handleTrigger}
          data-cursor="disable"
        >
          Refract Next Signal
        </button>
      </div>

      <AnimatePresence mode="wait">
        <m.div
          key={sampleIdx}
          className="prism-lab-body"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="prism-input-line">
            <span className="prism-ch-tag">{current.channel}</span>
            <span className="prism-excerpt">{current.excerpt}</span>
          </div>

          <div className="prism-beam-track" aria-hidden="true">
            <span key={pulseKey} className="prism-beam-pulse" />
          </div>

          <div className="prism-chips-row">
            <span className="prism-out-chip">{current.intent}</span>
            <span className="prism-out-chip is-emerald">{current.audit}</span>
            <span className="prism-out-chip is-sky">{current.alert}</span>
          </div>
        </m.div>
      </AnimatePresence>
    </div>
  );
};

export default PrismRefractLab;
