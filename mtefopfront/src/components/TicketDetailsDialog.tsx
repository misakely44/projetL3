import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ticketService } from "@/services/ticketService";
import { apiClient } from "@/services/api";
import { 
  Clock, 
  User, 
  Calendar, 
  CheckCircle, 
  AlertCircle,
  UserCheck,
  Building2
} from "lucide-react";

interface TicketDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticketId: string;           // reçu en string depuis la liste
  onUpdate?: () => void;
}

interface TicketDetails {
  id: string | number;
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent" | "critical";
  category: string;
  department?: string;
  requester_name: string;
  requester_email?: string;
  created_at: string;
  updated_at: string;
  assigned_to?: string | number | null;
  resolved_by?: string | number | null;
  resolved_at?: string | null;
  assignedProfile?: { full_name?: string; name?: string; email?: string };
  resolvedProfile?: { full_name?: string; name?: string; email?: string };
}

const statusLabels: Record<string, string> = {
  open: "Ouvert",
  in_progress: "En cours",
  resolved: "Résolu",
  closed: "Fermé",
};

const priorityLabels: Record<string, string> = {
  low: "Faible",
  medium: "Normal",
  high: "Urgent",
  urgent: "Urgent",   // alias si backend renvoie "urgent"
  critical: "Critique",
};

const categoryLabels: Record<string, string> = {
  hardware: "Panne matériel",
  software: "Logiciel défaillant",
  network: "Problème réseau",
  access: "Demande d'accès",
  other: "Autre",
};

