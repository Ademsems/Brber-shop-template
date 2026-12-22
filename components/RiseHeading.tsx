"use client";

import { Fragment, useEffect, useRef, useState } from "react";

/**
 * A real heading whose words rise out of a clipped line, once.
 * The hidden start state lives in CSS under `html.motion-ok`, so without JS
 * or with reduced motion the text is simply visible.
 */
export default function RiseHeading({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -80px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <h2 ref={ref} className={`rise ${shown ? "rise-in" : ""} ${className}`}>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          {i > 0 && " "}
          <span className="rise-clip">
            <span className="rise-word" style={{ transitionDelay: `${i * 80}ms` }}>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </h2>
  );
}
