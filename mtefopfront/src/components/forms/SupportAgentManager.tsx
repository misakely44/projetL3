import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { agentService, Agent } from "@/services/agentService";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit } from "lucide-react";

export function SupportAgentManager() {
  const { toast } = useToast();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [open, setOpen] = useState(false);
  const [newAgent, setNewAgent] = useState({
    name: "",
    email: "",
    phone: "",
    speciality: "",
  });

  // 🔁 Charger la liste des agents
  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      const res = await agentService.getAll();
      setAgents(res);
    } catch (error) {
      console.error("Erreur chargement agents:", error);
    }
  };

  // ➕ Créer un agent
  const handleCreate = async () => {
    try {
      await agentService.create({ ...newAgent, status: "offline" });
      toast({
        title: "✅ Agent ajouté avec succès",
      });
      setNewAgent({ name: "", email: "", phone: "", speciality: "" });
      setOpen(false);
      loadAgents();
    } catch (error) {
      console.error(error);
      toast({
        title: "❌ Erreur lors de l'ajout de l'agent",
        variant: "destructive",
      });
    }
  };

  // 🗑️ Supprimer un agent
  const handleDelete = async (id: number) => {
    if (!confirm("Supprimer cet agent ?")) return;
    try {
      await agentService.remove(id);
      toast({ title: "🗑️ Agent supprimé avec succès" });
      loadAgents();
    } catch (error) {
      toast({
        title: "Erreur lors de la suppression",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="dashboard-card p-4 rounded-xl border shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Équipe Support</h3>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" /> Ajouter
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ajouter un agent</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-3">
              <Input
                placeholder="Nom"
                value={newAgent.name}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, name: e.target.value })
                }
              />
              <Input
                placeholder="Email"
                value={newAgent.email}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, email: e.target.value })
                }
              />
              <Input
                placeholder="Téléphone"
                value={newAgent.phone}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, phone: e.target.value })
                }
              />
              <Input
                placeholder="Spécialité"
                value={newAgent.speciality}
                onChange={(e) =>
                  setNewAgent({ ...newAgent, speciality: e.target.value })
                }
              />
              <Button onClick={handleCreate} className="w-full">
                Enregistrer
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {agents.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun agent trouvé.</p>
      ) : (
        <ul className="space-y-2">
          {agents.map((agent) => (
            <li
              key={agent.id}
              className="flex items-center justify-between border rounded-lg px-3 py-2"
            >
              <div>
                <p className="font-medium">{agent.name}</p>
                <p className="text-xs text-muted-foreground">
                  {agent.speciality || "Non spécifié"} •{" "}
                  {agent.status === "online" ? "🟢 En ligne" : "⚫ Hors ligne"}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleDelete(agent.id as number)}
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
