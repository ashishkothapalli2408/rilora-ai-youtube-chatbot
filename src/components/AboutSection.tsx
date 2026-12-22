import { Cpu, Layers, ShieldCheck, Video } from 'lucide-react';

export function AboutSection() {
  const features = [
    {
      icon: Cpu,
      title: 'Natural-Language Understanding',
      detail:
        'Cleans conversational phrasing, expands CS acronyms, detects learning level, and parses follow-up refinements.',
    },
    {
      icon: Layers,
      title: 'CHAITHUTECHS247 Priority',
      detail:
        'Searches CHAITHUTECHS247 first for subject-matched classes before seamlessly merging broader YouTube results.',
    },
    {
      icon: Video,
      title: 'Official YouTube Data API v3',
      detail:
        'Fetches verified embeddable tutorials, ISO durations, and view statistics via server-side API calls without scraping.',
    },
    {
      icon: ShieldCheck,
      title: 'Production-Ready Architecture',
      detail:
        'Includes modular backend services, graceful quota fallback, responsive layout, and Render/GitHub deployment configs.',
    },
  ];

  return (
    <section id="about" className="relative z-[1] scroll-mt-16 border-t border-[#E4E4E7]/70 bg-white/42 py-12 backdrop-blur-[4px] sm:py-14 dark:border-[#273449]/75 dark:bg-[#0F172A]/45">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#2563EB] dark:text-[#93C5FD]">
              AI Developer Internship Project
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#09090B] sm:text-3xl dark:text-[#F8FAFC]">
              About This Project
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#CBD5E1]">
              Built for RILORA DIGITAL SOLUTIONS to help students discover relevant educational YouTube tutorials using natural-language queries and the official YouTube Data API v3.
            </p>
          </div>

          <p className="text-xs text-[#71717A] dark:text-[#94A3B8] shrink-0">
            Priority Channel:{' '}
            <a
              href="https://www.youtube.com/@chaithutechs247"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#2563EB] dark:text-[#93C5FD] hover:underline underline-offset-4 rounded-sm"
            >
              CHAITHUTECHS247 (@chaithutechs247)
            </a>
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="card-3d glass-card flex flex-col rounded-2xl border border-[#D4D4D8]/90 p-5 hover:border-[#A1A1AA] dark:border-[#334155]/90 dark:hover:border-[#475569]"
              >
                <div className="icon-block-3d mb-3.5 flex h-9 w-9 items-center justify-center rounded-xl border border-[#D4D4D8] bg-white text-[#2563EB] dark:border-[#3B4C66] dark:bg-[#1E293B] dark:text-[#93C5FD]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-sm font-semibold text-[#09090B] dark:text-[#F8FAFC]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52525B] dark:text-[#CBD5E1]">
                  {feature.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