export function TicketDetailsDialog({ open, onOpenChange, ticketId, onUpdate }: TicketDetailsDialogProps) {
  const { toast } = useToast();
  const [ticket, setTicket] = useState<TicketDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [hardError, setHardError] = useState<string | null>(null); // erreur bloquante (ticket introuvable)

  const fetchProfilesSafely = async (t: TicketDetails) => {
    let assignedProfile: TicketDetails["assignedProfile"] = undefined;
    let resolvedProfile: TicketDetails["resolvedProfile"] = undefined;

    // ⚠️ ne pas faire échouer tout le dialog pour un profil manquant
    if (t.assigned_to) {
      try {
        const res = await apiClient.get(`/v1/users/${t.assigned_to}`);
        assignedProfile = res.data?.data ?? undefined;
      } catch (e) {
        console.warn("Profil assigné introuvable/erreur, on continue.");
      }
    }
    if (t.resolved_by) {
      try {
        const res = await apiClient.get(`/v1/users/${t.resolved_by}`);
        resolvedProfile = res.data?.data ?? undefined;
      } catch (e) {
        console.warn("Profil résolveur introuvable/erreur, on continue.");
      }
    }

    return { assignedProfile, resolvedProfile };
  };

  const load = async () => {
    setLoading(true);
    setHardError(null);
    setTicket(null);

    // s’assurer d’un ID numérique propre
    const numericId = Number(ticketId);
    if (!Number.isFinite(numericId)) {
      setHardError("Identifiant de ticket invalide.");
      setLoading(false);
      return;
    }

    try {
      // 1) récupérer le ticket
      const t: any = await ticketService.getTicketById(numericId); // renvoie l'objet ticket (déjà .data.data dans le service)
      if (!t) {
        setHardError("Ticket introuvable.");
        setLoading(false);
        return;
      }

      // 2) récupérer les profils SANS casser l’affichage en cas d’échec
      const { assignedProfile, resolvedProfile } = await fetchProfilesSafely(t);

      setTicket({
        ...t,
        assignedProfile,
        resolvedProfile,
      });
    } catch (error: any) {
      console.error("Erreur chargement ticket:", error);
      // si 404, on affiche une erreur bloquante + bouton réessayer
      const code = error?.response?.status;
      if (code === 404) {
        setHardError("Ticket introuvable (404).");
      } else {
        // erreur générique ; on laisse le dialog ouvert avec un message
        setHardError("Impossible de charger les détails du ticket.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    if (!ticketId) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ticketId]);

  const handleRetry = () => {
    load();
  };

  /** ✅ Marquer comme résolu */
  const handleMarkResolved = async () => {
    if (!ticket) return;
    try {
      await ticketService.updateTicket(ticket.id as any, {
        status: "resolved",
        resolved_at: new Date().toISOString(),
      });
      toast({ title: "Succès", description: "Le ticket a été marqué comme résolu." });
      onUpdate?.();
      await load(); // recharger
    } catch (error) {
      console.error("Erreur mise à jour:", error);
      toast({ title: "Erreur", description: "Impossible de mettre à jour le ticket.", variant: "destructive" });
    }
  };

  // ÉTATS D’AFFICHAGE
  if (!open) return null;

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl">
          <div className="text-center py-8">Chargement...</div>
        </DialogContent>
      </Dialog>
    );
  }

  if (hardError && !ticket) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Détails du ticket</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <p className="text-red-600 dark:text-red-400 mb-4">{hardError}</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>Fermer</Button>
              <Button onClick={handleRetry}>Réessayer</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  // À partir d’ici, on a un ticket
  const safeStatus = statusLabels[ticket!.status] ?? ticket!.status;
  const safePriority = priorityLabels[ticket!.priority] ?? ticket!.priority;
  const safeCategory = categoryLabels[ticket!.category] ?? ticket!.category;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Détails du ticket</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-xl font-semibold">{ticket!.title}</h3>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{safeStatus}</Badge>
              <Badge variant="secondary">{safePriority}</Badge>
              <Badge variant="outline">{safeCategory}</Badge>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h4 className="font-medium flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              Description du problème
            </h4>
            <p className="text-muted-foreground">{ticket!.description || "Aucune description"}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium flex items-center gap-2">
                <User className="h-4 w-4" />
                Demandeur
              </h4>
              <p className="text-sm text-muted-foreground">{ticket!.requester_name}</p>
              {ticket!.requester_email && (
                <p className="text-sm text-muted-foreground">{ticket!.requester_email}</p>
              )}
            </div>

            <div>
              <h4 className="font-medium flex items-center gap-2">
                <Building2 className="h-4 w-4" />
                Département
              </h4>
              <p className="text-sm text-muted-foreground">{ticket!.department || "Non spécifié"}</p>
            </div>
          </div>

          {ticket!.assignedProfile && (
            <div className="space-y-2">
              <h4 className="font-medium flex items-center gap-2">
                <UserCheck className="h-4 w-4" />
                Assigné à
              </h4>
              <p className="text-sm text-muted-foreground">
                {ticket!.assignedProfile.full_name || ticket!.assignedProfile.name || ticket!.assignedProfile.email}
              </p>
            </div>
          )}

          {ticket!.resolvedProfile && (
            <div className="space-y-2 bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
              <h4 className="font-medium flex items-center gap-2 text-green-700 dark:text-green-400">
                <CheckCircle className="h-4 w-4" />
                Résolu par
              </h4>
              <p className="text-sm text-muted-foreground">
                {ticket!.resolvedProfile.full_name || ticket!.resolvedProfile.name || ticket!.resolvedProfile.email}
              </p>
              {ticket!.resolved_at && (
                <p className="text-xs mt-1">
                  Le{" "}
                  {new Date(ticket!.resolved_at).toLocaleDateString("fr-FR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-3 w-3" />
              <span>Créé le {new Date(ticket!.created_at).toLocaleDateString("fr-FR")}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3" />
              <span>Mis à jour le {new Date(ticket!.updated_at).toLocaleDateString("fr-FR")}</span>
            </div>
          </div>

          {ticket!.status !== "resolved" && ticket!.status !== "closed" && (
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Fermer
              </Button>
              <Button onClick={handleMarkResolved} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="h-4 w-4 mr-2" />
                Marquer comme résolu
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
