import { useState } from "react";
import "./../styles/labs.css";

const MARKET_PINGS = [
  { city: "London Z1", metric: "+14.2% YoY Demand", latency: "0.4s cache" },
  { city: "Manchester", metric: "97.8% Bed Occ.", latency: "0.3s cache" },
  { city: "Edinburgh", metric: "+£18/wk Index", latency: "0.5s cache" },
] as const;

const RadarSonarHud = ({ paused }: { paused: boolean }) => {
  const [pingIdx, setPingIdx] = useState(0);
  const current = MARKET_PINGS[pingIdx];

  return (
    <button
      type="button"
      className={`radar-corner-hud ${paused ? "is-paused" : ""}`}
      onClick={() => setPingIdx((prev) => (prev + 1) % MARKET_PINGS.length)}
      aria-label={`Cycle market radar ping: ${current.city} ${current.metric}`}
      data-cursor="disable"
    >
      <span className="radar-mini-scope" aria-hidden="true">
        <span className="radar-mini-ring" />
        <span className="radar-mini-beam" />
        <span className="radar-mini-dot" />
      </span>
      <span className="radar-hud-readout">
        <span className="radar-hud-city">{current.city}</span>
        <span className="radar-hud-metric num">
          {current.metric} · {current.latency}
        </span>
      </span>
    </button>
  );
};

export default RadarSonarHud;
