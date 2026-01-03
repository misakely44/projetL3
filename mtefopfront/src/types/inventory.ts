// src/types/inventory.ts
export type EquipmentType = "Portable" | "Bureau" | "Écran" | "Imprimante" | "Mobile";
export type EquipmentStatus = "Disponible" | "Assigné" | "Maintenance";

export type CreateEquipment = {
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  serial_number: string;
  location: string;
};

export interface Equipment extends CreateEquipment {
  id: number | string;
  asset_id?: string | null;
  warranty_end?: string | null;
  user_id?: number | null;
  user_name?: string | null;
  created_at?: string;
  updated_at?: string;
}
