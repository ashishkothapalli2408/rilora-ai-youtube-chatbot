import { ArrowRight, PlayCircle } from 'lucide-react';

interface HeroSectionProps {
  onGetStarted: () => void;
  onExploreVideos: () => void;
}

export function HeroSection({ onGetStarted, onExploreVideos }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative z-[1] scroll-mt-16 overflow-hidden border-b border-[#E4E4E7]/65 pt-10 pb-9 sm:pt-12 sm:pb-11 dark:border-[#1E293B]/75"
    >
      {/* Subtle radial scrim behind centered copy to keep foreground text crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_44%_68%_at_50%_50%,rgba(250,250,250,0.68)_0%,rgba(250,250,250,0.32)_54%,rgba(250,250,250,0)_100%)] dark:bg-[radial-gradient(ellipse_44%_68%_at_50%_50%,rgba(9,13,22,0.66)_0%,rgba(9,13,22,0.30)_54%,rgba(9,13,22,0)_100%)]"
      />

      <div className="relative z-[1] mx-auto max-w-[1160px] px-4 text-center sm:px-6">
        <p className="inline-flex items-center rounded-full border border-[#BFDBFE]/80 bg-white/85 px-3 py-1 text-[11px] sm:text-xs font-semibold tracking-wide text-[#1D4ED8] shadow-[0_2px_8px_rgba(37,99,235,0.08)] dark:border-[#1E3A8A] dark:bg-[#0F172A]/85 dark:text-[#93C5FD]">
          RILORA DIGITAL SOLUTIONS · Educational AI Search
        </p>

        <h1 className="font-display mx-auto mt-3 max-w-2xl text-balance text-[clamp(1.85rem,3.8vw,2.65rem)] font-extrabold leading-[1.13] tracking-tight text-[#09090B] dark:text-[#F8FAFC]">
          Discover the Best YouTube Videos with AI
        </h1>

        <p className="mx-auto mt-2.5 max-w-xl text-sm font-medium leading-relaxed text-[#3F3F46] dark:text-[#E2E8F0] sm:text-[15.5px]">
          Ask anything. Find relevant tutorials. Learn smarter with AI-powered YouTube search prioritizing CHAITHUTECHS247.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGetStarted}
            className="btn-3d-primary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-6 py-2 text-xs sm:text-[13px] font-semibold text-white hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onExploreVideos}
            className="btn-3d-secondary inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#D4D4D8] bg-white px-6 py-2 text-xs sm:text-[13px] font-semibold text-[#09090B] hover:border-[#2563EB] hover:text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#F8FAFC] dark:hover:border-[#93C5FD] dark:hover:text-[#93C5FD] focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlayCircle className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#93C5FD]" aria-hidden="true" />
            <span>Explore Videos</span>
          </button>
        </div>
      </div>
    </section>
  );
}
