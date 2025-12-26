import { Plane, LogOut, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

export function Header() {
  const { user, loading, signOut, emailVerified } = useAuth();

  return (
    <header className="w-full py-5 px-6 md:px-8 border-b border-border/50">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl gradient-hero shadow-soft group-hover:shadow-glow transition-shadow duration-300">
            <Plane className="w-5 h-5 text-primary-foreground -rotate-45" />
          </div>
          <span className="font-display text-xl font-bold text-foreground tracking-tight">
            Sky<span className="text-gradient">Price</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Link to="/" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-all">
            Search
          </Link>
          <Link to="/alerts" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-all">
            My Alerts
          </Link>
          <a href="#" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-all">
            How it works
          </a>
          <a href="#" className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-all">
            Support
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-sm font-medium text-foreground hidden sm:block">
                  {user.email}
                </span>
                {!emailVerified && (
                  <span className="text-xs text-accent hidden sm:block">
                    Verify email
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                className="text-muted-foreground hover:text-foreground hover:bg-secondary"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button asChild variant="default" size="sm" className="shadow-soft hover:shadow-glow transition-shadow">
              <Link to="/auth">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
