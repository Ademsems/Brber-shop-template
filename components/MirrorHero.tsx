"use client";

import { useRef } from "react";
import { ArrowRight, Scissors } from "lucide-react";
import { SHOP } from "@/config/shopData";
import { useI18n } from "@/lib/i18n";
import MirrorFog from "@/components/MirrorFog";

export default function MirrorHero({ shopName, onBook }: { shopName: string; onBook: () => void }) {
  const { t, dict } = useI18n();
  const glass = useRef<HTMLDivElement>(null);

  return (
    <section className="hero-wall relative flex h-[100svh] min-h-[540px] items-end justify-center px-4 pb-6 pt-24 md:pb-10">
      <div className="mirror-frame h-full w-full max-w-[760px]">
        <div ref={glass} className="mirror-glass relative flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#d9b26a]">{shopName}</p>
          <h1 className="font-display text-[2.6rem] font-black leading-[1.08] tracking-tight text-[#f7efe2] [text-wrap:balance] sm:text-6xl lg:text-7xl">
            {t(SHOP.tagline)}
          </h1>
          <p className="mt-5 max-w-sm text-base font-light text-[#f7efe2]/80 [text-wrap:balance]">
            {t(dict.hero.subline)}
          </p>

          <MirrorFog surface={glass} />

          {/* above the fog, so it is always readable and clickable */}
          <div className="relative z-10 mt-9 flex flex-col items-center gap-3 sm:flex-row">
            <button
              onClick={onBook}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-8 py-4 text-sm font-semibold text-white transition-colors hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Scissors size={15} />
              {t(dict.hero.cta)}
            </button>
            <a
              href="#services"
              className="inline-flex items-center gap-2 rounded-full border border-[#f7efe2]/50 bg-[#15100d]/70 px-7 py-3.5 text-sm font-semibold text-[#f7efe2] transition-colors hover:border-[#f7efe2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              {t(dict.hero.secondary)}
              <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
