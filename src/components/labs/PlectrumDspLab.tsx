import { useEffect, useRef, useState } from "react";
import { MdVolumeOff, MdVolumeUp } from "react-icons/md";
import "./../styles/labs.css";

interface PlectrumDspLabProps {
  isInView: boolean;
}

const PlectrumDspLab = ({ isInView }: PlectrumDspLabProps) => {
  const [chainActive, setChainActive] = useState(true);
  const [drive, setDrive] = useState(42);
  const [audioOn, setAudioOn] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chainRef = useRef(chainActive);
  const driveRef = useRef(drive);
  const phaseRef = useRef(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const shaperRef = useRef<WaveShaperNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  chainRef.current = chainActive;
  driveRef.current = drive;

  const makeDistortionCurve = (amount: number) => {
    const samples = 256;
    const curve = new Float32Array(samples);
    const k = Math.max(1, amount * 0.65);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    return curve;
  };

  const stopAudio = () => {
    try {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
    } catch {
      // Oscillator already stopped
    }
    oscRef.current = null;
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      void audioCtxRef.current.close();
    }
    audioCtxRef.current = null;
    shaperRef.current = null;
    gainRef.current = null;
    setAudioOn(false);
  };

  const toggleAudio = () => {
    if (audioOn) {
      stopAudio();
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const shaper = ctx.createWaveShaper();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.value = 196; // G3 warm pluck fundamental
    shaper.curve = chainRef.current ? makeDistortionCurve(driveRef.current) : null;
    shaper.oversample = "2x";
    filter.type = "lowpass";
    filter.frequency.value = chainRef.current ? 1800 : 1200;
    gain.gain.value = 0.045; // Gentle low-volume preview

    osc.connect(shaper);
    shaper.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    audioCtxRef.current = ctx;
    oscRef.current = osc;
    shaperRef.current = shaper;
    gainRef.current = gain;
    setAudioOn(true);
  };

  // Sync live DSP parameters to Web Audio without recreating nodes
  useEffect(() => {
    if (!audioOn || !shaperRef.current) return;
    shaperRef.current.curve = chainActive ? makeDistortionCurve(drive) : null;
  }, [audioOn, chainActive, drive]);

  // Stop audio automatically if scrolled off-screen or unmounted
  useEffect(() => {
    if (!isInView && audioOn) {
      stopAudio();
    }
  }, [isInView, audioOn]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // Canvas 2D waveform oscilloscope (paused off-screen or under reduced motion)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId: number | null = null;

    const drawWave = (advance: boolean) => {
      const width = canvas.width;
      const height = canvas.height;
      const mid = height / 2;

      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mid);
      ctx.lineTo(width, mid);
      ctx.stroke();

      const active = chainRef.current;
      const driveNorm = driveRef.current / 100;
      const phase = phaseRef.current;

      ctx.strokeStyle = active ? "#2dd4bf" : "#94a3b8";
      ctx.lineWidth = 1.75;
      ctx.beginPath();

      for (let x = 0; x <= width; x += 2) {
        const t = (x / width) * Math.PI * 4 + phase;
        let sample = Math.sin(t) * 0.72 + Math.sin(t * 2.02) * 0.18;
        if (active) {
          const gainAmount = 1 + driveNorm * 3.2;
          sample = Math.tanh(sample * gainAmount) * 0.85;
        }
        const y = mid - sample * (height * 0.36);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (advance) {
        phaseRef.current = (phaseRef.current + 0.08) % (Math.PI * 200);
      }
    };

    const tick = () => {
      if (!isInView || reducedMotion) {
        rafId = null;
        return;
      }
      drawWave(true);
      rafId = requestAnimationFrame(tick);
    };

    drawWave(false);
    if (isInView && !reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [isInView]);

  // Redraw static snapshot on parameter updates when paused or under reduced motion
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isInView && !reducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = canvas.width;
    const height = canvas.height;
    const mid = height / 2;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, mid);
    ctx.lineTo(width, mid);
    ctx.stroke();

    const driveNorm = drive / 100;
    ctx.strokeStyle = chainActive ? "#2dd4bf" : "#94a3b8";
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 2) {
      const t = (x / width) * Math.PI * 4 + phaseRef.current;
      let sample = Math.sin(t) * 0.72 + Math.sin(t * 2.02) * 0.18;
      if (chainActive) {
        const gainAmount = 1 + driveNorm * 3.2;
        sample = Math.tanh(sample * gainAmount) * 0.85;
      }
      const y = mid - sample * (height * 0.36);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }, [isInView, chainActive, drive]);

  return (
    <div className="lab-box lab-plectrum" aria-label="Plectrum DSP interactive waveform preview">
      <div className="lab-header-row">
        <span className="lab-title">DSP Chain Simulator</span>
        <div className="dsp-controls-inline">
          <button
            type="button"
            className={`lab-action-btn ${chainActive ? "is-engaged" : ""}`}
            onClick={() => setChainActive((prev) => !prev)}
            data-cursor="disable"
          >
            {chainActive ? "PluckMaster: ON" : "Bypass"}
          </button>
          <button
            type="button"
            className={`lab-audio-btn ${audioOn ? "is-playing" : ""}`}
            onClick={toggleAudio}
            aria-label={audioOn ? "Mute DSP tone preview" : "Audition synthesized DSP tone"}
            title={audioOn ? "Mute tone" : "Audition low-volume G3 tone"}
            data-cursor="disable"
          >
            {audioOn ? <MdVolumeUp /> : <MdVolumeOff />}
            <span>{audioOn ? "Mute" : "Audition"}</span>
          </button>
        </div>
      </div>

      <div className="dsp-scope-row">
        <canvas
          ref={canvasRef}
          width={280}
          height={44}
          className="dsp-scope-canvas"
          aria-hidden="true"
        />
        <label className="dsp-drive-control">
          <span className="dsp-drive-label num">Drive {drive}%</span>
          <input
            type="range"
            min={5}
            max={100}
            value={drive}
            onChange={(e) => setDrive(Number(e.target.value))}
            disabled={!chainActive}
            aria-label="Harmonic saturation drive"
            className="dsp-slider"
          />
        </label>
      </div>
    </div>
  );
};

export default PlectrumDspLab;
