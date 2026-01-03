import { apiClient } from "./api";

export interface Agent {
  id: number | string;
  name: string;
  email: string;
  phone: string;
  speciality: string;
  status?: "online" | "offline";
}

/**
 * 🌐 Service des agents — CRUD + statut (sans delete)
 */
export const agentService = {
  /** 🔹 Récupère tous les agents */
  async getAll(): Promise<Agent[]> {
    const res = await apiClient.get("/v1/support-agents");
    const payload = res?.data;
    const list = Array.isArray(payload?.data) ? payload.data : payload;
    return list as Agent[];
  },

  /** 🔹 Crée un agent */
  async create(agent: Partial<Agent>): Promise<Agent> {
    const res = await apiClient.post("/v1/support-agents", agent);
    const payload = res?.data;
    return (payload?.data ?? payload) as Agent;
  },

  /** 🔹 Met à jour un agent (données générales) */
  async update(id: number | string, agent: Partial<Agent>): Promise<Agent> {
    const res = await apiClient.put(`/v1/support-agents/${Number(id)}`, agent);
    const payload = res?.data;
    return (payload?.data ?? payload) as Agent;
  },

  /** 🔹 Met à jour le statut (online/offline) */
  async updateStatus(id: number | string, status: "online" | "offline"): Promise<Agent> {
    const res = await apiClient.patch(`/v1/support-agents/${Number(id)}/status`, { status });
    const payload = res?.data;
    return (payload?.data ?? payload) as Agent;
  },
};
