import { User } from "@supabase/supabase-js";

export function describeAuthState(user: User | null, emailVerified: boolean) {
  return {
    email: user?.email ?? null,
    id: user?.id ?? null,
    verified: emailVerified,
  };
}

export function logAuthState(message: string, user: User | null, emailVerified: boolean) {
  // Lightweight runtime check to help diagnose guard state without formal tests.
  console.info(message, describeAuthState(user, emailVerified));
}

