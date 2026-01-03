import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

import {
  Wrench,
  Calendar,
  CheckCircle,
  Clock,
  TrendingUp,
  Plus,
  Settings,
} from "lucide-react";

import { apiClient } from "@/services/api";
import { NewMaintenanceForm } from "@/components/forms/NewMaintenanceForm";

type MaintenanceItem = {
  id: string;
  ticket_id: number | string;
  equipment: string;
  type: string;
  date: string;
  status: "planifiée" | "en_cours" | "terminée";
  technician: string;
  priority: "high" | "medium" | "low";
  assigned_to?: number | string | null;
};

type ApiMaintenance = {
  id: number | string;
  title?: string | null;
  subject?: string | null;
  description?: string | null;

  status?: string | null; // open | in_progress | resolved | closed
  priority?: string | null; // low | medium | high | urgent ou FR

  equipment_id?: number | string | null;

  assigned_to?: number | string | null; // support_agents.id
  requester_name?: string | null;
  location?: string | null;
  department?: string | null;

  maintenance_status?: "planifiée" | "en_cours" | "terminée" | string | null;

  created_at?: string | null;
  updated_at?: string | null;

  agent_name?: string | null;
  assigned_agent_name?: string | null;
  assignee_name?: string | null;
  agent?: { name?: string | null } | null;
  assignee?: { name?: string | null } | null;
};

type ApiResponse =
  | { data?: ApiMaintenance[] | null }
  | ApiMaintenance[]
  | any;

const getStatusColor = (status: string) => {
  switch (status) {
    case "planifiée":
      return "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400";
    case "en_cours":
      return "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400";
    case "terminée":
      return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400";
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "high":
      return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400";
    case "medium":
      return "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400";
    case "low":
      return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400";
  }
};

const mapPriorityToUI = (p?: string | null): "high" | "medium" | "low" => {
  const v = (p || "").toLowerCase();

  if (
    v === "urgent" ||
    v.includes("urgent") ||
    v.includes("crit") ||
    v.includes("haute") ||
    v === "high"
  )
    return "high";

  if (v.includes("normal") || v.includes("moy") || v === "medium")
    return "medium";

  if (v.includes("basse") || v === "low") return "low";

  return "medium";
};

const pickTechnician = (t: ApiMaintenance): string => {
  return (
    t.assigned_agent_name ||
    t.assignee_name ||
    t.agent_name ||
    t.agent?.name ||
    t.assignee?.name ||
    ""
  );
};

const safeArray = (payload: ApiResponse): ApiMaintenance[] => {
  if (Array.isArray(payload)) return payload as ApiMaintenance[];
  if (payload && Array.isArray(payload.data)) return payload.data as ApiMaintenance[];
  return [];
};

const normalizeStatus = (
  m: ApiMaintenance
): "planifiée" | "en_cours" | "terminée" => {
  // ✅ priorité : maintenance_status si ton backend l’envoie (recommandé)
  const ms = (m.maintenance_status || "").toLowerCase();
  if (ms === "planifiée" || ms === "en_cours" || ms === "terminée") {
    return ms as any;
  }

  // ✅ fallback : logique basée sur assigned_to + status ticket
  // - pas assigné => planifiée
  // - assigné et status pas clôturé => en_cours
  // - clôturé/résolu => terminée
  const s = (m.status || "").toLowerCase();

  if (s === "resolved" || s === "closed" || s === "done" || s === "completed")
    return "terminée";

  if (m.assigned_to !== null && m.assigned_to !== undefined) return "en_cours";

  return "planifiée";
};

