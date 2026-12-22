"use client";

import { useEffect, useState } from "react";

/** One easing language for reveals and slides. Mirrored in globals.css as --ease. */
export const EASE: [number, number, number, number] = [0.19, 1, 0.22, 1];

export const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** false on the server and before mount, true once we know motion is welcome. */
export function useMotionAllowed() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(REDUCED_QUERY);
    const sync = () => setAllowed(!mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return allowed;
}
