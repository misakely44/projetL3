import { useEffect, useState } from "react";
// ⬇️ utiliser le bon service + type
import { agentService, Agent } from "@/services/agentService";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function SupportAgents() {
  const { toast } = useToast();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const [newAgent, setNewAgent] = useState({
    name: "",
    email: "",
    phone: "",
    speciality: "",
  });

  // Charger les agents
  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const data = await agentService.getAll();
      console.log("[agents] fetched =", data); // ✅ debug utile
      setAgents(Array.isArray(data) ? data : []);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les agents.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // ➕ Création agent
  const handleCreate = async () => {
    if (!newAgent.name) {
      toast({ title: "⚠ Le nom est obligatoire" });
      return;
    }
    try {
      await agentService.create(newAgent);
      toast({ title: "✅ Agent ajouté" });
      setNewAgent({ name: "", email: "", phone: "", speciality: "" });
      fetchAgents();
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible d’ajouter cet agent.",
        variant: "destructive",
      });
    }
  };

  // ✅ Toggle statut Online / Offline (remplace l'ancien bouton Supprimer)
  const handleToggleStatus = async (
    id: number | string,
    current?: string
  ) => {
    const numericId = Number(id);
    setTogglingId(numericId);

    // on choisit explicitement le nouveau statut pour être robuste
    const nextStatus: "online" | "offline" =
      (current as "online" | "offline") === "online" ? "offline" : "online";

    try {
      const updated = await agentService.updateStatus(numericId, nextStatus);

      // ✅ Mise à jour locale en se basant sur la réponse API
      setAgents((prev) =>
        prev.map((a) =>
          Number(a.id) === numericId ? { ...a, status: updated.status } : a
        )
      );

      toast({
        title: "Statut mis à jour ✅",
        description:
          nextStatus === "online" ? "L’agent est en ligne" : "L’agent est hors ligne",
      });
    } catch (e: any) {
      console.error("updateStatus error:", e?.response?.data || e);
      toast({
        title: "Erreur",
        description:
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          "Impossible de changer le statut",
        variant: "destructive",
      });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Équipe Support IT</h1>

      {/* FORMULAIRE AJOUT */}
      <Card>
        <CardHeader>
          <CardTitle>Ajouter un agent</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-5 gap-3">
          <Input
            placeholder="Nom"
            value={newAgent.name}
            onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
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
          <Button onClick={handleCreate}>Ajouter</Button>
        </CardContent>
      </Card>

      {/* LISTE AGENTS */}
      {loading ? (
        <p>Chargement…</p>
      ) : (
        <div className="grid gap-3">
          {agents.map((a) => (
            <Card key={a.id}>
              <CardContent className="flex justify-between items-center p-4">
                <div>
                  <h3 className="font-semibold">{a.name}</h3>
                  <p className="text-sm text-gray-500">{a.speciality || "—"}</p>
                  <p className="text-sm text-gray-500">{a.email || "—"}</p>
                </div>

                <div className="flex items-center gap-3">
                  {/* ✅ Bouton statut (online/offline) */}
                  <Button
                    variant={a.status === "online" ? "default" : "secondary"}
                    disabled={togglingId === Number(a.id)} /* 👈 cast sûr */
                    onClick={() => handleToggleStatus(a.id, a.status)}
                  >
                    {togglingId === Number(a.id)
                      ? "…"
                      : a.status === "online"
                      ? "🟢 Online"
                      : "⚪ Offline"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