export default function Maintenance() {
  const { toast } = useToast();
  const [isNewMaintenanceOpen, setIsNewMaintenanceOpen] = useState(false);

  const [maintenanceSchedule, setMaintenanceSchedule] = useState<MaintenanceItem[]>(
    []
  );
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // ✅ Charger les maintenances depuis le endpoint dédié (tickets avec equipment_id)
  useEffect(() => {
    const fetchMaintenance = async () => {
      try {
        setLoadingSchedule(true);

        // ✅ nouveau endpoint (créé dans TicketController)
        const res = await apiClient.get<ApiResponse>("/v1/maintenances");
        const maintenances = safeArray(res.data);

        const mapped: MaintenanceItem[] = maintenances.map((t) => {
          const dateRaw = t.created_at || t.updated_at || new Date().toISOString();
          const date = String(dateRaw).slice(0, 10);

          const title = t.title || t.subject || `Maintenance équipement #${t.equipment_id}`;

          return {
            id: `M${String(t.id).padStart(3, "0")}`,
            ticket_id: t.id,
            equipment: title,
            type: "Maintenance corrective",
            date,
            status: normalizeStatus(t),
            technician: pickTechnician(t),
            priority: mapPriorityToUI(t.priority),
            assigned_to: t.assigned_to ?? null,
          };
        });

        setMaintenanceSchedule(mapped);
      } catch (error) {
        console.error("Erreur chargement maintenance", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les demandes de maintenance.",
          variant: "destructive",
        });
      } finally {
        setLoadingSchedule(false);
      }
    };

    fetchMaintenance();
  }, [toast]);

  const handlePlanning = () => {
    toast({
      title: "Planning",
      description: "Ouverture du calendrier de maintenance",
    });
  };

  const handleNewMaintenance = () => {
    setIsNewMaintenanceOpen(true);
  };

  const handleScheduleMaintenance = () => {
    setIsNewMaintenanceOpen(true);
  };

  const handleMonthlyReport = () => {
    toast({
      title: "Rapport mensuel",
      description: "Génération du rapport en cours...",
    });
  };

  const totalPlanned = maintenanceSchedule.length;
  const inProgress = maintenanceSchedule.filter((m) => m.status === "en_cours").length;
  const done = maintenanceSchedule.filter((m) => m.status === "terminée").length;

  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="p-6 space-y-6 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Maintenance & Support MTEFPLS
              </h1>
              <p className="text-muted-foreground mt-1">
                Planning et suivi des opérations de maintenance
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="gap-2 border-primary/20"
                onClick={handlePlanning}
              >
                <Calendar className="h-4 w-4" />
                Planning
              </Button>
              <Button
                className="gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg"
                onClick={handleNewMaintenance}
              >
                <Plus className="h-4 w-4" />
                Nouvelle Maintenance
              </Button>
            </div>
          </div>
        </div>

        {/* Maintenance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Maintenances planifiées"
            value={loadingSchedule ? "…" : String(totalPlanned)}
            change=""
            changeType="neutral"
            icon={Calendar}
            className="dashboard-card"
          />
          <MetricCard
            title="En cours"
            value={loadingSchedule ? "…" : String(inProgress)}
            change=""
            changeType="neutral"
            icon={Clock}
            className="dashboard-card"
          />
          <MetricCard
            title="Terminées ce mois"
            value={loadingSchedule ? "…" : String(done)}
            change=""
            changeType="positive"
            icon={CheckCircle}
            className="dashboard-card"
          />
          <MetricCard
            title="Taux de disponibilité"
            value="99.2%"
            change="+0.3% ce mois"
            changeType="positive"
            icon={TrendingUp}
            className="dashboard-card"
          />
        </div>

        {/* Planning + Actions rapides */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5" />
                  Planning de maintenance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingSchedule ? (
                  <div className="text-sm text-muted-foreground">
                    Chargement des maintenances...
                  </div>
                ) : maintenanceSchedule.length === 0 ? (
                  <div className="text-sm text-muted-foreground">
                    Aucune maintenance pour le moment.
                  </div>
                ) : (
                  maintenanceSchedule.map((maintenance) => (
                    <div
                      key={maintenance.id}
                      className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Wrench className="h-4 w-4 text-primary" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium text-primary">
                            {maintenance.id}
                          </span>
                          <Badge className={getPriorityColor(maintenance.priority)}>
                            {maintenance.priority}
                          </Badge>
                        </div>

                        <p className="text-sm font-medium text-foreground">
                          {maintenance.equipment}
                        </p>

                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {maintenance.type}
                          </span>

                          {/* ✅ IMPORTANT : ne pas afficher en cours tant que pas assigné */}
                          <span className="text-xs text-muted-foreground">
                            {maintenance.assigned_to
                              ? maintenance.technician
                                ? `Assigné à : ${maintenance.technician}`
                                : "Assigné"
                              : "Non assigné"}
                          </span>

                          <span className="text-xs text-muted-foreground">
                            {maintenance.date}
                          </span>
                        </div>
                      </div>

                      <Badge className={getStatusColor(maintenance.status)}>
                        {maintenance.status === "planifiée" && "📅 Planifiée"}
                        {maintenance.status === "en_cours" && "🔧 En cours"}
                        {maintenance.status === "terminée" && "✅ Terminée"}
                      </Badge>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-items gap-2">
                  <Settings className="h-5 w-5" />
                  Actions rapides
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={handleScheduleMaintenance}
                >
                  <Calendar className="h-4 w-4" />
                  Planifier maintenance
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={handleMonthlyReport}
                >
                  <CheckCircle className="h-4 w-4" />
                  Rapport mensuel
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <NewMaintenanceForm
        open={isNewMaintenanceOpen}
        onOpenChange={setIsNewMaintenanceOpen}
        equipments={maintenanceSchedule.map((m) => ({
          id: m.id,
          name: m.equipment,
        }))}
      />
    </DashboardLayout>
  );
}
