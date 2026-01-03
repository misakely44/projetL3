import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useToast } from "@/hooks/use-toast"
import { ticketService } from "@/services/ticketService"

// ✅ Validation du formulaire
const formSchema = z.object({
  title: z.string().min(1, "Titre requis").max(200),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"], {
    required_error: "Priorité requise",
  }),
  category: z.string().min(1, "Catégorie requise"),
  requester: z.string().min(1, "Nom requis").max(100),
  bureau: z.string().min(1, "Bureau requis").max(150), // 🏢 correspond à "location"
  department: z.string().optional(),
})

interface NewTicketFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function NewTicketForm({ open, onOpenChange }: NewTicketFormProps) {
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      category: "",
      requester: "",
      bureau: "",
      department: "",
    },
  })

  // ✅ Suggestions de problèmes fréquents
  const problemSuggestions = [
    "Problème de connexion WiFi",
    "Imprimante bloquée",
    "Ordinateur lent",
    "Erreur réseau",
    "Demande d’installation logiciel",
    "Autre problème",
  ]

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      // ✅ Envoi vers Laravel (champs alignés avec TicketController)
      const newTicket = await ticketService.createTicket({
        title: values.title,
        description: values.description || "Non précisé",
        priority: values.priority,
        category: values.category,
        requester_name: values.requester,
        location: values.bureau, // ✅ correspond à la colonne "location"
        department: values.department || null,
      })

      // ✅ Confirmation visuelle
      toast({
        title: "✅ Ticket créé",
        description: `Le ticket "${newTicket.title}" a été créé avec succès.`,
      })

      // ✅ Réinitialise le formulaire et ferme la boîte
      form.reset()
      onOpenChange(false)

      // 🔁 Déclenche un rafraîchissement automatique du dashboard
      window.dispatchEvent(new Event("ticketCreated"))
    } catch (error: any) {
      console.error("Erreur création ticket:", error)
      toast({
        title: "❌ Erreur",
        description:
          error.response?.data?.message ||
          JSON.stringify(error.response?.data?.errors) ||
          "Impossible de créer le ticket. Vérifie la connexion au backend Laravel.",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Créer un ticket</DialogTitle>
          <DialogDescription>
            Remplis le formulaire ci-dessous pour signaler un problème ou une panne.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Demandeur et Bureau */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="requester"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Demandeur *</FormLabel>
                    <FormControl>
                      <Input placeholder="Nom complet" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bureau"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bureau / Localisation *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Ex: Bureau Informatique, 2ᵉ étage"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Catégorie et Priorité */}
            <div className="grid grid-cols-2 gap-4">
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
                          <SelectValue placeholder="Choisir une priorité" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="urgent">🔴 Urgente</SelectItem>
                        <SelectItem value="high">🔴 Élevée</SelectItem>
                        <SelectItem value="medium">🟡 Moyenne</SelectItem>
                        <SelectItem value="low">🟢 Faible</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Catégorie *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une catégorie" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="hardware">🖥️ Matériel</SelectItem>
                        <SelectItem value="software">💾 Logiciel</SelectItem>
                        <SelectItem value="network">🌐 Réseau</SelectItem>
                        <SelectItem value="other">❓ Autre</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Problème / Titre */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Problème *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner un problème" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {problemSuggestions.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description facultative */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (facultatif)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ajoute des précisions sur le problème (si nécessaire)..."
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Annuler
              </Button>
              <Button type="submit">Créer</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
