import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { Menu, X, Sun, Moon, Github } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { ResumeLink } from "@/components/ResumeLink";
import { SECTIONS, NAV_HEIGHT, useActiveSection, scrollToSection } from "@/hooks/use-active-section";

const NAV_LINKS = SECTIONS.map((s) => ({ name: s.label, href: `#${s.id}` }));

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const reduced = useReducedMotion();
  const activeSection = useActiveSection();
  const { theme, setTheme } = useTheme();

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    scrollToSection(href.replace("#", ""));
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--line)] backdrop-blur-md"
      style={{ height: NAV_HEIGHT, backgroundColor: "color-mix(in oklab, var(--bg) 95%, transparent)" }}
    >
      <div className="flex h-full items-stretch">
        {/* Name */}
        <a
          href="#home"
          onClick={(e) => handleScrollTo(e, "#home")}
          className="flex items-center px-5 md:px-6 border-r border-[var(--line)] display-wide text-[15px] text-[var(--ink-strong)] whitespace-nowrap"
          data-testid="link-logo"
        >
          Hemanth K
        </a>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-stretch px-2 isolate bg-[var(--bg)]" aria-label="Sections">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.replace("#", "");
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                aria-current={isActive ? "true" : undefined}
                className="flex items-center px-[10px] mono-label"
                data-testid={`link-nav-${link.name.toLowerCase()}`}
              >
                <span className="relative px-[6px] py-[2px]">
                  {isActive && (
                    <motion.span
                      aria-hidden
                      layoutId={reduced ? undefined : "section-marker"}
                      transition={{ type: "spring", stiffness: 460, damping: 40 }}
                      className="absolute inset-0 bg-[var(--invert-bg)] pointer-events-none"
                    />
                  )}
                  <span className={`relative z-10 text-white mix-blend-difference transition-opacity ${isActive ? "opacity-100" : "opacity-70 hover:opacity-100"}`}>{link.name}</span>
                </span>
              </a>
            );
          })}
        </nav>

        <div className="flex-1" />

        {/* Right-hand cells */}
        <a
          href="https://github.com/f1hunterr"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden lg:flex w-12 items-center justify-center border-l border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
          aria-label="GitHub"
        >
          <Github size={16} />
        </a>
        <button
          onClick={toggleTheme}
          className="flex w-12 items-center justify-center border-l border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
          aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          title={theme === "dark" ? "Light theme" : "Dark theme"}
        >
          <ThemeIcon size={16} />
        </button>
        <ResumeLink
          className="hidden sm:flex items-center px-6 bg-[var(--invert-bg)] text-[var(--invert-fg)] mono-label font-bold hover:opacity-85 transition-opacity"
          data-testid="button-download-resume-nav"
        >
          Resume
        </ResumeLink>
        <button
          className="lg:hidden flex w-12 items-center justify-center border-l border-[var(--line)] text-[var(--ink)]"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle Menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          data-testid="button-mobile-menu"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div id="mobile-menu" className="lg:hidden absolute top-full left-0 right-0 bg-[var(--bg)] border-b border-[var(--line)]">
          {NAV_LINKS.map((link, i) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleScrollTo(e, link.href)}
              className="flex items-center justify-between h-12 px-5 border-b border-[var(--line)] mono-label text-[var(--ink)]"
            >
              {link.name}
              <span className="text-[var(--faint)]">{String(i).padStart(2, "0")}</span>
            </a>
          ))}
          <ResumeLink
            className="flex items-center justify-center h-12 bg-[var(--invert-bg)] text-[var(--invert-fg)] mono-label font-bold"
          >
            Download Resume
          </ResumeLink>
        </div>
      )}
    </header>
  );
}
