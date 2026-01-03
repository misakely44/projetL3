// src/services/officeService.ts
import { apiClient } from "./api";

export interface Office {
  id: number | string;
  code: string;
  label: string;
  created_at?: string;
  updated_at?: string;
}

export interface OfficePayload {
  code: string;
  label: string;
}

export const officeService = {
  async list(q?: string): Promise<Office[]> {
    const { data } = await apiClient.get<Office[]>("/v1/offices", {
      params: q ? { q } : undefined,
    });
    return data;
  },

  async create(payload: OfficePayload): Promise<Office> {
    const { data } = await apiClient.post<Office>("/v1/offices", payload);
    return data;
  },

  async update(id: number | string, payload: OfficePayload): Promise<Office> {
    const { data } = await apiClient.put<Office>(`/v1/offices/${id}`, payload);
    return data;
  },

  async remove(id: number | string): Promise<void> {
    await apiClient.delete(`/v1/offices/${id}`);
  },
};
