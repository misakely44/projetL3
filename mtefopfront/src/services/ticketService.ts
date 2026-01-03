import { apiClient } from "./api"

/**
 * 🧾 Interface principale (doit correspondre au modèle Laravel)
 */
export interface Ticket {
  id: number | string
  title: string
  description?: string
  category: string
  priority: "low" | "medium" | "high" | "urgent"
  status: "open" | "in_progress" | "resolved" | "closed"
  requester_name: string
  requester_email?: string
  location?: string
  department?: string
  assigned_to?: string | number
  created_at?: string
  updated_at?: string
  resolved_at?: string | null
}

/**
 * ✍️ Interfaces pour la création / mise à jour
 *
 * 👉 Pour ne pas casser ton code existant :
 * - le portail utilisateur peut envoyer : subject, description, priority, ...
 * - l’admin peut encore utiliser : title, category, ...
 * Le service se charge de mapper vers l’API Laravel.
 */
export interface CreateTicketData {
  /** Utilisé côté portail utilisateur */
  subject?: string

  /** Utilisé côté admin (ancien code) */
  title?: string

  description?: string

  /** Optionnel, si tu veux quand même envoyer une catégorie */
  category?: string

  /** Valeurs envoyées par le front (souvent "high", "medium", etc.) */
  priority: "low" | "medium" | "high" | "urgent"

  requester_name?: string
  requester_email?: string
  location?: string
  department?: string
}

export interface UpdateTicketData {
  title?: string
  description?: string
  status?: "open" | "in_progress" | "resolved" | "closed"
  category?: string
  priority?: "low" | "medium" | "high" | "urgent"
  assigned_to?: string | number
  location?: string
  department?: string

  /** 🔧 Correction TypeScript : ajout de resolved_at */
  resolved_at?: string | null
}

/**
 * 📊 Interface des statistiques globales du tableau de bord
 */
export interface DashboardStats {
  total: number
  open: number
  in_progress: number
  closed: number
  resolved_today: number
  new_today: number
}

/**
 * 🎯 Service principal : communication avec l’API Laravel (v1)
 */
class TicketService {
  /** 📦 Récupère tous les tickets */
  async getTickets(): Promise<Ticket[]> {
    try {
      const response = await apiClient.get<{ data: Ticket[] }>("/v1/tickets")
      if (!response.data?.data) throw new Error("Réponse vide du backend")
      console.log("🎯 Tickets reçus :", response.data.data)
      return response.data.data
    } catch (error: any) {
      console.error("❌ Erreur lors de la récupération des tickets:", error)
      throw error
    }
  }

  /** 🔍 Récupère un ticket par ID */
  async getTicketById(id: number): Promise<Ticket> {
    const response = await apiClient.get<{ data: Ticket }>(`/v1/tickets/${id}`)
    return response.data?.data!
  }

  /** 🔍 Récupère un ticket par CODE */
  async getTicketByCode(code: string): Promise<Ticket> {
    const response = await apiClient.get<{ data: Ticket }>(
      `/v1/tickets/by-code/${encodeURIComponent(code)}`
    )
    return response.data?.data!
  }

  /**
   * 🔁 Récupère un ticket par identifiant mixte (ID ou code)
   */
  async getTicket(idOrCode: number | string): Promise<Ticket> {
    const asString = String(idOrCode)
    const isNumeric = typeof idOrCode === "number" || /^\d+$/.test(asString)

    if (isNumeric) {
      const response = await apiClient.get<{ data: Ticket }>(
        `/v1/tickets/${Number(idOrCode)}`
      )
      return response.data?.data!
    }

    const response = await apiClient.get<{ data: Ticket }>(
      `/v1/tickets/by-code/${encodeURIComponent(asString)}`
    )
    return response.data?.data!
  }

