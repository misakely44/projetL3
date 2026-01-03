import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, ArrowLeftRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { equipmentService } from "@/services/equipmentService";

// 🔹 Type minimal requis par le dialog (évite tout conflit de types)
type EquipmentBase = {
  id: number | string;
  name: string;
  location: string;
  serial_number: string;
};

const schema = z.object({
  equipmentId: z.union([z.string(), z.number()]),
  location: z.string().min(1, "Nouvelle localisation requise"),
  status: z.enum(["Disponible", "Assigné", "Maintenance"]).optional(),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  items: EquipmentBase[];        // ✅ accepte n'importe quel type structurel équivalent
  onTransferred?: () => void;
  triggerClassName?: string;
};

export default function TransferEquipmentDialog({ items, onTransferred, triggerClassName }: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      equipmentId: items[0]?.id ?? "",
      location: "",
      status: undefined,
    },
  });

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true);
      const id = typeof values.equipmentId === "string" ? Number(values.equipmentId) : values.equipmentId;
      await equipmentService.transfer(id, values.location, values.status as any);
      toast({ title: "Transfert effectué", description: "La localisation a été mise à jour." });
      setOpen(false);
      onTransferred?.();
      form.reset({ equipmentId: items[0]?.id ?? "", location: "", status: undefined });
    } catch (e: any) {
      const msg = e?.response?.data?.message || "Erreur lors du transfert.";
      toast({ title: "Échec", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) form.reset({ equipmentId: items[0]?.id ?? "", location: "", status: undefined });
      }}
    >
      <DialogTrigger asChild>
        <Button className={triggerClassName ?? "h-9 px-4"} variant="outline">
          <ArrowLeftRight className="mr-2 h-4 w-4" />
          Transférer
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Transférer un matériel</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="equipmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Matériel</FormLabel>
                  <FormControl>
                    <Select
                      value={String(field.value ?? "")}
                      onValueChange={(v) => field.onChange(v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choisir un matériel" />
                      </SelectTrigger>
                      <SelectContent>
                        {items.map((it) => (
                          <SelectItem key={String(it.id)} value={String(it.id)}>
                            {it.name} — {it.location} — SN {it.serial_number}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nouveau bureau / localisation</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Bureau 203 / Antananarivo - RH" {...field} />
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
                  <FormLabel>Statut (optionnel)</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value ?? ""}
                      onValueChange={(v) => field.onChange((v || undefined) as any)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Ne pas changer" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Disponible">Disponible</SelectItem>
                        <SelectItem value="Assigné">Assigné</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirmer le transfert
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
