import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  Shield,
  Crown,
  UserCheck,
  Clock,
  Mail,
  Phone,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiClient } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

/* ------- Types pour l’API ------- */
type ApiUser = {
  id: number | string;
  name: string | null;
  email: string;
  role: "admin" | "support" | "user" | string;
  status: string;
  phone?: string | null;
  office?: string | null;
  created_at?: string;
};

type PendingAccount = {
  id: number | string;
  name: string | null;
  email: string;
  phone?: string | null;
  status: string;
  role: string;
  speciality?: string | null;
  office?: string | null;
  created_at: string;
};

const getRoleIcon = (roleLabel: string) => {
  if (roleLabel.includes("Administrateur")) return Crown;
  if (roleLabel.includes("Responsable")) return Shield;
  if (roleLabel.includes("Support")) return UserCheck;
  return Users;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400";
    case "pending":
      return "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400";
    case "inactive":
    case "disabled":
    case "rejected":
      return "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400";
  }
};

export default function UsersPage() {
  const { toast } = useToast();

  // 👉 Vrais utilisateurs venant du backend
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Demandes de comptes (modal)
  const [pendingOpen, setPendingOpen] = useState(false);
  const [pending, setPending] = useState<PendingAccount[]>([]);
  const [loadingPending, setLoadingPending] = useState(false);

  /* =========================================
   * 1. Charger les UTILISATEURS depuis l’API
   * ========================================= */
  const fetchUsers = async () => {
    try {
      setLoadingUsers(true);
      const { data } = await apiClient.get<ApiUser[]>("/v1/users");
      setUsers(data);
    } catch (error) {
      console.error("Erreur chargement utilisateurs:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la liste des utilisateurs.",
        variant: "destructive",
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Helpers pour les stats
  const totalActifs = users.filter((u) => u.status === "active").length;
  const totalAdmins = users.filter((u) => u.role === "admin").length;
  const totalSupport = users.filter((u) => u.role === "support").length;
  const totalUsersSimples = users.filter((u) => u.role === "user").length;

  // Transformer un user API en données pour le design
  const toDisplayUser = (u: ApiUser) => {
    let roleLabel = "Utilisateur";
    let permissions: string[] = ["tickets"];

    if (u.role === "admin") {
      roleLabel = "Administrateur IT";
      permissions = ["admin", "tickets", "equipment"];
    } else if (u.role === "support") {
      roleLabel = "Support Technique";
      permissions = ["tickets", "equipment"];
    } else if (u.role === "user") {
      roleLabel = "Utilisateur";
      permissions = ["tickets"];
    }

    return {
      id: u.id,
      name: u.name ?? "Compte sans nom",
      email: u.email,
      roleLabel,
      department: u.office ?? "—",
      status: u.status ?? "active",
      lastLogin: u.created_at
        ? new Date(u.created_at).toLocaleDateString()
        : "—",
      avatar: "",
      permissions,
    };
  };

  const displayUsers = users.map(toDisplayUser);

  /* =========================================
   * 2. Demandes de comptes (modal)
   *    → /v1/users/pending (user + support)
   * ========================================= */

  const fetchPending = async () => {
    try {
      setLoadingPending(true);

      const { data } = await apiClient.get<PendingAccount[]>(
        "/v1/users/pending"
      );

      console.log("PENDING ACCOUNTS =", data);
      setPending(data);
    } catch (error) {
      console.error("Erreur chargement demandes:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les demandes en attente.",
        variant: "destructive",
      });
    } finally {
      setLoadingPending(false);
    }
  };

  const handleOpenPending = (open: boolean) => {
    setPendingOpen(open);
    if (open) {
      fetchPending();
    }
  };

  const approve = async (id: number | string) => {
    try {
      await apiClient.post(`/v1/users/${id}/approve`);
      await fetchPending();
      await fetchUsers(); // rafraîchir la liste des utilisateurs
      toast({
        title: "Compte validé",
        description: "Le compte a été activé avec succès.",
      });
    } catch (error) {
      console.error("Erreur validation compte:", error);
      toast({
        title: "Erreur",
        description: "Impossible de valider ce compte pour le moment.",
        variant: "destructive",
      });
    }
  };

  const reject = async (id: number | string) => {
    try {
      await apiClient.post(`/v1/users/${id}/reject`);
      await fetchPending();
      toast({
        title: "Demande refusée",
        description: "La demande de compte a été refusée.",
      });
    } catch (error) {
      console.error("Erreur refus compte:", error);
      toast({
        title: "Erreur",
        description: "Impossible de refuser cette demande pour le moment.",
        variant: "destructive",
      });
    }
  };

  // 🔹 Séparation des demandes
  const pendingUsers = pending.filter((p) => p.role === "user");
  const pendingSupports = pending.filter((p) => p.role === "support");

  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="p-6 space-y-6 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Gestion des Utilisateurs MTEFPLS
              </h1>
              <p className="text-muted-foreground mt-1">
                Administration des comptes et permissions du personnel
              </p>
            </div>
            <Button
              className="gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg"
              onClick={() => handleOpenPending(true)}
            >
              <Clock className="h-4 w-4" />
              Demandes en attente
            </Button>
          </div>
        </div>

        {/* User Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Utilisateurs actifs"
            value={totalActifs.toString()}
            change="+12 ce mois"
            changeType="positive"
            icon={Users}
            className="dashboard-card"
          />
          <MetricCard
            title="Administrateurs"
            value={totalAdmins.toString()}
            change="Stable"
            changeType="neutral"
            icon={Crown}
            className="dashboard-card"
          />
          <MetricCard
            title="Support technique"
            value={totalSupport.toString()}
            change="+2 récemment"
            changeType="positive"
            icon={UserCheck}
            className="dashboard-card"
          />
          <MetricCard
            title="Dernières connexions"
            value={users.length.toString()}
            change="Aujourd'hui"
            changeType="positive"
            icon={Clock}
            className="dashboard-card"
          />
        </div>

        {/* Users List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Personnel MTEFPLS
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingUsers && (
                  <p className="text-sm text-muted-foreground">
                    Chargement des utilisateurs...
                  </p>
                )}

                {!loadingUsers && displayUsers.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    Aucun utilisateur enregistré pour le moment.
                  </p>
                )}

                {displayUsers.map((user) => {
                  const RoleIcon = getRoleIcon(user.roleLabel);

                  return (
                    <div
                      key={user.id}
                      className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={user.avatar} />
                        <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary-glow/20">
                          {user.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-base font-semibold text-foreground">
                            {user.name}
                          </h3>
                          <Badge className={getStatusColor(user.status)}>
                            {user.status === "active"
                              ? "✅ Actif"
                              : user.status === "pending"
                              ? "⏳ En attente"
                              : "⏸️ Inactif"}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-2 mb-2">
                          <RoleIcon className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium text-primary">
                            {user.roleLabel}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            • {user.department}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {user.email}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {user.lastLogin}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                          {user.permissions.map((permission) => (
                            <Badge
                              key={permission}
                              variant="outline"
                              className="text-xs"
                            >
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Button variant="outline" size="sm">
                          Modifier
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground"
                        >
                          Détails
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* User Stats Panel (Répartition + Activité récente) */}
          <div className="space-y-6">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Répartition des rôles
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Administrateurs
                  </span>
                  <Badge className="bg-purple-100 text-purple-700">
                    {totalAdmins}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Support technique
                  </span>
                  <Badge className="bg-blue-100 text-blue-700">
                    {totalSupport}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Utilisateurs
                  </span>
                  <Badge className="bg-green-100 text-green-700">
                    {totalUsersSimples}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Activité récente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {displayUsers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucune activité récente.
                  </p>
                ) : (
                  displayUsers.slice(0, 3).map((u) => (
                    <div key={u.id} className="text-sm">
                      <p className="font-medium">{u.name}</p>
                      <p className="text-muted-foreground text-xs">
                        Compte {u.status === "active" ? "actif" : u.status} •{" "}
                        {u.lastLogin}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* DIALOG : DEMANDES EN ATTENTE (Utilisateurs + Support) */}
        <Dialog open={pendingOpen} onOpenChange={handleOpenPending}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Demandes de comptes en attente</DialogTitle>
            </DialogHeader>

            {loadingPending ? (
              <p className="text-sm text-muted-foreground">Chargement...</p>
            ) : pending.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucune demande en attente pour le moment.
              </p>
            ) : (
              <div className="space-y-6 max-h-96 overflow-y-auto">
                {/* Utilisateurs simples */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">
                    Comptes Utilisateurs
                  </h3>
                  {pendingUsers.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Aucun utilisateur en attente.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pendingUsers.map((u) => (
                        <div
                          key={u.id}
                          className="border rounded-lg px-4 py-3 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-medium text-foreground">
                              {u.name ?? "Utilisateur"}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {u.email}
                            </p>
                            {u.phone && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                <Phone className="h-3 w-3" />
                                {u.phone}
                              </p>
                            )}
                            {u.office && (
                              <p className="text-[11px] text-muted-foreground mt-1">
                                Bureau / Service : {u.office}
                              </p>
                            )}
                            <p className="text-[11px] text-muted-foreground mt-1">
                              Statut : {u.status} — créé le{" "}
                              {new Date(u.created_at).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reject(u.id)}
                            >
                              Refuser
                            </Button>
                            <Button size="sm" onClick={() => approve(u.id)}>
                              Valider
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Comptes Support */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">
                    Comptes Support
                  </h3>
                  {pendingSupports.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      Aucun compte support en attente.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {pendingSupports.map((u) => (
                        <div
                          key={u.id}
                          className="border rounded-lg px-4 py-3 flex items-center justify-between"
                        >
                          <div>
                            <p className="font-medium text-foreground">
                              {u.name ?? "Agent support"}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {u.email}
                            </p>
                            {u.phone && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                <Phone className="h-3 w-3" />
                                {u.phone}
                              </p>
                            )}
                            {u.speciality && (
                              <p className="text-[11px] text-muted-foreground mt-1">
                                Spécialité : {u.speciality}
                              </p>
                            )}
                            <p className="text-[11px] text-muted-foreground mt-1">
                              Statut : {u.status} — créé le{" "}
                              {new Date(u.created_at).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => reject(u.id)}
                            >
                              Refuser
                            </Button>
                            <Button size="sm" onClick={() => approve(u.id)}>
                              Valider
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
