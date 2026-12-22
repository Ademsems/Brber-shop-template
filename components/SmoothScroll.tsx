"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useMotionAllowed } from "@/lib/motion";

let instance: Lenis | null = null;

/** Jump without animation, keeping Lenis (when active) in sync. */
export function jumpTo(y: number) {
  if (instance) instance.scrollTo(y, { immediate: true });
  else window.scrollTo({ top: y, behavior: "instant" });
}

export default function SmoothScroll() {
  const allowed = useMotionAllowed();
  useEffect(() => {
    if (!allowed) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    instance = lenis;
    return () => {
      lenis.destroy();
      instance = null;
    };
  }, [allowed]);
  return null;
}
