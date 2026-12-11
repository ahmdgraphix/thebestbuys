import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";

import { getSupabaseClient, upsertGoogleUserToSupabase } from "@/lib/supabase-sync";

const OPERATOR_SESSION_KEY = "bestbuys:operator-auth:v1";

export type CustomerAuthUser = {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string;
  provider: string;
};

type OperatorSession = {
  username: string;
  loggedInAt: string;
};

type AuthContextValue = {
  // Storefront customer Google auth
  customerUser: CustomerAuthUser | null;
  authLoading: boolean;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOutGoogle: () => Promise<void>;

  // Portal operator auth (admin / admin123)
  isOperatorAuthenticated: boolean;
  operatorUsername: string | null;
  loginOperator: (
    username: string,
    password: string,
  ) => { ok: boolean; error?: string };
  logoutOperator: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapSupabaseUser(user: User | null | undefined): CustomerAuthUser | null {
  if (!user) return null;
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    (typeof meta["full_name"] === "string" && meta["full_name"]) ||
    (typeof meta["name"] === "string" && meta["name"]) ||
    user.email?.split("@")[0] ||
    "Best Buys Shopper";
  const avatarUrl =
    (typeof meta["avatar_url"] === "string" && meta["avatar_url"]) ||
    (typeof meta["picture"] === "string" && meta["picture"]) ||
    "";
  return {
    id: user.id,
    email: user.email ?? "",
    fullName,
    avatarUrl,
    provider: String(user.app_metadata?.["provider"] ?? "google"),
  };
}

function parseOperatorSession(raw: string | null): OperatorSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<OperatorSession>;
    if (parsed.username === "admin") {
      return {
        username: "admin",
        loggedInAt: String(parsed.loggedInAt ?? ""),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customerUser, setCustomerUser] = useState<CustomerAuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [operatorSession, setOperatorSession] = useState<OperatorSession | null>(null);

  useEffect(() => {
    setOperatorSession(
      parseOperatorSession(window.localStorage.getItem(OPERATOR_SESSION_KEY)),
    );

    const handleStorage = (e: StorageEvent) => {
      if (e.key === OPERATOR_SESSION_KEY) {
        setOperatorSession(parseOperatorSession(e.newValue));
      }
    };
    window.addEventListener("storage", handleStorage);

    const client = getSupabaseClient();
    if (!client) {
      setAuthLoading(false);
      return () => window.removeEventListener("storage", handleStorage);
    }

    let unsub: (() => void) | undefined;
    client.auth
      .getSession()
      .then(({ data }) => {
        const mapped = mapSupabaseUser(data.session?.user);
        setCustomerUser(mapped);
        if (mapped) {
          void upsertGoogleUserToSupabase(mapped);
        }
      })
      .catch(() => {
        // ignore network errors on offline boot
      })
      .finally(() => setAuthLoading(false));

    const { data: sub } = client.auth.onAuthStateChange((_event, session) => {
      const mapped = mapSupabaseUser(session?.user);
      setCustomerUser(mapped);
      if (mapped) {
        void upsertGoogleUserToSupabase(mapped);
      }
    });
    unsub = () => sub.subscription.unsubscribe();

    return () => {
      window.removeEventListener("storage", handleStorage);
      unsub?.();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      return {
        ok: false,
        error:
          "Supabase key for sgzemltbnermlbuqsapr is missing. Add it in Admin -> Supabase DB or .env.",
      };
    }
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        ...(typeof window !== "undefined"
          ? { options: { redirectTo: window.location.href } }
          : {}),
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Google sign-in failed",
      };
    }
  }, []);

  const signOutGoogle = useCallback(async () => {
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch {
        // ignore network errors
      }
    }
    setCustomerUser(null);
  }, []);

  const loginOperator = useCallback((username: string, password: string) => {
    const normalizedUser = username.trim().toLowerCase();
    if (normalizedUser === "admin" && password === "admin123") {
      const session: OperatorSession = {
        username: "admin",
        loggedInAt: new Date().toISOString(),
      };
      window.localStorage.setItem(OPERATOR_SESSION_KEY, JSON.stringify(session));
      setOperatorSession(session);
      return { ok: true };
    }
    return {
      ok: false,
      error: "Invalid credentials. Use username admin and password admin123.",
    };
  }, []);

  const logoutOperator = useCallback(() => {
    window.localStorage.removeItem(OPERATOR_SESSION_KEY);
    setOperatorSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      customerUser,
      authLoading,
      signInWithGoogle,
      signOutGoogle,
      isOperatorAuthenticated: Boolean(operatorSession),
      operatorUsername: operatorSession?.username ?? null,
      loginOperator,
      logoutOperator,
    }),
    [
      authLoading,
      customerUser,
      loginOperator,
      logoutOperator,
      operatorSession,
      signInWithGoogle,
      signOutGoogle,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useOptionalAuth(): AuthContextValue | null {
  return useContext(AuthContext);
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
