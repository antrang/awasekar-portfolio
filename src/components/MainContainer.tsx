import { useEffect, useState, useCallback } from "react";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import Career from "./Career";
import CommandConsole from "./CommandConsole";
import CommitChart from "./CommitChart";
import Contact from "./Contact";
import Cursor from "./Cursor";
import Landing from "./Landing";
import MatrixBackground from "./MatrixBackground";
import Navbar from "./Navbar";
import SocialIcons from "./SocialIcons";
import TechStack from "./TechStack";
import Work from "./Work";
import { initialFX } from "./utils/initialFX";
import { HeroMode } from "./utils/portfolioEvents";
import { initScrollFX } from "./utils/scrollFX";

const MainContainer = () => {
  const [heroMode, setHeroMode] = useState<HeroMode>("systems");
  const [consoleOpen, setConsoleOpen] = useState(false);

  useEffect(() => {
    initialFX();
    const cleanup = initScrollFX();
    return () => cleanup();
  }, []);

  const handleToggleHeroMode = useCallback(() => {
    setHeroMode((prev) => (prev === "systems" ? "dsp" : "systems"));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        <div className="container-main">
          <MatrixBackground />
          <Cursor />
          <Navbar onOpenConsole={() => setConsoleOpen(true)} />
          <SocialIcons />
          <CommandConsole
            isOpen={consoleOpen}
            onOpen={() => setConsoleOpen(true)}
            onClose={() => setConsoleOpen(false)}
            heroMode={heroMode}
            onToggleHeroMode={handleToggleHeroMode}
          />
          <main className="container-main">
            <Landing mode={heroMode} onModeChange={setHeroMode} />
            <Work />
            <Career />
            <CommitChart />
            <TechStack />
            <Contact />
          </main>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
};

export default MainContainer;
