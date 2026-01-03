import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  equipment: z.string().min(1, "Équipement requis"),
  toLocation: z.string().min(1, "Destination requise"),
  toUser: z.string().optional(),
});

const availableEquipment = [
  { id: "EQ001", name: "Dell Latitude 5520", location: "Bureau 101" },
  { id: "EQ002", name: "HP EliteDesk 800", location: "Stock IT" },
  { id: "EQ003", name: "Samsung Monitor", location: "Bureau 205" },
];

interface TransferEquipmentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransferEquipmentForm({ open, onOpenChange }: TransferEquipmentFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      equipment: "",
      toLocation: "",
      toUser: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const selectedEquipment = availableEquipment.find(eq => eq.id === values.equipment);
    
    toast({
      title: "Transfert effectué",
      description: `${selectedEquipment?.name} transféré vers ${values.toLocation}`,
    });

    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Transférer un équipement</DialogTitle>
          <DialogDescription>
            Effectuez un transfert d'équipement
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="equipment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Équipement *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableEquipment.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} • {item.location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="toUser"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nouvel utilisateur</FormLabel>
                  <FormControl>
                    <Input placeholder="Nom de l'utilisateur" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="toLocation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nouvel emplacement *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Bureau 205" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Annuler
              </Button>
              <Button type="submit">Transférer</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
