import { Header } from "@/components/Header";
import { AlertsSection } from "@/components/AlertsSection";

const Alerts = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-8">
        <AlertsSection />
      </main>
    </div>
  );
};

export default Alerts;

