import { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "@/services/api";

export type Role = "admin" | "support" | "user" | "agent";

export interface User {
  id: number | string;
  name: string;
  role: Role | string; // on accepte aussi une string brute du backend
  email?: string;
}

interface AuthContextType {
  user: User | null;
  setUser: (u: User | null) => void;
  logout: () => void;

  // 🔹 déjà ajouté précédemment
  signUp: (email: string, password: string) => Promise<{ error?: string }>;

  // 🔹 NOUVEAU : état de chargement utilisé dans Index.tsx
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
  signUp: async () => ({ error: "AuthProvider non initialisé" }),
  loading: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // ⬅️ on démarre en "chargement"

  // 🔁 Charger l'utilisateur depuis le localStorage au montage
  useEffect(() => {
    const raw = localStorage.getItem("auth_user");
    if (raw) {
      try {
        setUserState(JSON.parse(raw));
      } catch {
        localStorage.removeItem("auth_user");
      }
    }
    // dans tous les cas, on a fini la vérification locale
    setLoading(false);
  }, []);

  const setUser = (u: User | null) => {
    setUserState(u);
    if (u) {
      localStorage.setItem("auth_user", JSON.stringify(u));
    } else {
      localStorage.removeItem("auth_user");
    }
  };

  const logout = async () => {
    try {
      // ✅ on garde ta logique existante
      await apiClient.post("/api/v1/logout");
    } catch (error) {
      console.error("Erreur déconnexion:", error);
    } finally {
      // Nettoyer l'état local + les clés utilisées au login
      setUser(null);
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");

      // Redirection vers la page de login
      window.location.replace("/login");
    }
  };

  // ✅ fonction signUp déjà utilisée dans SignupForm
  const signUp = async (
    email: string,
    password: string
  ): Promise<{ error?: string }> => {
    try {
      const { data } = await apiClient.post("/api/v1/register", {
        email,
        password,
      });

      if (data?.user) {
        setUser(data.user);
      }
      if (data?.token) {
        localStorage.setItem("auth_token", data.token);
      }

      return {};
    } catch (error: any) {
      console.error("Erreur inscription:", error);
      return {
        error:
          error?.response?.data?.message ??
          "Erreur lors de l'inscription",
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, logout, signUp, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
