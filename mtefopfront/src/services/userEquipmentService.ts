import { apiClient } from "@/services/api";

export interface UserEquipment {
  id: number | string;
  name: string;
  type: string;
  status: string;
  serial_number: string;
  location: string;
}

export const userEquipmentService = {
  async list(): Promise<UserEquipment[]> {
    const { data } = await apiClient.get("/v1/my-equipments");
    return data;
  },
};
