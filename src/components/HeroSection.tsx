import { ArrowRight, PlayCircle } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
  onExploreVideos: () => void;
}

export function HeroSection({ onGetStarted, onExploreVideos }: HeroSectionProps) {
  return (
    <section id="home" className="scroll-mt-16 pt-8 pb-5 sm:pt-10 sm:pb-6">
      <div className="mx-auto max-w-[1120px] px-4 text-center sm:px-6">
        <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
          RILORA DIGITAL SOLUTIONS · Educational AI Search
        </p>

        <h1 className="font-display mx-auto mt-2 max-w-2xl text-balance text-[clamp(1.65rem,4vw,2.35rem)] font-bold leading-[1.15] tracking-tight text-[#09090B]">
          Discover the Best YouTube Videos with AI
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#52525B] sm:text-[15px]">
          Ask anything. Find relevant tutorials. Learn smarter with AI-powered YouTube search prioritizing CHAITHUTECHS247.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onGetStarted}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExploreVideos}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150 hover:bg-[#F4F4F5] focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlayCircle className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
            <span>Explore Videos</span>
          </button>
        </div>
      </div>
    </section>
  );
}
