import { apiClient } from "./api";

export type EquipmentsByType = Record<string, number>;

export interface DashboardStats {
  tickets_open: number;
  tickets_in_progress: number;
  tickets_resolved_today: number;
  tickets_new_today: number;

  equipments_total: number;
  equipments_stock: number;
  equipments_assigned: number;
  equipments_maintenance: number;

  users_total: number;

  support_agents_total: number;     // ✅ requis
  equipments_by_type: EquipmentsByType; // ✅ requis

  avg_resolution_hours: number;
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    const res = await apiClient.get("/v1/dashboard/stats");
    return res.data;
  },
};
