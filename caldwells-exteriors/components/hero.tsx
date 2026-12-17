"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Reveal } from "@/components/reveal";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <Image
        className="hero-image"
        src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2400&q=90"
        alt="Modern luxury home with expansive windows opening toward a landscaped garden"
        fill
        priority
        sizes="100vw"
      />
      <div className="hero-shade" />
      <motion.div
        className="hero-glass"
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0.78, scaleX: 1 }}
        animate={{ opacity: 0, scaleX: 0 }}
        transition={{ duration: reduceMotion ? 0 : 2.4, delay: reduceMotion ? 0 : 0.55, ease: [0.76, 0, 0.24, 1] }}
      />
      <motion.div
        className="hero-reflection"
        aria-hidden="true"
        initial={reduceMotion ? false : { x: "-140%", opacity: 0 }}
        animate={{ x: "140%", opacity: [0, 0.42, 0] }}
        transition={{ duration: reduceMotion ? 0 : 2.1, delay: reduceMotion ? 0 : 1.1, ease: "easeInOut" }}
      />

      <div className="hero-inner">
        <Reveal className="hero-content">
          <span className="eyebrow eyebrow-light">
            <span className="eyebrow-line" />
            ROSWELL, GEORGIA
          </span>
          <h1 id="hero-title">Your Home<br />Deserves to <em>Shine.</em></h1>
          <p className="hero-subtitle">
            Premium window cleaning, pressure washing, soft washing, and roof cleaning in Roswell, Georgia.
          </p>
          <div className="hero-actions">
            <Link className="button button-powder" href="#contact">
              Request a Complimentary Quote <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="button button-quiet-light" href="#services">
              Explore Our Services
            </Link>
          </div>
        </Reveal>

        <div className="hero-caption">
          <span>Thoughtful care for the home you love.</span>
          <span className="caption-rule" />
          <span>01 — 05</span>
        </div>
      </div>
      <a href="#intro" className="scroll-cue" aria-label="Scroll to discover">
        <span>SCROLL TO DISCOVER</span>
        <ArrowDown size={15} aria-hidden="true" />
      </a>
    </section>
  );
}
