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
      <div className="min-h-screen gradient-sky flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-sky flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg">
            <Plane className="w-6 h-6 text-primary-foreground -rotate-45" />
          </div>
          <span className="text-2xl font-bold text-foreground tracking-tight">
            Sky<span className="text-gradient">Price</span>
          </span>
        </div>

        {/* Auth Card */}
        <div className="glass rounded-2xl p-8 shadow-card">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-2">
              {isLogin ? "Welcome back" : "Create an account"}
            </h1>
            <p className="text-muted-foreground">
              {isLogin
                ? "Sign in to access your saved searches"
                : "Sign up to start finding the best flight deals"}
            </p>
            {!emailVerified && user && (
              <p className="text-amber-600 text-sm mt-2">
                Please verify your email to continue.
              </p>
            )}
            {redirectReason === "verify" && (
              <p className="text-amber-600 text-sm mt-2">
                We need to verify your email before granting access.
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
                required
              />
              <p className="text-xs text-muted-foreground">
                Use at least 6 characters. Repeated failed attempts may be rate limited.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full gradient-sunset text-accent-foreground font-semibold"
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

          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={handlePasswordReset}
              className="text-muted-foreground hover:text-foreground transition-colors"
              disabled={resetting}
            >
              {resetting ? "Sending..." : "Forgot password?"}
            </button>
            <span className="text-muted-foreground">
              {isLogin ? "Need an account?" : "Have an account?"}
            </span>
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
