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
    <section id="about" className="scroll-mt-16 border-t border-[#E4E4E7] bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#2563EB]">
              AI Developer Internship Project
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#09090B] sm:text-3xl">
              About This Project
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] sm:text-base">
              Built for RILORA DIGITAL SOLUTIONS to help students discover relevant educational YouTube tutorials using natural-language queries and the official YouTube Data API v3.
            </p>
          </div>

          <p className="text-xs text-[#71717A] shrink-0">
            Priority Channel:{' '}
            <a
              href="https://www.youtube.com/@chaithutechs247"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#2563EB] hover:underline underline-offset-4"
            >
              CHAITHUTECHS247 (@chaithutechs247)
            </a>
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex flex-col rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
              >
                <div className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E4E7] bg-white text-[#09090B]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-sm font-semibold text-[#09090B]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#52525B]">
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