  /**
   * ➕ Crée un ticket (portail utilisateur ou admin)
   *
   * 👉 Le contrôleur Laravel attend :
   *  - subject
   *  - description
   *  - priority
   *  - requester_name (optionnel)
   *  - location (optionnel)
   *  - department (optionnel)
   */
  async createTicket(ticket: CreateTicketData): Promise<Ticket> {
    try {
      // On accepte soit "subject" (user portal) soit "title" (ancien code)
      const subject = ticket.subject ?? ticket.title

      if (!subject) {
        throw new Error(
          "Le champ 'subject' (ou 'title') est obligatoire pour créer un ticket."
        )
      }

      const payload = {
        subject,
        description: ticket.description ?? "",
        priority: ticket.priority,
        requester_name:
          ticket.requester_name ??
          ticket.requester_email ??
          "Utilisateur portail",
        location: ticket.location,
        department: ticket.department,
        // Tu peux encore envoyer une catégorie si tu veux
        category: ticket.category,
      }

      const response = await apiClient.post<{ data: Ticket }>(
        "/v1/tickets",
        payload
      )
      console.log("✅ Ticket créé :", response.data?.data)
      return response.data?.data!
    } catch (error: any) {
      console.error("❌ Erreur création ticket:", error.response?.data || error)
      throw new Error(
        error.response?.data?.message ||
          "Erreur réseau : impossible de contacter le backend Laravel."
      )
    }
  }

  /** ✏️ Met à jour un ticket */
  async updateTicket(
    id: number | string,
    updates: UpdateTicketData
  ): Promise<Ticket> {
    try {
      const response = await apiClient.put<{ data: Ticket }>(
        `/v1/tickets/${id}`,
        updates
      )
      console.log("✏️ Ticket mis à jour:", response.data?.data)
      return response.data?.data!
    } catch (error: any) {
      console.error("❌ Erreur update ticket:", error)
      throw error
    }
  }

  /** 👨‍🔧 Assigner un ticket à un agent support (côté ADMIN) */
  async assignTicket(
    id: number | string,
    supportAgentId: number | string
  ): Promise<Ticket> {
    try {
      const response = await apiClient.put<{ data: Ticket }>(
        `/v1/tickets/${id}/assign`,
        { assigned_to: supportAgentId }
      )
      console.log("👨‍🔧 Ticket assigné:", response.data?.data)
      return response.data?.data!
    } catch (error: any) {
      console.error("❌ Erreur assignation ticket:", error.response?.data || error)
      throw error
    }
  }

  /** 🗑️ Supprime un ticket */
  async deleteTicket(id: number | string) {
    try {
      const response = await apiClient.delete(`/v1/tickets/${id}`)
      console.log("🗑️ Ticket supprimé:", response)
      return response.data
    } catch (error: any) {
      console.error("❌ Erreur suppression ticket:", error)
      throw error
    }
  }

  /** 📊 Statistiques globales */
  async getTicketsStats(): Promise<DashboardStats> {
    try {
      const response = await apiClient.get<{ data: DashboardStats }>(
        "/v1/tickets/stats"
      )
      const data =
        response.data?.data || {
          total: 0,
          open: 0,
          in_progress: 0,
          closed: 0,
          resolved_today: 0,
          new_today: 0,
        }
      console.log("📊 Stats:", data)
      return data
    } catch (error: any) {
      console.error("❌ Erreur stats globales:", error)
      throw error
    }
  }

  /** 📅 Statistiques du jour (alias) */
  async getTodayStats(): Promise<DashboardStats> {
    try {
      const response = await apiClient.get<{ data: DashboardStats }>(
        "/v1/tickets/stats"
      )
      return response.data?.data!
    } catch (error: any) {
      console.error("❌ Erreur stats jour:", error)
      throw error
    }
  }

  /** 🔧 Tickets assignés à l’agent connecté */
  async getMyInterventions(): Promise<any[]> {
    const res = await apiClient.get<{ data: any[] }>(
      "/v1/agents/me/interventions"
    )
    return res.data.data
  }

  async getMyTickets(): Promise<any[]> {
    return this.getMyInterventions()
  }

  /** 👨‍🔧 Marquer un ticket comme terminé */
  async completeTicket(id: number | string, resolution_note?: string) {
    const res = await apiClient.put<{ data: any }>(
      `/v1/tickets/${id}/complete`,
      { resolution_note }
    )
    return res.data.data
  }

  /** 📦 Demande de pièces */
  async requestPart(
    id: number | string,
    items: { ref: string; qty: number; note?: string }[],
    note?: string
  ) {
    const res = await apiClient.put<{ data: any }>(
      `/v1/tickets/${id}/part-request`,
      { items, note }
    )
    return res.data.data
  }

    async getMyAssignedTickets(): Promise<Ticket[]> {
    const { data } = await apiClient.get<Ticket[]>("/v1/agents/me/interventions")
    return data
  }
}

export const ticketService = new TicketService()
