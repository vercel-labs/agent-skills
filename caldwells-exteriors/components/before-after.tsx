"use client";

import Image from "next/image";
import { useState } from "react";

const comparisonImage =
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=85";

export function BeforeAfter() {
  const [position, setPosition] = useState(52);

  return (
    <section className="comparison-section" aria-labelledby="comparison-title">
      <div className="container comparison-layout">
        <div className="comparison-copy">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-line" />A CLEARER PERSPECTIVE</span>
          <h2 id="comparison-title">See the<br /><em>Difference.</em></h2>
          <p>Drag to explore the details. This is an illustrative stock-image treatment, not a Caldwell&apos;s Exteriors project.</p>
          <span className="comparison-note">DEMONSTRATION IMAGE · NOT A CLIENT RESULT</span>
        </div>

        <div className="comparison-frame">
          <div className="comparison-image">
            <Image src={comparisonImage} alt="Illustrative exterior image shown as a visual comparison example" fill sizes="(max-width: 900px) 100vw, 60vw" />
            <div className="comparison-muted" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} aria-hidden="true">
              <Image src={comparisonImage} alt="" fill sizes="(max-width: 900px) 100vw, 60vw" />
            </div>
            <span className="compare-label compare-before">BEFORE · EXAMPLE</span>
            <span className="compare-label compare-after">AFTER · EXAMPLE</span>
            <div className="compare-divider" style={{ left: `${position}%` }} aria-hidden="true">
              <span className="compare-handle"><span /><span /></span>
            </div>
            <label className="comparison-control">
              <span className="visually-hidden">Reveal the example comparison</span>
              <input
                type="range"
                min="0"
                max="100"
                value={position}
                onChange={(event) => setPosition(Number(event.target.value))}
                aria-label="Drag to compare the illustrative before and after treatment"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
