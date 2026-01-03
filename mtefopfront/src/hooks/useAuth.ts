import { useEffect, useState } from "react";
import { authService, Session } from "@/services/authService";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // ⬅️ Chargement initial
  useEffect(() => {
    async function load() {
      const { session, error } = await authService.getSession();
      if (!error) {
        setSession(session);
      }
      setLoading(false);
    }
    load();
  }, []);

  return {
    user: session?.user || null,
    token: session?.token || null,
    loading,
  };
}
