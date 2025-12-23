import { Plane } from "lucide-react";

export function Header() {
  return (
    <header className="w-full py-6 px-6 md:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg">
            <Plane className="w-5 h-5 text-primary-foreground -rotate-45" />
          </div>
          <span className="text-xl font-bold text-foreground tracking-tight">
            Sky<span className="text-gradient">Price</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8">
          <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            How it works
          </a>
          <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Deals
          </a>
          <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Support
          </a>
        </nav>
      </div>
    </header>
  );
}
