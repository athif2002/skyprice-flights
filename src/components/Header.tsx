import { Plane, LogOut, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

export function Header() {
  const { user, loading, signOut, emailVerified } = useAuth();

  return (
    <header className="w-full py-6 px-6 md:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg">
            <Plane className="w-5 h-5 text-primary-foreground -rotate-45" />
          </div>
          <span className="text-xl font-bold text-foreground tracking-tight">
            Sky<span className="text-accent">Price</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Search
          </Link>
          <Link to="/alerts" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            My Alerts
          </Link>
          <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            How it works
          </a>
          <a href="#" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Support
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <ThemeToggle />
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          ) : user ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {user.email}
              </span>
              {!emailVerified && (
                <span className="text-xs text-amber-600 hidden sm:block">
                  Verify email
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={signOut}
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button asChild variant="outline" size="sm" className="border-border text-foreground hover:bg-secondary">
              <Link to="/auth">Sign In</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
