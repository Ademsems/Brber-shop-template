"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue,
} from "framer-motion";
import { STAGE, STAGE_TEXT_COLOR, type StageStep } from "@/config/stageData";
import { useI18n } from "@/lib/i18n";
import { useMotionAllowed } from "@/lib/motion";
import { jumpTo } from "@/components/SmoothScroll";

const COUNT = STAGE.length;
const LAST = COUNT - 1;
const pad = (n: number) => String(n).padStart(2, "0");

// d = stage position minus this item's index: 0 is centred, <0 upcoming, >0 gone.
// Each item holds while |d| <= 0.3 and hands over between 0.3 and 0.7.
const RANGE = [-0.7, -0.3, 0.3, 0.7];
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const identity = (t: number) => t;
// ease both hand-overs so the outgoing and incoming objects never pile up mid-way
const curve = { ease: [inOut, identity, inOut] };

/** Scroll-linked position of one layer; `lag` staggers it behind the object. */
function useLayer(position: MotionValue<number>, index: number, lag: number) {
  return useTransform(position, (p) => p - index - lag);
}

function Step({ step, index, position, animate, active, eager, onBook }: {
  step: StageStep; index: number; position: MotionValue<number>;
  animate: boolean; active: boolean; eager: boolean; onBook: () => void;
}) {
  const { t, dict } = useI18n();

  const object = useLayer(position, index, 0);
  const x = useTransform(object, RANGE, ["75vw", "0vw", "0vw", "-75vw"], curve);
  const rotate = useTransform(object, RANGE, [12, 0, 0, -12], curve);
  const scale = useTransform(object, RANGE, [1, 1, 1, 0.82], curve);
  const opacity = useTransform(object, RANGE, [0, 1, 1, 0]);

  const word = useLayer(position, index, 0.05);
  const wordX = useTransform(word, RANGE, ["30vw", "0vw", "0vw", "-30vw"], curve);
  const wordOpacity = useTransform(word, [-0.48, -0.3, 0.3, 0.48], [0, 1, 1, 0]);

  const copy = useLayer(position, index, 0.1);
  const copyY = useTransform(copy, RANGE, [48, 0, 0, -48], curve);
  const copyOpacity = useTransform(copy, [-0.48, -0.3, 0.3, 0.48], [0, 1, 1, 0]);

  // Keyboard users tabbing to a hidden step get scrolled to it.
  const reveal = (e: React.FocusEvent<HTMLElement>) => {
    if (!animate || !e.target.matches(":focus-visible")) return;
    const section = e.currentTarget.closest("section")!;
    const top = section.getBoundingClientRect().top + window.scrollY;
    const travel = section.offsetHeight - window.innerHeight;
    jumpTo(top + (travel * (index + 0.5)) / COUNT);
  };

  return (
    <li className="stage-step" data-active={active} style={{ ["--step-bg" as string]: step.color }}>
      <motion.div
        aria-hidden="true"
        className="stage-word font-display"
        data-word={t(step.name).split(" ").join("\n")}
        style={{
          ["--len" as string]: Math.max(...t(step.name).split(" ").map((w) => w.length)),
          ...(animate ? { x: wordX, opacity: wordOpacity } : {}),
        }}
      />
      <motion.div className="stage-object" style={animate ? { x, rotate, scale, opacity } : undefined}>
        <span aria-hidden="true" className="stage-shadow" />
        <Image
          src={step.image}
          alt=""
          width={1600}
          height={1600}
          priority={index === 0}
          loading={index === 0 ? undefined : eager ? "eager" : "lazy"}
          sizes="(min-width: 1024px) 640px, 96vw"
          className="relative h-full w-full object-contain"
        />
      </motion.div>
      <motion.div className="stage-copy" style={animate ? { y: copyY, opacity: copyOpacity } : undefined}>
        <h3 className="font-display text-3xl font-bold leading-tight md:text-4xl">{t(step.name)}</h3>
        <p className="mt-3 text-sm leading-relaxed md:text-base">{t(step.description)}</p>
        <p className="mt-4 text-sm" style={{ color: step.accent }}>
          {t(dict.services.from)} <span className="text-3xl font-black">{step.price} €</span>
        </p>
        <button
          type="button"
          onClick={onBook}
          onFocus={reveal}
          className="stage-cta"
          style={{ background: step.accent, color: step.color }}
        >
          {t(dict.services.bookThis)}
          <span className="sr-only">: {t(step.name)}</span>
        </button>
      </motion.div>
    </li>
  );
}

export default function ObjectStage({ onBook }: { onBook: () => void }) {
  const { t, dict } = useI18n();
  const animate = useMotionAllowed();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const near = useInView(ref, { once: true, margin: "100% 0px" });

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Half a step of hold before the first and after the last handover.
  const position = useTransform(scrollYProgress, (v) => Math.min(LAST, Math.max(0, v * COUNT - 0.5)));
  const background = useTransform(position, STAGE.map((_, i) => i), STAGE.map((s) => s.color));
  useMotionValueEvent(position, "change", (p) => setActive(Math.round(p)));

  return (
    <motion.section
      id="stage"
      ref={ref}
      aria-labelledby="stage-title"
      className="stage"
      style={{ color: STAGE_TEXT_COLOR, ...(animate ? { ["--stage-bg" as string]: background } : {}) }}
    >
      <h2 id="stage-title" className="sr-only">{t(dict.stage.title)}</h2>
      <div className="stage-pin">
        <ol className="stage-list">
          {STAGE.map((step, i) => (
            <Step
              key={`${step.id}-${animate}`}
              step={step}
              index={i}
              position={position}
              animate={animate}
              active={i === active}
              eager={near}
              onBook={onBook}
            />
          ))}
        </ol>
        <div aria-hidden="true" className="stage-progress">
          <span className="tabular-nums">{pad(active + 1)} / {pad(COUNT)}</span>
          <span className="stage-ticks">
            {STAGE.map((s, i) => <span key={s.id} data-on={i === active} />)}
          </span>
        </div>
      </div>
    </motion.section>
  );
}
