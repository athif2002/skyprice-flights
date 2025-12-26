import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plane, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { z } from "zod";

const authSchema = z.object({
  email: z.string().trim().email({ message: "Please enter a valid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { signIn, signUp, resetPassword, user, loading, emailVerified } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectReason = (location.state as { reason?: string } | null)?.reason;

  useEffect(() => {
    if (!loading && user && emailVerified) {
      navigate("/", { replace: true });
    }
  }, [user, loading, emailVerified, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validation = authSchema.safeParse({ email, password });
    if (!validation.success) {
      toast({
        title: "Validation Error",
        description: validation.error.errors[0].message,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          toast({
            title: "Sign in failed",
            description: error.message === "Invalid login credentials" 
              ? "Invalid email or password. Please try again."
              : error.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Welcome back!",
            description: emailVerified
              ? "You have successfully signed in."
              : "Signed in. Finish email verification to access your account.",
          });
        }
      } else {
        const { error, needsEmailVerification, userEmail } = await signUp(email, password);
        if (error) {
          toast({
            title: "Sign up failed",
            description: error.message.includes("already registered")
              ? "This email is already registered. Please sign in instead."
              : error.message,
            variant: "destructive",
          });
        } else {
          toast({
            title: needsEmailVerification ? "Verify your email" : "Account created!",
            description: needsEmailVerification
              ? `We sent a verification link to ${userEmail ?? email}. You must verify before signing in.`
              : "You have successfully signed up.",
          });
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    const validation = authSchema.pick({ email: true }).safeParse({ email });
    if (!validation.success) {
      toast({
        title: "Enter your email first",
        description: "Provide a valid email to send a reset link.",
        variant: "destructive",
      });
      return;
    }

    setResetting(true);
    const { error } = await resetPassword(email);
    if (error) {
      toast({
        title: "Reset failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Check your email",
        description: `If ${email} exists, a reset link is on the way.`,
      });
    }
    setResetting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 w-[400px] h-[400px] bg-accent/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl gradient-hero shadow-soft">
            <Plane className="w-6 h-6 text-primary-foreground -rotate-45" />
          </div>
          <span className="font-display text-2xl font-bold text-foreground tracking-tight">
            Sky<span className="text-gradient">Price</span>
          </span>
        </div>

        {/* Auth Card */}
        <div className="bg-card border border-border rounded-2xl p-8 shadow-card">
          <div className="text-center mb-8">
            <h1 className="font-display text-2xl font-bold text-foreground mb-2">
              {isLogin ? "Welcome back" : "Create an account"}
            </h1>
            <p className="text-muted-foreground">
              {isLogin
                ? "Sign in to access your saved searches"
                : "Sign up to start finding the best flight deals"}
            </p>
            {!emailVerified && user && (
              <p className="text-accent text-sm mt-2 font-medium">
                Please verify your email to continue.
              </p>
            )}
            {redirectReason === "verify" && (
              <p className="text-accent text-sm mt-2 font-medium">
                We need to verify your email before granting access.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground font-medium">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground focus:bg-background transition-colors"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground font-medium">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 bg-secondary/50 border-border text-foreground placeholder:text-muted-foreground focus:bg-background transition-colors"
                required
              />
              <p className="text-xs text-muted-foreground">
                Use at least 6 characters.
              </p>
            </div>

            <Button
              type="submit"
              variant="hero"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Sign Up"
              )}
            </Button>
          </form>

          <div className="mt-6 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={handlePasswordReset}
              className="text-primary hover:text-primary/80 font-medium transition-colors"
              disabled={resetting}
            >
              {resetting ? "Sending..." : "Forgot password?"}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              {isLogin ? "New to SkyPrice?" : "Already have an account?"}
            </p>
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="mt-2 text-sm text-primary hover:text-primary/80 font-semibold transition-colors"
            >
              {isLogin ? "Create an account" : "Sign in instead"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
