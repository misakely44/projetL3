// src/pages/UserPortal.tsx
import { useEffect, useState, FormEvent } from "react";
import { apiClient } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Loader2, LogOut, User } from "lucide-react";

// Logo MTEFOP
import mtefopLogo from "@/assets/mtefpls-logo.png";

type UserEquipment = {
  id: number | string;
  name: string;
  type: string;
  status: string;
  serial_number: string;
  location: string | null;
  office?: {
    id: number;
    code: string;
    label: string;
  } | null;
};

export default function UserPortal() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toast } = useToast();

  const [activeView, setActiveView] = useState<"ticket" | "equipments">(
    "ticket"
  );

  const [equipments, setEquipments] = useState<UserEquipment[]>([]);
  const [loadingEquipments, setLoadingEquipments] = useState(false);

  const [selectedEquipment, setSelectedEquipment] =
    useState<UserEquipment | null>(null);

  const [problemDescription, setProblemDescription] = useState("");
  const [submittingTicket, setSubmittingTicket] = useState(false);

  useEffect(() => {
    const fetchMyEquipments = async () => {
      try {
        setLoadingEquipments(true);
        const { data } = await apiClient.get<UserEquipment[]>(
          "/v1/my-equipments"
        );
        setEquipments(data);
      } catch (error) {
        console.error("Erreur chargement équipements utilisateur:", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les équipements.",
          variant: "destructive",
        });
      } finally {
        setLoadingEquipments(false);
      }
    };

    fetchMyEquipments();
  }, [toast]);

  const openMaintenanceModal = (equipment: UserEquipment) => {
    setSelectedEquipment(equipment);
    setProblemDescription("");
  };

  const submitMaintenanceTicket = async () => {
    if (!selectedEquipment) return;

    if (!problemDescription.trim()) {
      toast({
        title: "Description obligatoire",
        description: "Veuillez décrire le problème rencontré.",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmittingTicket(true);

      const locationValue =
        selectedEquipment.office?.label ?? selectedEquipment.location ?? "";
      const departmentValue = selectedEquipment.office?.code ?? "";

      // ✅ (AJOUT) 1) Mettre le matériel en MAINTENANCE + mettre à jour l'emplacement
      // ⚠️ Assure-toi que ton backend supporte PATCH /v1/equipments/:id
      try {
        await apiClient.patch(`/v1/equipments/${selectedEquipment.id}`, {
          status: "Maintenance",
          location: locationValue,
        });

        // ✅ (AJOUT) Mettre à jour l'affichage local pour voir le changement tout de suite
        setEquipments((prev) =>
          prev.map((eq) =>
            String(eq.id) === String(selectedEquipment.id)
              ? { ...eq, status: "Maintenance", location: locationValue }
              : eq
          )
        );
      } catch (e) {
        console.error("Erreur update equipment (status/location):", e);
        // On continue quand même la création du ticket
      }

      // ✅ 2) Créer le ticket (inchangé)
      await apiClient.post("/v1/tickets", {
        subject: `Problème sur ${selectedEquipment.name} (${selectedEquipment.serial_number})`,
        description: problemDescription,
        priority: "Normale",
        requester_name: user?.name ?? "Utilisateur portail",
        location: locationValue,
        department: departmentValue,
        equipment_id: selectedEquipment.id,
      });

      toast({
        title: "Ticket créé",
        description:
          "Votre demande de maintenance a été envoyée au support.",
      });

      setSelectedEquipment(null);
      setProblemDescription("");
    } catch (error) {
      console.error("Erreur création ticket maintenance:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer la demande.",
        variant: "destructive",
      });
    } finally {
      setSubmittingTicket(false);
    }
  };

  // ----------- Formulaire création ticket classique ------------

  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const initialOffice =
    (user as any)?.office_code || (user as any)?.office || "";

  const [form, setForm] = useState({
    requester_name: user?.name ?? "",
    office: initialOffice,
    subject: "",
    description: "",
    priority: "Normale",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitTicket = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.subject.trim() || !form.description.trim()) {
      toast({
        title: "Champs obligatoires",
        description: "Le sujet et la description sont obligatoires.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmittingForm(true);

      await apiClient.post("/v1/tickets", {
        subject: form.subject,
        description: form.description,
        priority: form.priority,
        requester_name: form.requester_name,
        location: form.office,
      });

      toast({
        title: "Ticket envoyé",
        description: "Votre demande a été transmise à l'équipe support.",
      });

      setForm((prev) => ({
        ...prev,
        subject: "",
        description: "",
      }));
    } catch (error) {
      console.error("Erreur création ticket:", error);
      toast({
        title: "Erreur",
        description: "Impossible d'envoyer le ticket.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const bureauLabel =
    (user as any)?.office_code || (user as any)?.office || "Non défini";

  const userInitial =
    (user?.name && user.name.trim().charAt(0).toUpperCase()) || "U";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-50 flex flex-col">
        <div className="px-6 py-4 border-b border-slate-800">
          <h1 className="font-semibold text-lg">MTEFOP Digital</h1>
          <p className="text-xs text-slate-400">Espace Utilisateur</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Button
            variant={activeView === "ticket" ? "default" : "outline"}
            className={`w-full justify-start ${
              activeView === "ticket"
                ? "bg-slate-50 text-slate-900 hover:bg-slate-100"
                : "bg-slate-800 text-slate-50 border-slate-700 hover:bg-slate-700"
            }`}
            onClick={() => setActiveView("ticket")}
          >
            Créer un ticket
          </Button>

          <Button
            variant={activeView === "equipments" ? "default" : "outline"}
            className={`w-full justify-start ${
              activeView === "equipments"
                ? "bg-slate-50 text-slate-900 hover:bg-slate-100"
                : "bg-slate-800 text-slate-50 border-slate-700 hover:bg-slate-700"
            }`}
            onClick={() => setActiveView("equipments")}
          >
            Matériel de mon bureau
          </Button>
        </nav>
      </aside>

      {/* Contenu principal */}
      <main className="flex-1 p-8">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <img src={mtefopLogo} alt="MTEFOP" className="h-10 w-auto" />
            <div>
              <h1 className="font-bold text-slate-800">
                MTEFOP - Parc Informatique
              </h1>
              <p className="text-xs text-slate-500">
                Ministère du Travail de l'Emploi de la Fonction Publique
              </p>
            </div>
          </div>

          {/* Menu utilisateur (comme admin) */}
          <DropdownMenu>
            <DropdownMenuTrigger className="outline-none">
              <div className="h-10 w-10 rounded-full bg-blue-600 text-white grid place-items-center font-semibold cursor-pointer">
                {userInitial}
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-64">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">
                  {(user as any)?.email || "utilisateur@mtefop.gov"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {(user as any)?.email || ""}
                </p>
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => navigate("/profile")}>
                <User className="mr-2 h-4 w-4" />
                Profil
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-600 focus:text-red-600"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Se déconnecter
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* TITRE */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold">
            Support & Tickets –{" "}
            <span className="text-primary">Espace utilisateur</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Visualisez le matériel de votre bureau et signalez un problème.
          </p>
        </div>

        {/* ================== VUE ÉQUIPEMENTS ================== */}
        {activeView === "equipments" && (
          <>
            <Card className="mb-4">
              <CardHeader>
                <CardTitle>
                  Mes équipements – bureau{" "}
                  <span className="font-mono">{bureauLabel}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingEquipments ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Chargement…
                  </div>
                ) : equipments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Aucun matériel trouvé.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {equipments.map((eq) => (
                      <div
                        key={eq.id}
                        className="flex flex-col md:flex-row md:items-center md:justify-between border rounded-lg px-4 py-3 bg-white"
                      >
                        <div>
                          <div className="font-medium">
                            {eq.name}{" "}
                            <span className="text-xs text-muted-foreground">
                              ({eq.type})
                            </span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            N° série : {eq.serial_number} • Statut : {eq.status}
                          </div>
                          {eq.office && (
                            <div className="text-xs text-muted-foreground">
                              Bureau : {eq.office.code} – {eq.office.label}
                            </div>
                          )}
                        </div>

                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openMaintenanceModal(eq)}
                          className="mt-3 md:mt-0"
                        >
                          Déclarer une maintenance
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedEquipment && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 space-y-4">
                  <h2 className="text-lg font-semibold">
                    Déclarer un problème – {selectedEquipment.name}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Bureau : {selectedEquipment.office?.code} –{" "}
                    {selectedEquipment.office?.label}
                  </p>

                  <Textarea
                    rows={4}
                    placeholder="Décrivez le problème rencontré…"
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                  />

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setSelectedEquipment(null)}
                      disabled={submittingTicket}
                    >
                      Annuler
                    </Button>

                    <Button
                      type="button"
                      onClick={submitMaintenanceTicket}
                      disabled={submittingTicket}
                    >
                      {submittingTicket && (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      )}
                      Envoyer
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================== VUE NOUVEAU TICKET ================== */}
        {activeView === "ticket" && (
          <Card>
            <CardHeader>
              <CardTitle>
                Support & Tickets –{" "}
                <span className="text-primary">Nouvelle demande</span>
              </CardTitle>
            </CardHeader>

            <CardContent>
              <form className="space-y-4" onSubmit={handleSubmitTicket}>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Votre nom / prénom
                  </label>
                  <Input
                    name="requester_name"
                    value={form.requester_name}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Poste / Service / Bureau
                  </label>
                  <Input
                    name="office"
                    value={form.office}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Sujet du ticket
                  </label>
                  <Input
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Description détaillée
                  </label>
                  <Textarea
                    name="description"
                    rows={5}
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isSubmittingForm}>
                    {isSubmittingForm && (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    )}
                    Envoyer la demande
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
