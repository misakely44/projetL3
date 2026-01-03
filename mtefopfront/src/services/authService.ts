import { apiClient } from "./api";

/** Rôles disponibles (côté backend: ADMIN / SUPPORT / USER) */
export type UserRole = "ADMIN" | "SUPPORT" | "USER";

export interface AppUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: AppUser | null;
  token?: string;
  error: any;
}

export interface Session {
  user: AppUser;
  token: string;
  expires_at: string;
}

const TOKEN_KEY = "mtefop_token";

/** Gestion du token dans localStorage + header Axios */
function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    localStorage.removeItem(TOKEN_KEY);
    delete apiClient.defaults.headers.common["Authorization"];
  }
}

function getAuthToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY) || null;
  if (token) {
    apiClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  }
  return token;
}

class AuthService {
  /**
   * 🔐 Login Laravel
   */
  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<{
        user: AppUser;
        token: string;
      }>("/api/v1/login", { email, password });

      const { user, token } = response.data;

      setAuthToken(token);

      return { user, token, error: null };
    } catch (error: any) {
      return { user: null, error };
    }
  }

  /**
   * 🚪 Logout Laravel
   */
  async signOut(): Promise<{ error: any }> {
    const token = getAuthToken();
    if (!token) {
      setAuthToken(null);
      return { error: null };
    }

    try {
      await apiClient.post("/api/v1/logout");
      setAuthToken(null);
      return { error: null };
    } catch (error) {
      // Même si l'API échoue, on nettoie le token côté front
      setAuthToken(null);
      return { error };
    }
  }

  /**
   * 👤 Récupérer la session courante (user + token)
   */
  async getSession(): Promise<{ session: Session | null; error: any }> {
    const token = getAuthToken();

    if (!token) {
      return { session: null, error: null };
    }

    try {
      const response = await apiClient.get<AppUser>("/api/v1/me");
      const user = response.data;

      return {
        session: {
          user,
          token,
          // Expiration fictive dans 7 jours, juste pour ton front
          expires_at: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
          ).toISOString(),
        },
        error: null,
      };
    } catch (error) {
      // Si le token n'est plus valide
      setAuthToken(null);
      return { session: null, error };
    }
  }
}

export const authService = new AuthService();
