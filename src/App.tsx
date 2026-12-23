import { Header } from "@/components/zerek/Header";
import { Hero } from "@/components/zerek/Hero";
import { Showcase } from "@/components/zerek/Showcase";
import { HowItWorks, Audience, FinalCta, Footer } from "@/components/zerek/sections";

export function App() {
  return (
    <div id="top" className="min-h-screen antialiased">
      <Header />
      <main>
        <Hero />
        <Showcase />
        <HowItWorks />
        <Audience />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
