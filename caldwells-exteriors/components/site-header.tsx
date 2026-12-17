"use client";

import Link from "next/link";
import { ArrowDown, ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { services } from "@/lib/services";

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(solid);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (solid) return;
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [solid]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const headerClass = `site-header${scrolled || menuOpen ? " is-solid" : ""}`;

  return (
    <header className={headerClass}>
      <div className="nav-shell">
        <Link className="brand-lockup" href="/" aria-label="Caldwell's Exteriors home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">C</span>
          <span className="brand-copy">
            <span className="brand-name">Caldwell&apos;s</span>
            <span className="brand-subtitle">EXTERIORS</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/#home">Home</Link>
          <div className="nav-dropdown">
            <a href="/#services" className="nav-dropdown-trigger">
              Services <ArrowDown size={13} aria-hidden="true" />
            </a>
            <div className="nav-dropdown-panel">
              {services.map((service) => (
                <Link href={`/services/${service.slug}`} key={service.slug}>
                  {service.name}
                </Link>
              ))}
            </div>
          </div>
          <Link href="/#work">Our Work</Link>
          <Link href="/#about">About</Link>
          <Link href="/#contact">Contact</Link>
        </nav>

        <Link className="nav-quote" href="/#contact">
          <span>Request a Quote</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Mobile navigation"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            <Link href="/#home" onClick={closeMenu}>Home</Link>
            <div className="mobile-nav-group">
              <span>Services</span>
              {services.map((service) => (
                <Link href={`/services/${service.slug}`} key={service.slug} onClick={closeMenu}>
                  {service.name}
                </Link>
              ))}
            </div>
            <Link href="/#work" onClick={closeMenu}>Our Work</Link>
            <Link href="/#about" onClick={closeMenu}>About</Link>
            <Link href="/#contact" onClick={closeMenu}>Contact</Link>
            <Link className="mobile-nav-quote" href="/#contact" onClick={closeMenu}>
              Request a Quote <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
