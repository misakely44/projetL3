import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { userEquipmentService, UserEquipment } from "@/services/userEquipmentService";
import { apiClient } from "@/services/api";
import { Monitor, AlertTriangle } from "lucide-react";

export function UserEquipmentsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<UserEquipment[]>([]);
  const [loading, setLoading] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<UserEquipment | null>(null);
  const [problem, setProblem] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await userEquipmentService.list();
      setItems(data);
    } catch (e) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les équipements.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openReportDialog = (equipment: UserEquipment) => {
    setSelected(equipment);
    setProblem("");
    setDialogOpen(true);
  };

  const handleSubmitTicket = async () => {
    if (!problem.trim()) {
      toast({ title: "Description manquante", variant: "destructive" });
      return;
    }

    await apiClient.post("/v1/tickets", {
      subject: `Problème sur ${selected?.name}`,
      description: problem,
      equipment_id: selected?.id,
    });

    toast({ title: "Ticket envoyé !" });
    setDialogOpen(false);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Matériel de mon bureau
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? "Chargement..." : items.length === 0 ? "Aucun matériel" : (
            <div className="space-y-3">
              {items.map((eq) => (
                <div key={eq.id} className="p-4 border rounded-lg flex justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">EQ-{eq.id}</Badge>
                      <strong>{eq.name}</strong>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Type: {eq.type} — Série: {eq.serial_number}
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => openReportDialog(eq)}>
                    <AlertTriangle className="h-4 w-4" /> Déclarer maintenance
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Déclarer un problème – {selected?.name}</DialogTitle>
          </DialogHeader>

          <Textarea
            placeholder="Décrivez le problème rencontré…"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            rows={5}
          />

          <Button className="mt-3 w-full" onClick={handleSubmitTicket}>
            Envoyer
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
