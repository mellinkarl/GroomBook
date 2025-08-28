import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { AuthUser, Role } from "./types";
import { getCurrentUser, fetchAuthSession, signOut } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";

type AuthContextValue = {
  user: AuthUser | null;
  // keep the API shape; AuthPanel handles sign-in
  login: (opts: { name: string; role: Role }) => void;
  logout: () => Promise<void>;
  loading: boolean;
};

// Map Cognito groups -> Role. Return undefined if none.
function mapGroupsToRole(groups?: string[]): Role | undefined {
  if (!groups || groups.length === 0) return undefined;
  if (groups.includes("OWNER")) return "OWNER";
  if (groups.includes("GROOMER")) return "GROOMER";
  return undefined;
}

async function readSessionUser(): Promise<AuthUser | null> {
  try {
    // throws if not signed in
    const cu = await getCurrentUser();
    const sess = await fetchAuthSession();
    const id = sess.tokens?.idToken?.payload as Record<string, any> | undefined;
    if (!id) return null;

    const sub: string = (id["sub"] as string) ?? cu.userId ?? cu.username;
    const username: string = (id["cognito:username"] as string) ?? cu.username ?? sub;
    const emailClaim: string | undefined = id["email"] as string | undefined;
    const role = mapGroupsToRole(id["cognito:groups"] as string[] | undefined);

    // Build to AuthUser shape
    // If AuthUser.role is optional, omit when role is undefined.
    const base = {
      id: sub,
      name: emailClaim ?? username, // prefer email as display, fallback to username
    };

    return role ? ({ ...base, role } as AuthUser) : ({ ...base } as AuthUser);
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate on mount
  useEffect(() => {
    (async () => {
      setLoading(true);
      setUser(await readSessionUser());
      setLoading(false);
    })();
  }, []);

  // Listen for Amplify auth Hub events
  useEffect(() => {
    const unsub = Hub.listen("auth", async ({ payload }) => {
      const event = payload?.event as
        | "signedIn"
        | "signedOut"
        | "tokenRefresh"
        | "signInWithRedirect"
        | "signInWithRedirect_failure"
        | "tokenRefresh_failure"
        | "customOAuthState"
        | undefined;

      if (event === "signedIn" || event === "tokenRefresh") {
        setUser(await readSessionUser());
      } else if (event === "signedOut") {
        setUser(null);
      }
      // Other events (redirect/OAuth) don't apply to your custom form flow.
    });
    return () => unsub();
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    // no-op; real sign-in is via AuthPanel
    login: () => {},
    logout: async () => {
      await signOut();
      setUser(null);
    },
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
