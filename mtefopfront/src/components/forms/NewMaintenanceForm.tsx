import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

import { useToast } from "@/hooks/use-toast";
import { agentService, Agent } from "@/services/agentService";

// 🔎 Les équipements passés par la page Maintenance
type SimpleEquipment = {
  id: string;
  name: string;
};

type NewMaintenanceFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipments: SimpleEquipment[];
};

// ✅ Validation du formulaire
const formSchema = z.object({
  equipmentId: z.string().min(1, "L'équipement est obligatoire"),
  type: z.enum(
    [
      "Maintenance préventive",
      "Maintenance corrective",
      "Réparation",
      "Mise à jour firmware",
      "Nettoyage système",
    ],
    { required_error: "Le type est obligatoire" }
  ),
  priority: z.enum(["high", "medium", "low"], {
    required_error: "La priorité est obligatoire",
  }),
  plannedDate: z.string().min(1, "La date planifiée est obligatoire"),
  technicianId: z.string().min(1, "Le technicien est obligatoire"),
});

type FormValues = z.infer<typeof formSchema>;

export function NewMaintenanceForm({
  open,
  onOpenChange,
  equipments,
}: NewMaintenanceFormProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      equipmentId: "",
      type: "Maintenance corrective",
      priority: "medium",
      plannedDate: "",
      technicianId: "",
    },
  });

  // 🔁 Quand on ouvre le modal : charger l’équipe support
  useEffect(() => {
    if (!open) return;

    const fetchAgents = async () => {
      try {
        const data = await agentService.getAll(); // ⬅️ important
        setAgents(data);
      } catch (error) {
        console.error("Erreur chargement agents", error);
        toast({
          title: "Erreur",
          description:
            "Impossible de charger la liste des techniciens (équipe support).",
          variant: "destructive",
        });
      }
    };

    fetchAgents();
  }, [open, toast]);

  const handleSubmit = async (values: FormValues) => {
    try {
      setSubmitting(true);

      const equip = equipments.find((e) => e.id === values.equipmentId);
      const tech = agents.find((a) => String(a.id) === values.technicianId);

      console.log("Nouvelle maintenance planifiée :", values);

      toast({
        title: "Maintenance planifiée",
        description: `Équipement : ${equip?.name ?? "?"} • Technicien : ${
          tech?.name ?? "?"
        }`,
      });

      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Erreur planification maintenance", error);
      toast({
        title: "Erreur",
        description:
          "Impossible de planifier la maintenance pour le moment.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Planifier une maintenance</DialogTitle>
          <DialogDescription>
            Nouvelle tâche de maintenance pour un équipement du parc.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            {/* ÉQUIPEMENT */}
            <FormField
              control={form.control}
              name="equipmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Équipement *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {equipments.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                          Aucun matériel en maintenance pour le moment.
                        </div>
                      ) : (
                        equipments.map((eq) => (
                          <SelectItem key={eq.id} value={eq.id}>
                            {eq.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* TYPE / PRIORITÉ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Maintenance préventive">
                          Maintenance préventive
                        </SelectItem>
                        <SelectItem value="Maintenance corrective">
                          Maintenance corrective
                        </SelectItem>
                        <SelectItem value="Réparation">
                          Réparation
                        </SelectItem>
                        <SelectItem value="Mise à jour firmware">
                          Mise à jour firmware
                        </SelectItem>
                        <SelectItem value="Nettoyage système">
                          Nettoyage système
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priorité *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Priorité" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="high">Haute</SelectItem>
                        <SelectItem value="medium">Moyenne</SelectItem>
                        <SelectItem value="low">Basse</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* DATE PLANIFIÉE */}
            <FormField
              control={form.control}
              name="plannedDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date planifiée *</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* TECHNICIEN (équipe support) */}
            <FormField
              control={form.control}
              name="technicianId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Technicien *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un technicien" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {agents.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-muted-foreground">
                          Aucune ressource dans l&apos;équipe support.
                        </div>
                      ) : (
                        agents.map((agent) => (
                          <SelectItem key={agent.id} value={String(agent.id)}>
                            {agent.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Boutons */}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Planification..." : "Planifier"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
