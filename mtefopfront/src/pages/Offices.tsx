// src/pages/Offices.tsx
import { useEffect, useState, FormEvent } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useToast } from "@/hooks/use-toast";
import { officeService, Office } from "@/services/officeService";

import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react";

export function Offices() {
  const { toast } = useToast();

  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Office | null>(null);
  const [formCode, setFormCode] = useState("");
  const [formLabel, setFormLabel] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOffices = async (query?: string) => {
    try {
      setLoading(true);
      const data = await officeService.list(query);
      setOffices(data);
    } catch (error) {
      console.error("Erreur chargement bureaux:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger la liste des bureaux.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffices();
  }, []);

  const openCreateDialog = () => {
    setEditing(null);
    setFormCode("");
    setFormLabel("");
    setDialogOpen(true);
  };

  const openEditDialog = (office: Office) => {
    setEditing(office);
    setFormCode(office.code);
    setFormLabel(office.label);
    setDialogOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formCode.trim() || !formLabel.trim()) {
      toast({
        title: "Champs obligatoires",
        description: "Le code et le nom du bureau sont obligatoires.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);
      const payload = {
        code: formCode.trim(),
        label: formLabel.trim(),
      };

      if (editing) {
        await officeService.update(editing.id, payload);
        toast({
          title: "Bureau mis à jour",
          description: `Le bureau ${payload.code} a été modifié.`,
        });
      } else {
        await officeService.create(payload);
        toast({
          title: "Bureau créé",
          description: `Le bureau ${payload.code} a été ajouté.`,
        });
      }

      setDialogOpen(false);
      setEditing(null);
      setFormCode("");
      setFormLabel("");
      await loadOffices(search || undefined);
    } catch (error: any) {
      console.error("Erreur sauvegarde bureau:", error);
      const message =
        error?.response?.data?.message ||
        "Une erreur est survenue lors de l'enregistrement du bureau.";
      toast({
        title: "Erreur",
        description: message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (office: Office) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment supprimer le bureau "${office.code} - ${office.label}" ?`
    );

    if (!confirmation) return;

    try {
      await officeService.remove(office.id);
      toast({
        title: "Bureau supprimé",
        description: `Le bureau ${office.code} a été supprimé.`,
      });
      await loadOffices(search || undefined);
    } catch (error: any) {
      console.error("Erreur suppression bureau:", error);
      const message =
        error?.response?.data?.message ||
        "Impossible de supprimer ce bureau. Vérifiez s'il est utilisé par des équipements.";
      toast({
        title: "Erreur",
        description: message,
        variant: "destructive",
      });
    }
  };

  const handleSearch = async () => {
    await loadOffices(search || undefined);
  };

  const handleSearchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await handleSearch();
  };

  return (
    <DashboardLayout>
      {/* ✅ plus de props sur DashboardHeader */}
      <DashboardHeader />

      <main className="p-4 lg:p-6 space-y-4">
        {/* ✅ titre / description spécifiques à la page */}
        <section className="mb-2">
          <h1 className="text-2xl font-bold">
            Bureaux (portes / services)
          </h1>
          <p className="text-sm text-muted-foreground">
            Gérez les bureaux du MTEFOP par porte (P02, P506, P512, etc.) et
            rattachez-les ensuite aux équipements et postes de travail.
          </p>
        </section>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base sm:text-lg">
              Liste des bureaux
            </CardTitle>

            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par code ou service..."
                    className="pl-8 w-56"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="outline" size="sm">
                  Rechercher
                </Button>
              </form>

              <Button size="sm" onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                Nouveau bureau
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Code</TableHead>
                    <TableHead>Service / Bureau</TableHead>
                    <TableHead className="w-32 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Chargement des bureaux...
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : offices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-6">
                        <p className="text-sm text-muted-foreground">
                          Aucun bureau trouvé. Ajoutez un bureau avec le bouton
                          « Nouveau bureau ».
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    offices.map((office) => (
                      <TableRow key={office.id}>
                        <TableCell className="font-mono font-medium">
                          {office.code}
                        </TableCell>
                        <TableCell>{office.label}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => openEditDialog(office)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              className="h-8 w-8"
                              onClick={() => handleDelete(office)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Dialog création / édition bureau */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Modifier un bureau" : "Nouveau bureau"}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Code de la porte (ex: P02, P506)
                </label>
                <Input
                  value={formCode}
                  onChange={(e) =>
                    setFormCode(e.target.value.toUpperCase())
                  }
                  placeholder="P02"
                  maxLength={10}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Nom du service / bureau
                </label>
                <Input
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="Service des archives et fichiers électroniques"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={saving}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {editing ? "Enregistrer" : "Créer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </main>
    </DashboardLayout>
  );
}
