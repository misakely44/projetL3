import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  Edit,
  Trash2,
  Wrench
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ticketService } from "@/services/ticketService";
import AssignTicketDialog from "@/components/dashboard/AssignTicketDialog";
import { TicketDetailsDialog } from "@/components/TicketDetailsDialog";

interface Ticket {
  id: string;
  dbId: string;
  title: string;
  description?: string;
  user: { name: string };
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
  category: string;
  department?: string;
  assignedTo?: { id: string; name: string };
}

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-orange-100 text-orange-800",
  urgent: "bg-red-100 text-red-800",
};

const statusIcons = {
  open: AlertCircle,
  in_progress: Clock,
  resolved: CheckCircle,
  closed: XCircle,
};

const statusLabels = {
  open: "Ouvert",
  in_progress: "En cours",
  resolved: "Résolu",
  closed: "Fermé",
};

export function TicketsList() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");

  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [ticketToEdit, setTicketToEdit] = useState<Ticket | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const data = await ticketService.getTickets();

      const formattedTickets: Ticket[] = data.map((ticket: any) => ({
        id: `TK-${String(ticket.id).padStart(3, "0")}`,
        dbId: String(ticket.id),
        title: ticket.title,
        description: ticket.description,
        user: { name: ticket.requester_name || "Anonyme" },
        priority: ticket.priority,
        status: ticket.status,
        createdAt: new Date(ticket.created_at).toLocaleString(),
        category: ticket.category,
        department: ticket.department,
        assignedTo: ticket.assigned_to_user
          ? {
              id: ticket.assigned_to_user.id,
              name: ticket.assigned_to_user.name
            }
          : undefined
      }));

      setTickets(formattedTickets);
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de récupérer les tickets.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDetailsClick = (ticket: Ticket) => {
    // 🧱 Correction : on transmet l’ID numérique au dialog
    setSelectedTicketId(String(Number(ticket.dbId ?? ticket.id)));
    setDetailsDialogOpen(true);
  };

  const handleAssignClick = (ticket: Ticket) => {
    setSelectedTicketId(ticket.dbId);
    setAssignDialogOpen(true);
  };

  const handleEditClick = (ticket: Ticket) => {
    setTicketToEdit(ticket);
    setEditTitle(ticket.title);
    setEditDescription(ticket.description || "");
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!ticketToEdit) return;
    try {
      await ticketService.updateTicket(ticketToEdit.dbId, {
        title: editTitle,
        description: editDescription,
      });
      toast({ title: "✅ Ticket modifié avec succès." });
      setEditDialogOpen(false);
      fetchTickets();
    } catch (error) {
      toast({
        title: "Erreur ❌",
        description: "Impossible de modifier le ticket.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce ticket ?")) return;
    try {
      await ticketService.deleteTicket(id);
      toast({ title: "🗑️ Ticket supprimé avec succès." });
      fetchTickets();
    } catch {
      toast({
        title: "Erreur ❌",
        description: "Impossible de supprimer le ticket.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Card className="dashboard-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            Tickets récents
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {tickets.map((ticket) => {
            const StatusIcon = statusIcons[ticket.status];
            return (
              <div
                key={ticket.dbId}
                className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/30 transition"
              >
                <div className="h-10 w-10 mt-1 rounded-full bg-primary/10 flex items-center justify-center">
                  <StatusIcon className="h-5 w-5 text-primary" />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-primary">
                        #{ticket.id}
                      </span>
                      <Badge className={priorityColors[ticket.priority]}>
                        {ticket.priority.toUpperCase()}
                      </Badge>
                    </div>

                    <span className="text-sm text-muted-foreground">
                      {statusLabels[ticket.status]}
                    </span>
                  </div>

                  <h4 className="text-base font-semibold">{ticket.title}</h4>

                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Par : {ticket.user.name}</span>
                    <span>{ticket.createdAt}</span>
                  </div>

                  <div className="flex gap-2 pt-2">
                    {/* ✅ Correction appliquée ici */}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDetailsClick(ticket)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-blue-600"
                      onClick={() => handleAssignClick(ticket)}
                    >
                      <Wrench className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      className="text-green-600"
                      onClick={() => handleEditClick(ticket)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(ticket.dbId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <AssignTicketDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        ticketId={selectedTicketId}
        onAssigned={fetchTickets}
      />

      <TicketDetailsDialog
        open={detailsDialogOpen}
        onOpenChange={setDetailsDialogOpen}
        ticketId={selectedTicketId}
        onUpdate={fetchTickets}
      />

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Modifier le ticket</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
            <Textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} rows={4} />
            <Button onClick={handleSaveEdit}>Enregistrer</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
