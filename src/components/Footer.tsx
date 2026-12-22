export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-[1] border-t border-[#E4E4E7]/60 bg-[#09090B]/88 py-8 text-[#FAFAFA] backdrop-blur-md dark:border-[#273449]/80 dark:bg-[#020617]/86">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-sm font-bold tracking-tight text-white">
              RILORA DIGITAL SOLUTIONS
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              AI-Powered YouTube Video Search Chatbot · AI Developer Internship Project
            </p>
          </div>

          <nav aria-label="Footer Links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#D4D4D8]">
            <a href="#chatbot" className="hover:text-white transition-colors whitespace-nowrap">
              Chatbot
            </a>
            <a href="#about" className="hover:text-white transition-colors whitespace-nowrap">
              About
            </a>
            <a href="#contact" className="hover:text-white transition-colors whitespace-nowrap">
              Contact
            </a>
            <a
              href="https://github.com/ashishkothapalli2408/rilora-ai-youtube-chatbot"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                e.preventDefault();
                window.open(
                  'https://github.com/ashishkothapalli2408/rilora-ai-youtube-chatbot',
                  '_blank',
                  'noopener,noreferrer'
                );
              }}
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              GitHub
            </a>
            <a
              href="https://www.youtube.com/@chaithutechs247"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              YouTube Channel
            </a>
            <a
              href="https://rilora.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Organization
            </a>
            <a
              href="https://www.linkedin.com/company/rilora/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              LinkedIn
            </a>
          </nav>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5 text-xs text-[#A1A1AA]">
          <p>&copy; {year} RILORA DIGITAL SOLUTIONS. Built with official YouTube Data API v3.</p>
        </div>
      </div>
    </footer>
  );
}
