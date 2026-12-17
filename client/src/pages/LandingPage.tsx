import { ArchitectureSection } from '../components/landing/ArchitectureSection';
import { CapabilitiesSection } from '../components/landing/CapabilitiesSection';
import { FaqSection } from '../components/landing/FaqSection';
import { HeroSection } from '../components/landing/HeroSection';
import { LandingCta } from '../components/landing/LandingCta';
import { WorkflowSection } from '../components/landing/WorkflowSection';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-charcoal focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-canvas focus:outline-2 focus:outline-accent"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <CapabilitiesSection />
        <WorkflowSection />
        <ArchitectureSection />
        <FaqSection />
        <LandingCta />
      </main>

      <Footer />
    </div>
  );
}
