import { Header } from "@/components/Header";
import { HeroSection } from "@/components/HeroSection";
import { AlertsSection } from "@/components/AlertsSection";

const Index = () => {
  return (
    <div className="min-h-screen gradient-sky">
      <Header />
      <main>
        <HeroSection />
        <AlertsSection />
      </main>
    </div>
  );
};

export default Index;
