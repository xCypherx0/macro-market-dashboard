import { createContext, useContext, useState, type ReactNode } from "react";

import { clearAuthSession, loadAuthSession, saveAuthSession, type AuthSession } from "./authStorage";

type AuthContextValue = {
  session: AuthSession | null;
  signIn: (session: AuthSession) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(() => loadAuthSession());

  function signIn(nextSession: AuthSession) {
    saveAuthSession(nextSession);
    setSession(nextSession);
  }

  function signOut() {
    clearAuthSession();
    setSession(null);
  }

  return <AuthContext.Provider value={{ session, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
