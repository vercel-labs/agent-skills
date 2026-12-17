"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export function ParallaxImage({
  src,
  alt,
  sizes,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-3%", "3%"]);

  return (
    <div className={className} ref={ref}>
      <motion.div
        className="parallax-image-inner"
        style={{ y: reduceMotion ? 0 : y }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} loading="lazy" />
      </motion.div>
    </div>
  );
}
