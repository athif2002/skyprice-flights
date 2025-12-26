import { SearchForm } from "./SearchForm";
import { Sparkles } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-[calc(100vh-88px)] flex flex-col items-center justify-center px-6 py-12 md:py-20">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center mb-10 md:mb-12">
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary font-medium mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4" />
          Smart flight search with budget control
        </div>
        
        <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.1] mb-6 animate-slide-up tracking-tight">
          Find flights that fit
          <br />
          <span className="text-gradient">your budget</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up leading-relaxed" style={{ animationDelay: "0.1s" }}>
          Set your maximum price and discover the best flight deals. 
          Never overspend on travel again.
        </p>
      </div>

      {/* Search Form */}
      <div className="relative z-10 w-full animate-slide-up" style={{ animationDelay: "0.2s" }}>
        <SearchForm />
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:block animate-fade-in" style={{ animationDelay: "0.5s" }}>
        <div className="w-7 h-11 rounded-full border-2 border-primary/30 flex items-start justify-center p-2">
          <div className="w-1.5 h-2.5 bg-primary/60 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}
