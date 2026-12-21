import { createContext, useContext, useEffect, useState } from "react";
import {
  API_BASE_URL,
  AUTH_UNAUTHORIZED_EVENT,
  TOKEN_STORAGE_KEY,
} from "../api";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

type AuthResult = {
  ok: boolean;
  message?: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  ready: boolean;
  authError: string;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  logOut: () => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.email === "string"
  );
}

function detailMessage(value: unknown, fallback: string): string {
  if (!value || typeof value !== "object" || !("detail" in value)) return fallback;
  const detail = value.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => item && typeof item === "object" && "msg" in item ? item.msg : null)
      .filter((message): message is string => typeof message === "string");
    if (messages.length) return messages.join(" ");
  }
  return fallback;
}

type AuthResponse = {
  access_token: string;
  user: AuthUser;
};

function isAuthResponse(value: unknown): value is AuthResponse {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return typeof record.access_token === "string" && isAuthUser(record.user);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      setAuthError("Your session expired. Please sign in again.");
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);

    async function validateSavedSession() {
      const endpoint = `${API_BASE_URL}/auth/me`;
      let response: Response;
      try {
        const token = localStorage.getItem(TOKEN_STORAGE_KEY);
        if (!token) return;

        response = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch (error) {
        console.error(`[Auth] GET ${endpoint} could not reach the backend`, error);
        if (active) {
          setAuthError(
            `Could not reach the authentication service at ${endpoint}. Check that the backend is running and allows http://localhost:5177.`,
          );
        }
        return;
      }

      let data: unknown;
      try {
        data = await response.json();
      } catch (error) {
        console.error(`[Auth] GET ${endpoint} returned unreadable JSON (HTTP ${response.status})`, error);
        if (active) setAuthError(`The backend at ${endpoint} returned unreadable data (HTTP ${response.status}).`);
        return;
      }

      if (!active) return;
      if (!response.ok) {
        console.error(`[Auth] GET ${endpoint} returned HTTP ${response.status}`, { detail: data });
        if (response.status === 401) {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
          setAuthError("Your session expired. Please sign in again.");
        } else {
          setAuthError(detailMessage(data, `Could not validate your session (HTTP ${response.status}).`));
        }
        return;
      }
      if (!isAuthUser(data)) {
        console.error(`[Auth] GET ${endpoint} returned an invalid response (HTTP ${response.status})`, data);
        setAuthError("The authentication service returned an invalid user profile.");
        return;
      }
      setUser(data);
    }

    void validateSavedSession().finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, []);

  async function authenticate(path: "login" | "signup", body: Record<string, string>): Promise<AuthResult> {
    const endpoint = `${API_BASE_URL}/auth/${path}`;
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    } catch (error) {
      console.error(`[Auth] POST ${endpoint} could not reach the backend`, error);
      return {
        ok: false,
        message: `Could not reach the authentication service at ${endpoint}. Check that FastAPI is running on port 8897 and allows http://localhost:5177.`,
      };
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch (error) {
      console.error(`[Auth] POST ${endpoint} returned unreadable JSON (HTTP ${response.status})`, error);
      return {
        ok: false,
        message: `The backend at ${endpoint} responded with HTTP ${response.status}, but its response could not be read.`,
      };
    }

    if (!response.ok) {
      const message = detailMessage(
        data,
        `${path === "signup" ? "Signup" : "Login"} failed (HTTP ${response.status}).`,
      );
      console.error(`[Auth] POST ${endpoint} returned HTTP ${response.status}`, { detail: data });
      return { ok: false, message };
    }
    if (!isAuthResponse(data)) {
      console.error(`[Auth] POST ${endpoint} returned an invalid response (HTTP ${response.status})`, data);
      return { ok: false, message: "The authentication service returned an invalid response." };
    }

    try {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token);
    } catch (error) {
      console.error(`[Auth] POST ${endpoint} succeeded (HTTP ${response.status}), but the token could not be saved`, error);
      return {
        ok: false,
        message: "Your account request succeeded, but this browser could not save your session. Check browser storage settings and sign in again.",
      };
    }

    setUser(data.user);
    setAuthError("");
    return { ok: true };
  }

  function signIn(email: string, password: string): Promise<AuthResult> {
    return authenticate("login", { email: email.trim(), password });
  }

  function signUp(name: string, email: string, password: string): Promise<AuthResult> {
    return authenticate("signup", { name: name.trim(), email: email.trim(), password });
  }

  function logOut(): boolean {
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      setAuthError("");
      return true;
    } catch {
      setAuthError("Could not clear the access token from this browser.");
      return false;
    }
  }

  const value = { user, ready, authError, signIn, signUp, logOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider.");
  return value;
}
