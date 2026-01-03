// src/modules/support/SupportMaintenancesPage.tsx
import { useEffect, useState } from "react";
import { maintenanceService } from "@/services/maintenanceService";
import { apiClient } from "@/services/api"; // ✅ pour l'appel direct à la bonne route
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type MaintenanceItem = {
  id: number | string;
  code?: string;
  title?: string;
  type?: string;
  status?: string;
  equipment_name?: string;
  planned_date?: string;
  location?: string;
};

export function SupportMaintenancesPage() {
  const [maintenances, setMaintenances] = useState<MaintenanceItem[]>([]);
  const [selected, setSelected] = useState<MaintenanceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        // ✅ On appelle directement la route définie dans api.php :
        // Route::get('/maintenance-equipments', [EquipmentController::class, 'maintenance']);
        const { data } = await apiClient.get<MaintenanceItem[]>(
          "/v1/maintenance-equipments"
        );

        const list = data || [];
        setMaintenances(list);
        if (list.length > 0) setSelected(list[0]);
      } catch (e) {
        console.error(e);
        toast({
          title: "Erreur",
          description: "Impossible de charger vos maintenances.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  const total = maintenances.length;
  const inProgress = maintenances.filter(
    (m) => m.status === "in_progress"
  ).length;
  const done = maintenances.filter(
    (m) =>
      m.status === "done" ||
      m.status === "completed" ||
      m.status === "terminée"
  ).length;

  const statusColor = (status?: string) => {
    switch (status) {
      case "planned":
        return "bg-sky-100 text-sky-800";
      case "in_progress":
        return "bg-amber-100 text-amber-800";
      case "done":
      case "completed":
      case "terminée":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const handleStart = async () => {
    if (!selected || selected.status === "in_progress") return;
    try {
      setActionLoading(true);

      // ⚠️ suppose que ton maintenanceService.updateMaintenance est bien configuré côté backend
      const updated = await maintenanceService.updateMaintenance(selected.id, {
        status: "in_progress",
      });

      setMaintenances((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
      setSelected(updated);

      toast({
        title: "Maintenance en cours",
        description: `La maintenance ${updated.code || ""} est maintenant en cours.`,
      });
    } catch (e) {
      console.error(e);
      toast({
        title: "Erreur",
        description: "Impossible de mettre la maintenance en cours.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDone = async () => {
    if (!selected) return;
    try {
      setActionLoading(true);

      // ⚠️ idem, on garde ton service pour l'update
      const updated = await maintenanceService.updateMaintenance(selected.id, {
        status: "done",
      });

      setMaintenances((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      );
      setSelected(updated);

      toast({
        title: "Maintenance terminée",
        description: `La maintenance ${updated.code || ""} est marquée comme terminée.`,
      });
    } catch (e) {
      console.error(e);
      toast({
        title: "Erreur",
        description: "Impossible de terminer la maintenance.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Maintenance &amp; Support –{" "}
          <span className="text-sky-600">Mes opérations</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Suivez vos maintenances planifiées, en cours et terminées.
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-slate-500">
              Maintenances assignées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-semibold">{total}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-slate-500">En cours</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-xl font-semibold">{inProgress}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-slate-500">Terminées</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span className="text-xl font-semibold">{done}</span>
          </CardContent>
        </Card>
      </div>

      {/* LISTE + DÉTAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LISTE */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-800">
              Mes maintenances
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-500 gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Chargement de vos maintenances...
              </div>
            ) : maintenances.length === 0 ? (
              <div className="flex items-center gap-2 px-6 py-8 text-sm text-slate-500">
                <AlertCircle className="w-4 h-4" />
                Aucune maintenance ne vous est assignée.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {maintenances.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelected(m)}
                    className={`w-full text-left px-6 py-4 flex items-start gap-3 hover:bg-slate-50 transition ${
                      selected?.id === m.id ? "bg-slate-50" : ""
                    }`}
                  >
                    <div className="mt-1">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 text-xs font-medium">
                        {String(m.code || m.id).toString().slice(0, 4)}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900">
                          {m.title || "Maintenance"}
                        </p>
                        {m.type && (
                          <Badge className="bg-sky-100 text-sky-800">
                            {m.type}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {m.equipment_name || "Équipement non renseigné"}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-xs">
                      <Badge className={statusColor(m.status)}>
                        {m.status || "—"}
                      </Badge>
                      <span className="text-slate-400">
                        {m.planned_date
                          ? new Date(m.planned_date).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* DÉTAIL */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-800">
              Détails de la maintenance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selected ? (
              <p className="text-sm text-slate-500">
                Sélectionnez une maintenance dans la liste pour voir le détail.
              </p>
            ) : (
              <>
                <div>
                  <h2 className="font-semibold text-slate-900">
                    {selected.title || "Maintenance"}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.code && (
                      <Badge className="bg-slate-100 text-slate-700">
                        {selected.code}
                      </Badge>
                    )}
                    {selected.type && (
                      <Badge className="bg-sky-100 text-sky-800">
                        {selected.type}
                      </Badge>
                    )}
                    <Badge className={statusColor(selected.status)}>
                      {selected.status || "—"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-slate-600">
                  <div>
                    <span className="font-medium">Équipement :</span>{" "}
                    {selected.equipment_name || "-"}
                  </div>
                  <div>
                    <span className="font-medium">Lieu :</span>{" "}
                    {selected.location || "-"}
                  </div>
                  <div>
                    <span className="font-medium">Prévue le :</span>{" "}
                    {selected.planned_date
                      ? new Date(selected.planned_date).toLocaleString()
                      : "-"}
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={
                      actionLoading || selected.status === "in_progress"
                    }
                    onClick={handleStart}
                    className="justify-center gap-2"
                  >
                    {actionLoading && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <Clock className="w-4 h-4" />
                    <span>Marquer en cours</span>
                  </Button>

                  <Button
                    size="sm"
                    disabled={actionLoading}
                    onClick={handleDone}
                    className="justify-center gap-2 bg-emerald-600 hover:bg-emerald-700"
                  >
                    {actionLoading && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Marquer terminée</span>
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
