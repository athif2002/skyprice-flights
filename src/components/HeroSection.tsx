import { SearchForm } from "./SearchForm";

export function HeroSection() {
  return (
    <section className="relative min-h-[calc(100vh-88px)] flex flex-col items-center justify-center px-6 py-12 md:py-20">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto text-center mb-10 md:mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-primary/20 text-sm text-muted-foreground mb-6 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          Smart flight search with budget control
        </div>
        
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-6 animate-slide-up">
          Find flights that fit
          <br />
          <span className="text-gradient">your budget</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: "0.1s" }}>
          Set your maximum price and discover the best flight deals. 
          Never overspend on travel again.
        </p>
      </div>

      {/* Search Form */}
      <div className="relative z-10 w-full animate-slide-up" style={{ animationDelay: "0.2s" }}>
        <SearchForm />
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:block">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
          <div className="w-1 h-2 bg-muted-foreground/50 rounded-full animate-bounce" />
        </div>
      </div>
    </section>
  );
}
