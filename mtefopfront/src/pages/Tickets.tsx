import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { TicketsList } from "@/components/dashboard/TicketsList";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ticketService } from "@/services/ticketService";
import { agentService, Agent } from "@/services/agentService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  AlertCircle,
  Clock,
  CheckCircle,
  Filter,
  Timer,
  Pencil,
  Users,
} from "lucide-react";

/** 🧩 Type pour les statistiques journalières (front) */
interface DailyStats {
  newTickets: number;
  closedTickets: number; // tickets résolus aujourd'hui
  openTickets: number;
  inProgressTickets: number;
}

export default function Tickets() {
  const { toast } = useToast();

  const [dailyStats, setDailyStats] = useState<DailyStats>({
    newTickets: 0,
    closedTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
  });

  const [agents, setAgents] = useState<Agent[]>([]);

  // ✅ requests doit être DANS le composant (pas avant les imports)
  const [requests, setRequests] = useState<any[]>([]);

  // 🆕 États pour modification d’agent
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);

  // 📊 Chargement initial
  useEffect(() => {
    fetchDailyStats();
    fetchAgents();

    const handleUpdate = () => fetchDailyStats();
    window.addEventListener("ticketCreated", handleUpdate);
    return () => window.removeEventListener("ticketCreated", handleUpdate);
  }, []);

  // 🔢 Stats — maintenant basées sur /v1/tickets/stats
  const fetchDailyStats = async () => {
    try {
      const stats = await ticketService.getTicketsStats();
      // stats = { total, open, in_progress, closed, resolved_today, new_today }
      setDailyStats({
        newTickets: stats.new_today,
        closedTickets: stats.resolved_today,
        openTickets: stats.open,
        inProgressTickets: stats.in_progress,
      });
    } catch (error) {
      console.error("Erreur récupération stats:", error);
      toast({
        title: "Erreur",
        description: "Impossible de récupérer les statistiques du jour.",
        variant: "destructive",
      });
    }
  };

  // 👥 Agents
  const fetchAgents = async () => {
    try {
      const data = await agentService.getAll();
      setAgents(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Erreur lors du chargement des agents:", error);
    }
  };

  // ✏️ Mise à jour agent
  const handleUpdateAgent = async () => {
    if (!editingAgent) return;
    try {
      await agentService.update(editingAgent.id, editingAgent);
      toast({ title: "✏️ Agent mis à jour avec succès" });
      setEditingAgent(null);
      fetchAgents();
    } catch (error) {
      toast({
        title: "❌ Erreur lors de la mise à jour",
        variant: "destructive",
      });
    }
  };

  const handleFilter = () => {
    toast({
      title: "Filtres",
      description: "Ouverture des options de filtrage",
    });
  };

  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="p-6 space-y-6 animate-fade-in">
        {/* 🔹 En-tête */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Support & Tickets
              </h1>
              <p className="text-muted-foreground mt-1">
                Support technique du Ministère du Travail, de l’Emploi et de la
                Fonction Publique
              </p>
            </div>

            {/* ✅ Il ne reste que Filtrer */}
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="gap-2 border-primary/20"
                onClick={handleFilter}
              >
                <Filter className="h-4 w-4" /> Filtrer
              </Button>
            </div>
          </div>
        </div>

        {/* 🔹 Statistiques principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Tickets ouverts"
            value={dailyStats.openTickets.toString()}
            changeType="neutral"
            icon={AlertCircle}
            className="dashboard-card"
          />
          <MetricCard
            title="En cours de traitement"
            value={dailyStats.inProgressTickets.toString()}
            changeType="positive"
            icon={Clock}
            className="dashboard-card"
          />
          <MetricCard
            title="Résolus aujourd'hui"
            value={dailyStats.closedTickets.toString()}
            changeType="positive"
            icon={CheckCircle}
            className="dashboard-card"
          />
          <MetricCard
            title="Nouveaux tickets aujourd'hui"
            value={dailyStats.newTickets.toString()}
            changeType="positive"
            icon={Timer}
            className="dashboard-card"
          />
        </div>

        {/* 🔹 Section principale */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <TicketsList />
          </div>

          {/* 🔹 Équipe Support */}
          <div className="space-y-6">
            <Card className="dashboard-card">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" /> Équipe Support
                </CardTitle>

                {/* ✅ Bouton Ajouter supprimé */}
              </CardHeader>

              <CardContent className="space-y-3">
                {agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="flex items-center gap-3 border-b pb-2 justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary-glow/20 rounded-full flex items-center justify-center">
                        <span className="text-xs font-semibold text-primary">
                          {agent.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </span>
                      </div>

                      <div>
                        <p className="text-sm font-medium">{agent.name}</p>

                        <p className="text-xs text-muted-foreground flex items-center gap-2">
                          {/* ✅ Statut affichage seulement */}
                          <span className="inline-flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${
                                agent.status === "online"
                                  ? "bg-green-500"
                                  : "bg-gray-400"
                              }`}
                            />
                            {agent.status === "online"
                              ? "En ligne"
                              : "Hors ligne"}
                          </span>
                          • {agent.speciality || "Support général"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* ✅ Toujours possible de modifier (si tu veux enlever aussi, dis-moi) */}
                      <button
                        onClick={() => setEditingAgent(agent)}
                        className="p-1 rounded hover:bg-muted transition inline-flex"
                        title="Modifier l’agent"
                        aria-label="Modifier l’agent"
                      >
                        <Pencil className="w-4 h-4 text-blue-500 hover:text-blue-700" />
                      </button>

                      {/* ✅ Toggle supprimé (on ne peut plus changer le statut) */}
                    </div>
                  </div>
                ))}

                {agents.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Aucun agent disponible.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* 🟡 Dialog modification */}
      {editingAgent && (
        <Dialog open={!!editingAgent} onOpenChange={() => setEditingAgent(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Modifier l’agent</DialogTitle>
            </DialogHeader>

            <div className="space-y-3 mt-3">
              <Input
                placeholder="Nom"
                value={editingAgent.name}
                onChange={(e) =>
                  setEditingAgent({ ...editingAgent, name: e.target.value })
                }
              />
              <Input
                type="email"
                placeholder="Email"
                value={editingAgent.email}
                onChange={(e) =>
                  setEditingAgent({ ...editingAgent, email: e.target.value })
                }
              />
              <Input
                type="text"
                placeholder="Téléphone"
                value={editingAgent.phone}
                maxLength={10}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setEditingAgent({ ...editingAgent, phone: value });
                }}
              />
              <select
                className="w-full border border-input rounded-md p-2 text-sm"
                value={editingAgent.speciality}
                onChange={(e) =>
                  setEditingAgent({
                    ...editingAgent,
                    speciality: e.target.value,
                  })
                }
              >
                <option value="">Sélectionner une spécialité</option>
                <option value="Logiciel">Logiciel</option>
                <option value="Matériel et Réseaux">Matériel et Réseaux</option>
              </select>

              <Button
                onClick={handleUpdateAgent}
                className="w-full bg-blue-600 text-white"
              >
                Mettre à jour
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
