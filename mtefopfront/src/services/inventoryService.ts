import { apiClient } from "./api";

// === Types intégrés (pas d'import externe) ===
export type EquipmentType =
  | "Portable"
  | "Bureau"
  | "Écran"
  | "Imprimante"
  | "Mobile";

export type EquipmentStatus = "Disponible" | "Assigné" | "Maintenance";

export type CreateEquipment = {
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  serial_number: string;
  location: string;

  // 🆕 nouveaux champs facultatifs
  department_name?: string | null;
  model?: string | null;
  cpu?: string | null;
  ram?: string | null;
  storage?: string | null;
  ip_address?: string | null;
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

/** Transforme une AxiosError en Error lisible pour le toast */
function toReadableError(err: any): Error {
  // Réponse serveur reçue
  if (err?.response) {
    const status: number = err.response.status;
    const data = err.response.data;

    if (status === 422) {
      // Erreurs de validation Laravel
      if (data?.errors && typeof data.errors === "object") {
        const msgs = Object.values<string[] | string>(data.errors)
          .flat()
          .filter(Boolean) as string[];
        if (msgs.length > 0) return new Error(`(422) ${msgs.join(" | ")}`);
      }
      return new Error(`(422) ${data?.message || "Données invalides."}`);
    }

    if (status === 401)
      return new Error("(401) Non authentifié (token manquant ou expiré).");
    if (status === 403) return new Error("(403) Accès refusé.");
    if (status === 404) return new Error("(404) Ressource introuvable.");

    return new Error(`(${status}) ${data?.message || "Erreur serveur."}`);
  }

  // Requête envoyée mais pas de réponse (CORS / serveur down)
  if (err?.request) {
    return new Error(
      "Impossible de joindre le serveur (CORS / serveur indisponible). Vérifie l’URL et CORS."
    );
  }

  // Erreur JS / Axios avant envoi
  return new Error(err?.message || "Erreur réseau inconnue.");
}

// === Service API ===
export const inventoryService = {
  async list(): Promise<Equipment[]> {
    try {
      const res = await apiClient.get<Equipment[]>("/v1/equipments");
      return res.data;
    } catch (err) {
      throw toReadableError(err);
    }
  },

  async create(payload: CreateEquipment): Promise<Equipment> {
    try {
      const res = await apiClient.post<Equipment>("/v1/equipments", payload);
      return res.data;
    } catch (err) {
      throw toReadableError(err);
    }
  },
};
