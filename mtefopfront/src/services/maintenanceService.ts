import { apiClient } from "./api";

export interface Maintenance {
  id: number | string;
  code: string;
  title: string;
  description?: string;
  status: "planned" | "in_progress" | "done" | "completed";
  created_at?: string;
  updated_at?: string;
  equipment_name?: string;
}

export const maintenanceService = {
  /** 🔹 Récupérer les maintenances assignées à l’agent connecté */
  async getMyMaintenances() {
    // ❌ AVANT : "/api/v1/maintenances/my" → faisait .../api/api/v1/...
    const { data } = await apiClient.get("/v1/maintenances/");
    return data;
  },

  /** 🔹 Mettre à jour l’état d’une maintenance (en cours, terminée, etc.) */
  async updateMaintenance(
    id: number | string,
    updates: Partial<Maintenance>
  ) {
    // ❌ AVANT : `/api/v1/maintenances/${id}`
    const { data } = await apiClient.patch(`/v1/maintenances/${id}`, updates);
    return data;
  },
};
