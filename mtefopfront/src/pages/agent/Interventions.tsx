import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ticketService } from "@/services/ticketService";

export default function AgentInterventions() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      const data = await ticketService.getMyInterventions();
      setTickets(data || []);
    } catch {
      toast({
        title: "Erreur",
        description: "Impossible de charger vos interventions.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  if (loading) return <div className="p-6">Chargement…</div>;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Mes interventions</h1>

      {tickets.map((t) => {
        const isDone = t.status === "resolved" || t.status === "closed";
        return (
          <Card key={t.id} className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{t.title}</span>
                <span className="text-sm text-muted-foreground">
                  {t.status === "in_progress"
                    ? "En cours"
                    : t.status === "resolved"
                    ? "Résolu"
                    : t.status === "closed"
                    ? "Fermé"
                    : "Ouvert"}
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {t.description ?? "—"}
              </p>

              {/* ✅ recharge la liste après succès */}
              <CompleteForm
                ticketId={t.id}
                onSuccess={fetchTickets}
                disabled={isDone}
              />

              <PartRequestForm
                ticketId={t.id}
                onSuccess={fetchTickets}
                disabled={isDone}
              />
            </CardContent>
          </Card>
        );
      })}

      {tickets.length === 0 && <p>Aucune intervention assignée.</p>}
    </div>
  );
}

function CompleteForm({
  ticketId,
  onSuccess,
  disabled,
}: {
  ticketId: number | string;
  onSuccess: () => void;
  disabled?: boolean;
}) {
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    try {
      setSaving(true);
      // ✅ ID numérique garanti
      await ticketService.completeTicket(Number(ticketId), note);
      toast({ title: "Intervention validée ✅" });
      setNote(""); // reset
      onSuccess(); // recharge la liste
    } catch {
      toast({
        title: "Erreur",
        description: "Impossible de valider.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border rounded p-3 space-y-2">
      <p className="font-medium">Terminer l’intervention</p>
      <Textarea
        placeholder="Note de résolution (optionnel)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        disabled={disabled || saving}
      />
      <Button onClick={onSubmit} disabled={disabled || saving}>
        Valider terminé
      </Button>
    </div>
  );
}

function PartRequestForm({
  ticketId,
  onSuccess,
  disabled,
}: {
  ticketId: number | string;
  onSuccess: () => void;
  disabled?: boolean;
}) {
  const { toast } = useToast();
  const [rows, setRows] = useState([{ ref: "", qty: 1, note: "" }]);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  const addRow = () => setRows((r) => [...r, { ref: "", qty: 1, note: "" }]);
  const setRow = (i: number, key: "ref" | "qty" | "note", val: any) => {
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [key]: val } : row)));
  };

  const onSubmit = async () => {
    try {
      setSending(true);
      const items = rows.filter((r) => r.ref && r.qty > 0);
      if (items.length === 0) {
        toast({ title: "Ajoute au moins une pièce.", variant: "destructive" });
        return;
      }
      // ✅ ID numérique garanti
      await ticketService.requestPart(Number(ticketId), items, note);
      toast({ title: "Demande de pièce envoyée 🧩" });

      // reset simple
      setRows([{ ref: "", qty: 1, note: "" }]);
      setNote("");

      onSuccess(); // recharge la liste
    } catch {
      toast({
        title: "Erreur",
        description: "Envoi impossible.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border rounded p-3 space-y-2">
      <p className="font-medium">Demande de pièce</p>
      {rows.map((r, i) => (
        <div className="grid grid-cols-3 gap-2" key={i}>
          <Input
            placeholder="Référence"
            value={r.ref}
            onChange={(e) => setRow(i, "ref", e.target.value)}
            disabled={disabled || sending}
          />
          <Input
            type="number"
            min={1}
            placeholder="Qté"
            value={r.qty}
            onChange={(e) => setRow(i, "qty", Number(e.target.value))}
            disabled={disabled || sending}
          />
          <Input
            placeholder="Note"
            value={r.note}
            onChange={(e) => setRow(i, "note", e.target.value)}
            disabled={disabled || sending}
          />
        </div>
      ))}
      <div className="flex gap-2">
        <Button variant="outline" onClick={addRow} disabled={disabled || sending}>
          + Ajouter une pièce
        </Button>
      </div>
      <Textarea
        placeholder="Note globale (optionnel)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        disabled={disabled || sending}
      />
      <Button onClick={onSubmit} disabled={disabled || sending}>
        Envoyer la demande
      </Button>
    </div>
  );
}
