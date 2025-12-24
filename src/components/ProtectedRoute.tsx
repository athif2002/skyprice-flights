import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { logAuthState } from "@/lib/authValidation";

interface ProtectedRouteProps {
  children: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading, emailVerified } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Checking your session…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    logAuthState("Protected route redirect: unauthenticated", user, emailVerified);
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (!emailVerified) {
    logAuthState("Protected route redirect: email unverified", user, emailVerified);
    return <Navigate to="/auth" state={{ reason: "verify", from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

