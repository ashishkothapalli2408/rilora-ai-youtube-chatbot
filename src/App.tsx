/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ChatbotSection } from './components/ChatbotSection';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  const [focusInputSignal, setFocusInputSignal] = useState(0);
  const [externalQueryTrigger, setExternalQueryTrigger] = useState<{
    id: number;
    query: string;
  } | null>(null);

  const scrollToChatbot = () => {
    const el = document.getElementById('chatbot');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGetStarted = () => {
    scrollToChatbot();
    setFocusInputSignal((prev) => prev + 1);
  };

  const handleExploreVideos = () => {
    scrollToChatbot();
    setExternalQueryTrigger({
      id: Date.now(),
      query: 'Python programming tutorials for beginners',
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B] dark:bg-[#090D16] dark:text-[#F8FAFC] flex flex-col transition-colors duration-200">
      <Navbar />
      <main className="flex-1">
        <HeroSection
          onGetStarted={handleGetStarted}
          onExploreVideos={handleExploreVideos}
        />
        <ChatbotSection
          externalQueryTrigger={externalQueryTrigger}
          focusInputSignal={focusInputSignal}
        />
        <AboutSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
