import { useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import "./../styles/labs.css";

type TraceMode = "semantic" | "naive";

const OceanTraceLab = () => {
  const [mode, setMode] = useState<TraceMode>("semantic");
  const shouldReduceMotion = useReducedMotion();

  const isSemantic = mode === "semantic";

  return (
    <div className="lab-box lab-ocean" aria-label="amber Ocean execution comparison">
      <div className="lab-header-row">
        <span className="lab-title">Execution Trace</span>
        <div className="lab-segmented" role="tablist" aria-label="SQL harness mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isSemantic}
            className={`lab-seg-btn ${!isSemantic ? "is-active" : ""}`}
            onClick={() => setMode("naive")}
            data-cursor="disable"
          >
            {!isSemantic && (
              <m.span
                layoutId="ocean-trace-pill"
                className="lab-seg-pill is-warn"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              />
            )}
            <span>Raw Prompt</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSemantic}
            className={`lab-seg-btn ${isSemantic ? "is-active" : ""}`}
            onClick={() => setMode("semantic")}
            data-cursor="disable"
          >
            {isSemantic && (
              <m.span
                layoutId="ocean-trace-pill"
                className="lab-seg-pill"
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
              />
            )}
            <span>Semantic MCP</span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <m.div
          key={mode}
          className={`ocean-trace-pipeline ${isSemantic ? "is-semantic" : "is-naive"}`}
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="trace-node">
            <span className="trace-step">01 Prompt</span>
            <span className="trace-val">"Top Q3 UK booking drop?"</span>
          </div>
          <span className="trace-arrow" aria-hidden="true">-&gt;</span>
          <div className="trace-node">
            <span className="trace-step">{isSemantic ? "02 Semantic MCP" : "02 Raw Schema"}</span>
            <span className="trace-val">
              {isSemantic
                ? "Metric YAML + AST join lock"
                : "42 raw DDL tables dumped"}
            </span>
          </div>
          <span className="trace-arrow" aria-hidden="true">-&gt;</span>
          <div className="trace-node">
            <span className="trace-step">03 Redshift</span>
            <span className="trace-val num">
              {isSemantic
                ? "1,650 tok (-65%) · <$0.007"
                : "4,800 tok · JOIN hallucination"}
            </span>
          </div>
        </m.div>
      </AnimatePresence>
    </div>
  );
};

export default OceanTraceLab;
