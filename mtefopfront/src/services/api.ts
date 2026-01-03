/**
 * 🌐 Configuration du client Axios pour le backend Laravel
 */
import axios, {
  AxiosHeaders,
  InternalAxiosRequestConfig,
} from "axios";

/* -------------------------------------------------------------------------- */
/* ✅ Création du client API                                                  */
/* -------------------------------------------------------------------------- */

export const apiClient = axios.create({
  // ⚠️ IMPORTANT : VITE_API_URL doit être par ex. "http://127.0.0.1:8000/api"
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/* -------------------------------------------------------------------------- */
/* 🔐 Intercepteur Request — Ajout automatique du token                       */
/* -------------------------------------------------------------------------- */

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("auth_token");

    if (token) {
      config.headers = new AxiosHeaders(config.headers);
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    return config;
  }
);

/* -------------------------------------------------------------------------- */
/* 🎯 Service — Agents Support                                               */
/* -------------------------------------------------------------------------- */

export interface Agent {
  id: number;
  user_id?: number;
  name: string;
  email?: string;
  phone?: string;
  speciality?: string;
  status?: string; // "online" | "offline"
  created_at?: string;
  updated_at?: string;
}

class AgentService {
  /**
   * 👥 Récupérer toute l’équipe support (admin only)
   */
  async getAll() {
    const res = await apiClient.get("v1/support-agents");
    return res.data.data || [];
  }

  /**
   * ➕ Ajouter un agent support manuellement (rare, mais supporté)
   */
  async create(agent: Omit<Agent, "id">) {
    const res = await apiClient.post("v1/support-agents", agent);
    return res.data.data;
  }

  /**
   * ✏️ Modifier un agent
   */
  async update(id: number | string, agent: Partial<Agent>) {
    const res = await apiClient.put(`v1/support-agents/${id}`, agent);
    return res.data.data;
  }

  /**
   * 🧷 Assigner un ticket à un agent (utilisé côté admin)
   */
  async assignToTicket(ticketId: number | string, agentId: number | string) {
    return apiClient.put(`v1/tickets/${ticketId}/assign`, {
      assigned_to: agentId,
    });
  }

  /**
   * 🔄 Basculer statut online/offline OU appliquer explicitement un statut
   */
  async toggleStatus(id: number | string, status?: "online" | "offline") {
    if (status) {
      return apiClient.patch(`v1/support-agents/${id}/status`, { status });
    }
    return apiClient.patch(`v1/support-agents/${id}/status`);
  }
}

export const agentService = new AgentService();

/* -------------------------------------------------------------------------- */
/* 🔒 Intercepteur Response — gestion 401/419 + redirection login            */
/* -------------------------------------------------------------------------- */

apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const code = error?.response?.status;
    const url = error?.config?.url || "";

    if ((code === 401 || code === 419) && !url.includes("/v1/logout")) {
      console.warn("🔐 401/419 détecté sur :", url);

      // 🟡 Pour ces routes "agent", on NE force PAS le logout automatique
      if (
        url.includes("/v1/agents/me/interventions") ||
        url.includes("/v1/maintenances/my")
      ) {
        return Promise.reject(error);
      }

      // 🔴 Déconnexion automatique pour les autres cas
      try {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
      } catch {}

      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);
