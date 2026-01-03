import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ticketService } from "@/services/ticketService"; // ✅ pour les updates des tickets
import { apiClient } from "@/services/api"; // ✅ pour récupérer la liste des techniciens
import { User } from "lucide-react";

interface AssignTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticketId: string;
  currentAssignedTo?: string;
  onAssigned?: () => void;
}

interface TechnicianProfile {
  id: number | string;
  full_name: string;
  email: string;
  department?: string;
}

export function AssignTicketDialog({
  open,
  onOpenChange,
  ticketId,
  currentAssignedTo,
  onAssigned,
}: AssignTicketDialogProps) {
  const { toast } = useToast();
  const [technicians, setTechnicians] = useState<TechnicianProfile[]>([]);
  const [selectedTechId, setSelectedTechId] = useState<string>(
    currentAssignedTo || ""
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchTechnicians();
    }
  }, [open]);

  /**
   * 🔹 Récupère les techniciens depuis Laravel
   * (tu peux créer un endpoint `/api/v1/technicians`)
   */
  const fetchTechnicians = async () => {
    try {
      const { data } = await apiClient.get<{ data: TechnicianProfile[] }>(
        "/api/v1/technicians"
      );
      setTechnicians(data.data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des techniciens:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la liste des techniciens.",
        variant: "destructive",
      });
    }
  };

  /**
   * 🔧 Met à jour le ticket via Laravel
   */
  const handleAssign = async () => {
    if (!selectedTechId) {
      toast({
        title: "Attention",
        description: "Veuillez sélectionner un technicien.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await ticketService.updateTicket(ticketId, {
        assigned_to: selectedTechId,
        status: "in_progress",
      });

      toast({
        title: "Succès",
        description: "Le ticket a été assigné avec succès.",
      });

      onAssigned?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Erreur lors de l'assignation:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'assigner le ticket.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Assigner le ticket
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Sélectionner un technicien IT
            </label>
            <Select value={selectedTechId} onValueChange={setSelectedTechId}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un technicien..." />
              </SelectTrigger>
              <SelectContent>
                {technicians.length > 0 ? (
                  technicians.map((tech) => (
                    <SelectItem key={tech.id} value={String(tech.id)}>
                      {tech.full_name || tech.email}
                      {tech.department && ` - ${tech.department}`}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    Aucun technicien disponible
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {technicians.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Aucun technicien trouvé. Créez d'abord des utilisateurs avec le rôle{" "}
              <strong>technicien</strong>.
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleAssign} disabled={!selectedTechId || loading}>
            {loading ? "Assignation..." : "Assigner"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
