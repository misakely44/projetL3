// src/services/equipmentService.ts
import { apiClient } from "./api";

export type EquipmentType = "Portable" | "Bureau" | "Écran" | "Imprimante" | "Mobile";
export type EquipmentStatus = "Disponible" | "Assigné" | "Maintenance";

export interface Equipment {
  id: number;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  serial_number: string;
  location: string;
  code?: string;
  user_name?: string;
  warranty_end?: string | null;
}

export interface CreateEquipmentPayload {
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  serial_number: string;
  location: string;
}

export const equipmentService = {
  async list(): Promise<Equipment[]> {
    const { data } = await apiClient.get("v1/equipments");
    return data;
  },

  // ✅ alias pratique pour d'autres pages (non cassant)
  async getAll(): Promise<Equipment[]> {
    return this.list();
  },

  async create(payload: CreateEquipmentPayload): Promise<Equipment> {
    const { data } = await apiClient.post("v1/equipments", payload);
    return data;
  },

  async update(
    id: number | string,
    patch: Partial<Pick<Equipment, "location" | "status" | "user_name">>
  ) {
    const { data } = await apiClient.put(`v1/equipments/${id}`, patch);
    return data as Equipment;
  },

  async transfer(id: number | string, newLocation: string, newStatus?: EquipmentStatus) {
    const payload: any = { location: newLocation };
    if (newStatus) payload.status = newStatus;
    return this.update(id, payload);
  },
};
