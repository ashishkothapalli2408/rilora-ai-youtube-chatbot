import { ArrowRight, PlayCircle } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
  onExploreVideos: () => void;
}

export function HeroSection({ onGetStarted, onExploreVideos }: HeroSectionProps) {
  return (
    <section id="home" className="scroll-mt-16 pt-6 pb-4 sm:pt-7 sm:pb-5">
      <div className="mx-auto max-w-[1160px] px-4 text-center sm:px-6">
        <p className="text-xs font-semibold tracking-wide text-[#2563EB] dark:text-[#93C5FD]">
          RILORA DIGITAL SOLUTIONS · Educational AI Search
        </p>

        <h1 className="font-display mx-auto mt-1.5 max-w-2xl text-balance text-[clamp(1.65rem,3.6vw,2.35rem)] font-bold leading-[1.15] tracking-tight text-[#09090B] dark:text-[#F8FAFC]">
          Discover the Best YouTube Videos with AI
        </h1>

        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#52525B] dark:text-[#CBD5E1] sm:text-[15px]">
          Ask anything. Find relevant tutorials. Learn smarter with AI-powered YouTube search prioritizing CHAITHUTECHS247.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGetStarted}
            className="btn-3d-primary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExploreVideos}
            className="btn-3d-secondary inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-5 py-2 text-xs font-semibold text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlayCircle className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#93C5FD]" aria-hidden="true" />
            <span>Explore Videos</span>
          </button>
        </div>
      </div>
    </section>
  );
}
