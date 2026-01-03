import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { EquipmentChart } from "@/components/dashboard/EquipmentChart";
import { DashboardEquipmentsTable } from "@/components/dashboard/DashboardEquipmentsTable";

import { Computer, TicketIcon, Users, TrendingUp } from "lucide-react";

import { dashboardService, DashboardStats } from "@/services/dashboardService";
import { equipmentService, Equipment } from "@/services/equipmentService";

const Index = () => {
  const { user, loading } = useAuth();

  const [stats, setStats] = useState<DashboardStats>({
    tickets_open: 0,
    tickets_in_progress: 0,
    tickets_resolved_today: 0,
    tickets_new_today: 0,

    equipments_total: 0,
    equipments_stock: 0,
    equipments_assigned: 0,
    equipments_maintenance: 0,

    users_total: 0,

    avg_resolution_hours: 0,

    // ⚠️ si ton type DashboardStats exige ces champs, ils doivent exister
    // sinon tu peux supprimer si non requis dans ton fichier dashboardService.ts
    equipments_by_type: {},
    support_agents_total: 0,
  });

  const [loadingStats, setLoadingStats] = useState(false);

  // ✅ liste équipements réels
  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [loadingEquipments, setLoadingEquipments] = useState(false);

  const fetchDashboardStats = async () => {
    try {
      setLoadingStats(true);
      const data = await dashboardService.getStats();
      setStats(data);
      console.log("📊 Dashboard stats:", data);
    } catch (e) {
      console.error("Erreur dashboard stats:", e);
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchEquipments = async () => {
    try {
      setLoadingEquipments(true);
      const list = await equipmentService.list();
      setEquipments(list);
      console.log("🧰 Equipements:", list);
    } catch (e) {
      console.error("Erreur chargement équipements:", e);
    } finally {
      setLoadingEquipments(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardStats();
      fetchEquipments();
    }
  }, [user]);

  // Loading auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  // Not logged
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/95 shadow-lg border border-white/50 flex items-center justify-center p-3 mx-auto">
            <img
              src="/src/assets/mtefpls-logo.png"
              alt="Logo MTEFPLS"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              MTEFPLS - Système IT
            </h1>
            <p className="text-muted-foreground">
              Ministère du Travail de L&apos;emploi de la Fonction Publique des Lois Sociales
            </p>
          </div>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Veuillez vous connecter pour accéder au tableau de bord
            </p>
            <Link to="/auth">
              <Button className="w-full">Se connecter</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // logged: dashboard
  const equipmentsActifs = stats.equipments_total;

  return (
    <DashboardLayout>
      <DashboardHeader />

      <div className="flex-1 space-y-6 p-6 overflow-auto">
        {/* En-tête */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/95 shadow-lg border border-white/50 flex items-center justify-center p-2">
              <img
                src="/src/assets/mtefpls-logo.png"
                alt="Logo MTEFPLS"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                MTEFPLS - Tableau de Bord IT
              </h1>
              <p className="text-muted-foreground mt-1">
                Ministère du Travail de L&apos;emploi de la Fonction Publique des Lois Sociales -
                République de Madagascar
              </p>
            </div>
          </div>
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-4 rounded-lg border border-primary/20">
            <p className="text-sm text-muted-foreground">
              Système de gestion centralisée du parc informatique et helpdesk pour les services publics malgaches
            </p>
          </div>
        </div>

        {/* ✅ 4 cartes (réelles) */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Tickets ouverts"
            value={loadingStats ? "..." : String(stats.tickets_open)}
            change="Données réelles"
            changeType="neutral"
            icon={TicketIcon}
          />
          <MetricCard
            title="Équipements actifs"
            value={loadingStats ? "..." : String(equipmentsActifs)}
            change={`Stock: ${stats.equipments_stock} • Assignés: ${stats.equipments_assigned}`}
            changeType="neutral"
            icon={Computer}
          />
          <MetricCard
            title="Utilisateurs"
            value={loadingStats ? "..." : String(stats.users_total)}
            change="Données réelles"
            changeType="neutral"
            icon={Users}
          />
          <MetricCard
            title="Temps de résolution moyen"
            value={loadingStats ? "..." : `${stats.avg_resolution_hours}h`}
            change="Calculé sur tickets résolus"
            changeType="neutral"
            icon={TrendingUp}
            className="dashboard-gradient text-white [&_*]:text-white [&_.text-muted-foreground]:text-white/80"
          />
        </div>

        {/* ✅ Répartition + Inventaire côte à côte (plus de scroll) */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Répartition */}
          <div className="lg:col-span-1">
            <EquipmentChart data={stats.equipments_by_type} />
          </div>

          {/* Inventaire réel (design comme l'ancien virtuel) */}
          <div className="lg:col-span-2">
            {loadingEquipments ? (
              <div className="rounded-xl border border-border bg-white p-4 text-sm text-muted-foreground">
                Chargement des équipements...
              </div>
            ) : (
              <DashboardEquipmentsTable equipments={equipments} limit={6} title="Équipement" />
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Index;
