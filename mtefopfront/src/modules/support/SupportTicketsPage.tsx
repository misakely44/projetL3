// src/modules/support/SupportTicketsPage.tsx
import { useEffect, useState } from "react";
import { ticketService, type Ticket } from "@/services/ticketService";
import { maintenanceService } from "@/services/maintenanceService";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Clock, CheckCircle2, AlertCircle } from "lucide-react";

type SimpleMaintenance = {
  id: number | string;
  status?: string;
};

export function SupportTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [maintenances, setMaintenances] = useState<SimpleMaintenance[]>([]);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { toast } = useToast();

  // 🔁 Chargement tickets + maintenances de l’agent
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const [ticketsDataRaw, interventionsRaw] = await Promise.all([
          ticketService.getMyTickets().catch(() => []),
          (ticketService.getMyInterventions?.() ?? Promise.resolve([])).catch(
            () => []
          ),
        ]);

        // ✅ sécuriser tickets
        const safeTickets: Ticket[] = Array.isArray(ticketsDataRaw)
          ? (ticketsDataRaw as Ticket[])
          : [];

        // ✅ sécuriser maintenances + tickets (selon la forme de l'API)
        // - soit interventionsRaw = []
        // - soit interventionsRaw = { tickets: [...], maintenance: [...] }
        let safeMaint: SimpleMaintenance[] = [];
        let fallbackTicketsFromInterventions: Ticket[] = [];

        if (Array.isArray(interventionsRaw)) {
          safeMaint = (interventionsRaw as any[]).filter(Boolean) as SimpleMaintenance[];
        } else if (interventionsRaw && typeof interventionsRaw === "object") {
          const maintCandidate = (interventionsRaw as any).maintenance;
          const ticketsCandidate = (interventionsRaw as any).tickets;

          safeMaint = Array.isArray(maintCandidate)
            ? (maintCandidate as any[]).filter(Boolean)
            : [];

          fallbackTicketsFromInterventions = Array.isArray(ticketsCandidate)
            ? (ticketsCandidate as Ticket[]).filter(Boolean)
            : [];
        }

        // 🔎 Log
        console.log("🛠️ Tickets chargés:", safeTickets);
        console.log("🧰 Interventions (maintenances) chargées:", safeMaint);

        // ✅ Priorité à getMyTickets(), sinon fallback sur interventions.tickets
        const finalTickets = safeTickets.length > 0 ? safeTickets : fallbackTicketsFromInterventions;

        setTickets(finalTickets);
        setMaintenances(safeMaint);

        if (finalTickets.length > 0) {
          setSelected(finalTickets[0]);
        } else {
          setSelected(null);
        }
      } catch (e) {
        console.error(e);
        toast({
          title: "Erreur",
          description: "Impossible de charger vos tickets.",
          variant: "destructive",
        });
        setTickets([]);
        setMaintenances([]);
        setSelected(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [toast]);

  // 📊 Stats tickets de l’agent (✅ anti-crash)
  const totalTickets = (tickets ?? []).length;
  const openTickets = (tickets ?? []).filter((t) => t.status === "open").length;
  const inProgressTickets = (tickets ?? []).filter((t) => t.status === "in_progress").length;
  const resolvedTickets = (tickets ?? []).filter((t) => t.status === "resolved").length;

  // 📊 Stats maintenances (✅ anti-crash + statuts flexibles)
  const totalMaint = (maintenances ?? []).length;
  const inProgressMaint = (maintenances ?? []).filter((m) => {
    const s = String(m.status ?? "").toLowerCase();
    return s === "in_progress" || s === "en_cours" || s === "ongoing";
  }).length;

  const doneMaint = (maintenances ?? []).filter((m) => {
    const s = String(m.status ?? "").toLowerCase();
    return (
      s === "done" ||
      s === "completed" ||
      s === "terminée" ||
      s === "terminee" ||
      s === "resolved" ||
      s === "closed"
    );
  }).length;

  // 🔧 Action : mettre EN COURS
  const handleMarkInProgress = async () => {
    if (!selected || selected.status === "in_progress") return;
    try {
      setActionLoading(true);
      const updated = await ticketService.updateTicket(selected.id, {
        status: "in_progress",
      });

      // mise à jour locale
      setTickets((prev) => (prev ?? []).map((t) => (t.id === updated.id ? updated : t)));
      setSelected(updated);

      toast({
        title: "Ticket mis en cours",
        description: `Le ticket "${updated.title}" est maintenant en cours de traitement.`,
      });
    } catch (e) {
      console.error(e);
      toast({
        title: "Erreur",
        description: "Impossible de mettre le ticket en cours.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  // ✅ Action : marquer RÉSOLU
  const handleMarkResolved = async () => {
    if (!selected || selected.status === "resolved") return;
    try {
      setActionLoading(true);

      const updated = await ticketService.updateTicket(selected.id, {
        status: "resolved",
      });

      setTickets((prev) => (prev ?? []).map((t) => (t.id === updated.id ? updated : t)));
      setSelected(updated);

      toast({
        title: "Ticket résolu",
        description: `Le ticket "${updated.title}" est marqué comme résolu.`,
      });
    } catch (e) {
      console.error(e);
      toast({
        title: "Erreur",
        description: "Impossible de marquer le ticket comme résolu.",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const statusColor = (status: Ticket["status"]) => {
    switch (status) {
      case "open":
        return "bg-sky-100 text-sky-800";
      case "in_progress":
        return "bg-amber-100 text-amber-800";
      case "resolved":
        return "bg-emerald-100 text-emerald-800";
      case "closed":
        return "bg-slate-200 text-slate-800";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  const priorityColor = (priority: Ticket["priority"]) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-700";
      case "high":
        return "bg-orange-100 text-orange-700";
      case "medium":
        return "bg-amber-100 text-amber-700";
      case "low":
        return "bg-emerald-100 text-emerald-700";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Support &amp; Tickets – <span className="text-sky-600">Mon activité</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Visualisez vos tickets assignés, mettez-les en cours ou marquez-les comme résolus.
        </p>
      </div>

      {/* DASHBOARD STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500">
              Tickets assignés
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold">{totalTickets}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500">
              Tickets en cours
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-xl font-semibold">{inProgressTickets}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500">
              Tickets résolus
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span className="text-xl font-semibold">{resolvedTickets}</span>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500">
              Maintenances (en cours / terminées)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-amber-500" />
              <span>{inProgressMaint}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
              <span>{doneMaint}</span>
            </div>
            <span className="text-slate-400 ml-auto">/ {totalMaint || 0} planifiées</span>
          </CardContent>
        </Card>
      </div>

      {/* LISTE + DÉTAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LISTE DES TICKETS */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-800">
              Mes tickets assignés
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex items-center justify-center py-10 text-slate-500 gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Chargement de vos tickets...
              </div>
            ) : (tickets ?? []).length === 0 ? (
              <div className="flex items-center gap-2 px-6 py-8 text-sm text-slate-500">
                <AlertCircle className="w-4 h-4" />
                Aucun ticket ne vous est assigné pour le moment.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {(tickets ?? []).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelected(t)}
                    className={`w-full text-left px-6 py-4 flex items-start gap-3 hover:bg-slate-50 transition ${
                      selected?.id === t.id ? "bg-slate-50" : ""
                    }`}
                  >
                    <div className="mt-1">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 text-xs font-medium">
                        {String(t.id).toString().padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-slate-900">{t.title}</p>
                        {t.priority && (
                          <Badge className={priorityColor(t.priority)}>
                            {String(t.priority).toUpperCase()}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                        {t.description || "Aucune description."}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                        <span>{t.department || "Département inconnu"}</span>
                        <span>•</span>
                        <span>{t.location || "Localisation non précisée"}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 text-xs">
                      <Badge className={statusColor(t.status)}>
                        {t.status === "in_progress"
                          ? "En cours"
                          : t.status === "open"
                          ? "Ouvert"
                          : t.status === "resolved"
                          ? "Résolu"
                          : t.status}
                      </Badge>
                      <span className="text-slate-400">
                        {t.created_at ? new Date(t.created_at).toLocaleString() : ""}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* DÉTAIL DU TICKET SÉLECTIONNÉ */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-slate-800">
              Détails du ticket
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!selected ? (
              <p className="text-sm text-slate-500">
                Sélectionnez un ticket dans la liste pour voir le détail.
              </p>
            ) : (
              <>
                <div>
                  <h2 className="font-semibold text-slate-900">{selected.title}</h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selected.priority && (
                      <Badge className={priorityColor(selected.priority)}>
                        Priorité {String(selected.priority).toUpperCase()}
                      </Badge>
                    )}
                    <Badge className={statusColor(selected.status)}>
                      {selected.status === "in_progress"
                        ? "En cours"
                        : selected.status === "open"
                        ? "Ouvert"
                        : selected.status === "resolved"
                        ? "Résolu"
                        : selected.status}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  <p className="text-slate-700">
                    {selected.description || "Aucune description fournie."}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 mt-2">
                    <div>
                      <span className="font-medium text-slate-600">Demandeur :</span>{" "}
                      {selected.requester_name}
                    </div>
                    <div>
                      <span className="font-medium text-slate-600">Email :</span>{" "}
                      {selected.requester_email || "-"}
                    </div>
                    <div>
                      <span className="font-medium text-slate-600">Département :</span>{" "}
                      {selected.department || "-"}
                    </div>
                    <div>
                      <span className="font-medium text-slate-600">Localisation :</span>{" "}
                      {selected.location || "-"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={actionLoading || selected.status === "in_progress"}
                    onClick={handleMarkInProgress}
                    className="justify-center gap-2"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <Clock className="w-4 h-4" />
                    <span>Marquer en cours</span>
                  </Button>

                  <Button
                    size="sm"
                    disabled={actionLoading || selected.status === "resolved"}
                    onClick={handleMarkResolved}
                    className="justify-center gap-2 bg-emerald-600 hover:bg-emerald-700"
                  >
                    {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Marquer résolu</span>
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
