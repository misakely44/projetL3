import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { apiClient, Agent } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";

interface AssignTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticketId: number | string;
  onAssigned: () => void;
}

export default function AssignTicketDialog({
  open,
  onOpenChange,
  ticketId,
  onAssigned
}: AssignTicketDialogProps) {
  const { toast } = useToast();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<string>("");

  const fetchAgents = async () => {
    try {
      const res = await apiClient.get("/v1/support-agents");
      setAgents(res.data.data || []);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les techniciens.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (open) fetchAgents();
  }, [open]);

  const handleAssign = async () => {
    if (!selectedAgent) {
      toast({ title: "Veuillez sélectionner un technicien" });
      return;
    }

    try {
      console.log("Assigning ticket", ticketId, "to agent", selectedAgent);
      await apiClient.put(`/v1/tickets/${ticketId}/assign`, {
        assigned_to: selectedAgent,
        status: "in_progress"
      });

      toast({ title: "✅ Ticket assigné avec succès" });
      onAssigned();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d’assigner le ticket.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assigner le ticket</DialogTitle>
        </DialogHeader>

        <p>Sélectionner un technicien</p>

        <Select value={selectedAgent} onValueChange={setSelectedAgent}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Choisir un technicien..." />
          </SelectTrigger>
          <SelectContent>
            {agents.map((agent) => (
              <SelectItem key={agent.id} value={String(agent.id)}>
                {agent.name} – {agent.speciality}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button onClick={handleAssign} className="w-full mt-4">
          Assigner
        </Button>
      </DialogContent>
    </Dialog>
  );
}
