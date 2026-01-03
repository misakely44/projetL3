// src/components/inventory/AddEquipmentDialog.tsx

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
import { inventoryService } from "@/services/inventoryService";
import { useToast } from "@/hooks/use-toast";

// 🆕 service bureaux
import { officeService, type Office } from "@/services/officeService";

// ⚙️ Validation du formulaire
// - Statut : Disponible ou Assigné (plus de Maintenance)
// - Location obligatoire uniquement si Assigné
const formSchema = z
  .object({
    name: z.string().min(2, "Nom obligatoire"),
    type: z.enum(["Portable", "Bureau", "Écran", "Imprimante", "Mobile"]),
    status: z.enum(["Disponible", "Assigné"]),
    serial_number: z.string().min(1, "Numéro de série obligatoire"),
    location: z.string().optional(),

    // champs techniques (facultatifs)
    model: z.string().optional(),
    cpu: z.string().optional(),
    ram: z.string().optional(),
    storage: z.string().optional(),
    ip_address: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // 🔒 Si Assigné → localisation obligatoire
    if (data.status === "Assigné") {
      if (!data.location || data.location.trim().length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["location"],
          message:
            "La localisation (bureau / service) est obligatoire quand le matériel est assigné",
        });
      }
    }
  });

type FormValues = z.infer<typeof formSchema>;

type Props = {
  onCreated?: () => void;
  triggerClassName?: string;
};

export default function AddEquipmentDialog({
  onCreated,
  triggerClassName,
}: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 🆕 état pour les bureaux
  const [offices, setOffices] = useState<Office[]>([]);
  const [loadingOffices, setLoadingOffices] = useState(false);
  const [hasLoadedOffices, setHasLoadedOffices] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      type: "Portable",
      status: "Disponible",
      serial_number: "",
      location: "",
      model: "",
      cpu: "",
      ram: "",
      storage: "",
      ip_address: "",
    },
  });

  const status = form.watch("status");

  // 🆕 Charger les bureaux seulement quand le statut = "Assigné"
  useEffect(() => {
    if (status !== "Assigné") {
      // si on repasse à Disponible, on vide la location
      form.setValue("location", "");
      return;
    }

    if (hasLoadedOffices) return;

    const fetchOffices = async () => {
      try {
        setLoadingOffices(true);
        const data = await officeService.list();
        setOffices(data);
        setHasLoadedOffices(true);
      } catch (error) {
        console.error("Erreur chargement bureaux:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger la liste des bureaux.",
          variant: "destructive",
        });
      } finally {
        setLoadingOffices(false);
      }
    };

    fetchOffices();
  }, [status, hasLoadedOffices, form, toast]);

  const handleSubmit = async (values: FormValues) => {
    try {
      setSubmitting(true);

      // 💡 Pour ne pas casser la validation Laravel :
      // si le matos est "Disponible", on force une localisation par défaut
      const payload: any = {
        ...values,
      };

      if (
        payload.status === "Disponible" &&
        (!payload.location || payload.location.trim().length === 0)
      ) {
        payload.location = "STOCK INFORMATIQUE";
      }

      // Envoi au backend
      await inventoryService.create(payload);

      toast({
        title: "Matériel ajouté",
        description: "L'équipement a bien été enregistré dans le parc.",
      });

      form.reset({
        name: "",
        type: "Portable",
        status: "Disponible",
        serial_number: "",
        location: "",
        model: "",
        cpu: "",
        ram: "",
        storage: "",
        ip_address: "",
      });
      setOpen(false);

      if (onCreated) onCreated();
    } catch (error: any) {
      console.error("Erreur ajout matériel", error);
      toast({
        title: "Erreur",
        description:
          error?.response?.data?.message ??
          "Impossible d'ajouter le matériel.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button
        type="button"
        className={triggerClassName ?? "h-9 px-4"}
        onClick={() => setOpen(true)}
      >
        Ajouter un matériel
      </Button>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Ajouter un matériel</DialogTitle>
          <DialogDescription>
            Renseignez les informations principales de l’équipement.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            className="space-y-6"
            onSubmit={form.handleSubmit(handleSubmit)}
          >
            {/* --- Bloc principal --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Nom de l’équipement</FormLabel>
                    <FormControl>
                      <Input placeholder="Dell Latitude 5520" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Portable">Portable</SelectItem>
                          <SelectItem value="Bureau">Bureau</SelectItem>
                          <SelectItem value="Écran">Écran</SelectItem>
                          <SelectItem value="Imprimante">
                            Imprimante
                          </SelectItem>
                          <SelectItem value="Mobile">Mobile</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Statut</FormLabel>
                    <FormControl>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner un statut" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Disponible">
                            Disponible
                          </SelectItem>
                          <SelectItem value="Assigné">Assigné</SelectItem>
                          {/* 🚫 Maintenance supprimée ici */}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="serial_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Numéro de série</FormLabel>
                    <FormControl>
                      <Input placeholder="DL5520-001" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* 🆕 Localisation : seulement si Assigné (bureaux en options) */}
              {status === "Assigné" && (
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bureau / Localisation</FormLabel>
                      <FormControl>
                        <Select
                          value={field.value || ""}
                          onValueChange={field.onChange}
                          disabled={loadingOffices}
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                loadingOffices
                                  ? "Chargement des bureaux..."
                                  : "Sélectionnez un bureau"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {offices.map((office) => (
                              <SelectItem
                                key={office.id}
                                value={`${office.code} - ${office.label}`}
                              >
                                {office.code} – {office.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            {/* Bloc Détails techniques */}
            <div className="border-t pt-4 mt-2 space-y-4">
              <h4 className="text-sm font-medium text-muted-foreground">
                Détails techniques (optionnels)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="model"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Modèle</FormLabel>
                      <FormControl>
                        <Input placeholder="Dell OptiPlex 7090" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cpu"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Processeur</FormLabel>
                      <FormControl>
                        <Input placeholder="Intel Core i7-11700" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ram"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mémoire (RAM)</FormLabel>
                      <FormControl>
                        <Input placeholder="16 GB" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="storage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stockage</FormLabel>
                      <FormControl>
                        <Input placeholder="512 GB SSD" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="ip_address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Adresse IP</FormLabel>
                      <FormControl>
                        <Input placeholder="192.168.1.101" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={submitting}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Enregistrement..." : "Enregistrer"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
