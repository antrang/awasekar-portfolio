import React, { useEffect, useState } from "react";
import * as m from "motion/react-m";
import { MdTerminal } from "react-icons/md";
import HoverLinks from "./HoverLinks";
import { scrollToSection } from "./utils/domHelpers";
import { PORTFOLIO_NAV_SECTIONS } from "./utils/sections";
import "./styles/Navbar.css";

interface NavbarProps {
  onOpenConsole: () => void;
}

const Navbar = ({ onOpenConsole }: NavbarProps) => {
  const [activeSection, setActiveSection] = useState<string>("landingDiv");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const sectionIds = ["landingDiv", "work", "career", "telemetry", "stack", "contact"];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-22% 0px -48% 0px",
        threshold: [0.05, 0.2, 0.45],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, id: string) => {
    e.preventDefault();
    scrollToSection(href);
    setActiveSection(id);
  };

  return (
    <>
      <div className="scroll-progress-bar" aria-hidden="true" />

      <header className="header" role="banner">
        <div className="navbar-container">
          <div className="navbar-left">
            <a
              href="/#"
              className="navbar-brand"
              data-cursor="disable"
              aria-label="Sourabh Awasekar Home"
            >
              <span className="brand-monogram">AW</span>
              <span className="brand-dot" />
            </a>
            <a
              href="/Awasekar_Sourabh_Resume_2026.pdf"
              className="navbar-resume"
              data-cursor="disable"
              target="_blank"
              rel="noreferrer"
              download="Awasekar_Sourabh_Resume_2026.pdf"
              data-umami-event="Resume Download"
              data-umami-event-location="Navbar"
            >
              RESUME PDF
            </a>
          </div>

          <a
            href="https://www.linkedin.com/in/awasekar/"
            className="navbar-connect"
            data-cursor="disable"
            target="_blank"
            rel="noreferrer"
            data-umami-event="LinkedIn Click"
            data-umami-event-location="Navbar"
          >
            <span className="connect-indicator" />
            linkedin.com/in/awasekar
          </a>

          <div className="navbar-right">
            <nav className="navbar-nav" aria-label="Main Navigation">
              <ul>
                {PORTFOLIO_NAV_SECTIONS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id} className={isActive ? "nav-item-active" : ""}>
                      <a
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item.href, item.id)}
                        aria-current={isActive ? "location" : undefined}
                      >
                        <HoverLinks text={item.label} />
                        {isActive && (
                          <m.span
                            layoutId="nav-active-pill"
                            className="nav-active-pill"
                            transition={{ type: "spring", stiffness: 360, damping: 32 }}
                          />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <button
              type="button"
              className="navbar-cmd-btn"
              onClick={onOpenConsole}
              aria-label="Open quick systems console (Command+K)"
              title="Systems Console (⌘K / /)"
              data-cursor="disable"
            >
              <MdTerminal aria-hidden="true" />
              <span className="cmd-kbd">⌘K</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Floating Quick-Jump Dock */}
      <nav className="mobile-section-dock" aria-label="Mobile Section Navigation">
        {PORTFOLIO_NAV_SECTIONS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href, item.id)}
              className={`mobile-dock-link ${isActive ? "is-active" : ""}`}
              aria-current={isActive ? "location" : undefined}
            >
              {isActive && (
                <m.span
                  layoutId="mobile-dock-pill"
                  className="mobile-dock-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="mobile-dock-label">{item.mobileLabel}</span>
            </a>
          );
        })}
        <button
          type="button"
          className="mobile-dock-cmd"
          onClick={onOpenConsole}
          aria-label="Open systems console"
        >
          <MdTerminal aria-hidden="true" />
        </button>
      </nav>

      <div className="nav-fade" />
    </>
  );
};

export default Navbar;
