import { useState, useEffect, useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  Computer,
  Monitor,
  HardDrive,
  Activity,
  AlertTriangle,
  CheckCircle,
  Search,
  Filter,
  Settings,
  Box,
  Laptop2,
  Printer,
  Smartphone,
} from "lucide-react";

import { apiClient } from "@/services/api";


import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";


type EquipmentStatus = "Disponible" | "Assigné" | "Maintenance";

type ApiEquipment = {
  id: number;
  name: string;
  type: string; // Portable | Bureau | Écran | Imprimante | Mobile
  status: EquipmentStatus;
  serial_number: string;
  location: string;
  asset_id?: string | null;
  warranty_end?: string | null;
  user_id?: number | null;
  department_name?: string | null;

  model?: string | null;
  cpu?: string | null;
  ram?: string | null;
  storage?: string | null;
  ip_address?: string | null;
};

type EquipmentItem = {
  // id affiché (EQ-001, etc.)
  id: string;
  // 🆕 id réel en base (pour l’API)
  equipmentId: number;
  name: string;
  type: string;
  department: string;
  location: string;
  model: string;
  status: EquipmentStatus;
  serialNumber: string;
  storage: string;
  lastUpdate: string;
};

type EquipmentWithScore = EquipmentItem & { searchScore?: number };

// =============== COMPONENT ===============

export function StockInformatiquePage() {
  const { toast } = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [equipments, setEquipments] = useState<EquipmentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 🆕 pour gérer le loader sur un matériel en cours d’assignation
  const [assigningId, setAssigningId] = useState<number | null>(null);

  // ---------- Récupération du stock ----------
  useEffect(() => {
    const fetchEquipments = async () => {
      try {
        setIsLoading(true);
        const response = await apiClient.get<ApiEquipment[]>("/v1/equipments");
        const data = response.data;

        const mapped: EquipmentItem[] = data.map((e) => ({
          id: e.asset_id || `EQ-${e.id}`,
          equipmentId: e.id, // 🆕 id réel en base
          name: e.name,
          type: e.type || "N/A",
          department: e.department_name || "Non défini",
          location: e.location || "Non définie",
          model: e.model || e.serial_number || "N/A",
          status: e.status,
          serialNumber: e.serial_number || "N/A",
          storage: e.storage || "N/A",
          lastUpdate: e.warranty_end || new Date().toISOString(),
        }));

        setEquipments(mapped);
      } catch (error: any) {
        console.error("Erreur chargement stock", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger le stock informatique.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchEquipments();
  }, [toast]);

  // ---------- Helpers status ----------

  const getStatusColor = (status: EquipmentStatus) => {
    switch (status) {
      case "Disponible":
        return "bg-blue-100 text-blue-800";
      case "Assigné":
        return "bg-green-100 text-green-800";
      case "Maintenance":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: EquipmentStatus) => {
    switch (status) {
      case "Disponible":
        return <CheckCircle className="h-3 w-3" />;
      case "Assigné":
        return <Activity className="h-3 w-3" />;
      case "Maintenance":
        return <AlertTriangle className="h-3 w-3" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  // ---------- Stats par TYPE (Portable, Bureau, Écran, Imprimante, Mobile) ----------

  const statsByType = useMemo(() => {
    const build = (typeLabel: string) => {
  const list = equipments.filter(
    (e) => e.type === typeLabel && e.status === "Disponible"
  );
  const total = list.length;
  const disponibles = total;
  const assignes = 0;
  return { total, disponibles, assignes };
};

    return {
      portables: build("Portable"),
      postesFixes: build("Bureau"),
      ecrans: build("Écran"),
      imprimantes: build("Imprimante"),
      mobiles: build("Mobile"),
    };
  }, [equipments]);

  // ---------- Algo de recherche (inchangé) ----------

  const levenshteinDistance = (a: string, b: string): number => {
    const matrix: number[][] = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[b.length][a.length];
  };

  const calculateSimilarity = (text: string, query: string): number => {
    const textLower = text.toLowerCase();
    const queryLower = query.toLowerCase();

    if (textLower.includes(queryLower)) return 100;

    const textWords = textLower.split(/\s+/);
    const queryWords = queryLower.split(/\s+/);

    let wordMatchScore = 0;
    for (const queryWord of queryWords) {
      for (const textWord of textWords) {
        if (textWord.includes(queryWord) || queryWord.includes(textWord)) {
          wordMatchScore += 50;
        } else {
          const distance = levenshteinDistance(queryWord, textWord);
          const maxLength = Math.max(queryWord.length, textWord.length);
          if (distance <= 2 && maxLength > 3) {
            wordMatchScore += Math.max(0, 30 - distance * 10);
          }
        }
      }
    }

    return Math.min(wordMatchScore, 100);
  };

  const searchEquipments = (
    list: EquipmentItem[],
    query: string
  ): EquipmentWithScore[] => {
    if (!query.trim()) return list;

    const resultsWithScore: EquipmentWithScore[] = list.map((eq) => {
      const fields = [
        eq.name,
        eq.type,
        eq.department,
        eq.location,
        eq.model,
        eq.serialNumber,
        eq.id,
        eq.status,
      ] as string[];

      let maxScore = 0;
      fields.forEach((field) => {
        const score = calculateSimilarity(field, query);
        maxScore = Math.max(maxScore, score);
      });

      return { ...eq, searchScore: maxScore };
    });

    return resultsWithScore
      .filter((item) => (item.searchScore ?? 0) >= 15)
      .sort((a, b) => (b.searchScore ?? 0) - (a.searchScore ?? 0));
  };

  // On ne garde dans le "stock" que les équipements disponibles
const availableEquipments = equipments.filter(
  (e) => e.status === "Disponible"
);

// On applique ensuite ta recherche avancée uniquement sur ces disponibles
const filteredEquipments = searchEquipments(availableEquipments, searchQuery);


  // ---------- 🆕 Handler d’assignation ----------

  const handleAssign = async (eq: EquipmentItem) => {
    try {
      setAssigningId(eq.equipmentId);

      // On utilise la route existante de mise à jour
      await apiClient.put(`/v1/equipments/${eq.equipmentId}`, {
        status: "Assigné",
      });

      // On enlève ce matériel du stock côté front
      setEquipments((prev) =>
        prev.filter((item) => item.equipmentId !== eq.equipmentId)
      );

      toast({
        title: "Matériel assigné",
        description: `${eq.name} a été déplacé vers les postes de travail.`,
      });
    } catch (error: any) {
      console.error("Erreur assignation matériel", error);
      toast({
        title: "Erreur",
        description:
          error?.response?.data?.message ??
          "Impossible d'assigner ce matériel.",
        variant: "destructive",
      });
    } finally {
      setAssigningId(null);
    }
  };

  // =============== RENDER ===============

  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="p-6 space-y-6 animate-fade-in">
        {/* ====== HEADER ====== */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Stock informatique
              </h1>
              <p className="text-muted-foreground mt-1">
                Suivi des matériels disponibles et affectés aux postes de
                travail du MTEFPLS
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="gap-2 border-primary/20"
                onClick={() => {}}
              >
                <Filter className="h-4 w-4" />
                Filtrer
              </Button>
            </div>
          </div>
        </div>

        {/* ====== SEARCH ====== */}
        <Card className="dashboard-card">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par type, département, modèle..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0"
                      onClick={() => setSearchQuery("")}
                    >
                      ×
                    </Button>
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                className="gap-2 border-primary/20 hover:bg-primary/10"
                onClick={() => {}}
              >
                <Search className="h-4 w-4" />
                Types / filtres
              </Button>
            </div>
            {searchQuery && (
              <div className="mt-2 text-sm text-muted-foreground">
                {filteredEquipments.length} matériel(s) trouvé(s) pour "
                {searchQuery}"
                {filteredEquipments.length > 0 && (
                  <span className="ml-2 text-xs">(triés par pertinence)</span>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* ====== CARTES PAR TYPE ====== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Portables */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Portables</CardTitle>
              <Laptop2 className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">
                {statsByType.portables.total}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {statsByType.portables.disponibles} disponibles •{" "}
                {statsByType.portables.assignes} assignés
              </p>
            </CardContent>
          </Card>

          {/* Postes fixes */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Postes fixes</CardTitle>
              <Monitor className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">
                {statsByType.postesFixes.total}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {statsByType.postesFixes.disponibles} disponibles •{" "}
                {statsByType.postesFixes.assignes} assignés
              </p>
            </CardContent>
          </Card>

          {/* Écrans */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Écrans</CardTitle>
              <Monitor className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">
                {statsByType.ecrans.total}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {statsByType.ecrans.disponibles} disponibles •{" "}
                {statsByType.ecrans.assignes} assignés
              </p>
            </CardContent>
          </Card>

          {/* Imprimantes */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Imprimantes</CardTitle>
              <Printer className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">
                {statsByType.imprimantes.total}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {statsByType.imprimantes.disponibles} disponibles •{" "}
                {statsByType.imprimantes.assignes} assignés
              </p>
            </CardContent>
          </Card>

          {/* Mobiles */}
          <Card className="shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Mobiles</CardTitle>
              <Smartphone className="w-4 h-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">
                {statsByType.mobiles.total}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {statsByType.mobiles.disponibles} disponibles •{" "}
                {statsByType.mobiles.assignes} assignés
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ====== LISTE DES ÉQUIPEMENTS ====== */}
        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-5 w-5" />
              Liste des équipements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Chargement des équipements...
              </div>
            ) : filteredEquipments.length === 0 ? (
              <div className="text-center py-12">
                <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium mb-2">
                  Aucun équipement trouvé
                </h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? `Aucun résultat similaire pour "${searchQuery}". Essayez des termes plus généraux ou vérifiez l'orthographe.`
                    : "Ajoutez un matériel ou modifiez les filtres de recherche."}
                </p>
                {searchQuery && (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setSearchQuery("")}
                  >
                    Effacer la recherche
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEquipments.map((eq) => (
                  <div
                    key={eq.id}
                    className="p-4 border border-border/50 rounded-lg hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="font-mono">
                            {eq.id}
                          </Badge>
                          <Badge className={getStatusColor(eq.status)}>
                            {getStatusIcon(eq.status)}
                            <span className="ml-1">{eq.status}</span>
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-foreground">
                              Nom:
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {eq.name}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-foreground">
                              Type:
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {eq.type}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-foreground">
                              Département:
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {eq.department}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Computer className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {eq.model}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <HardDrive className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              Stockage: {eq.storage}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div>
                            <span className="font-medium">N° série:</span>{" "}
                            {eq.serialNumber}
                          </div>
                          <div>
                            <span className="font-medium">Dernière MàJ:</span>{" "}
                            {new Date(eq.lastUpdate).toLocaleDateString("fr-FR")}
                          </div>
                        </div>
                      </div>

                      {/* Boutons Actions */}
                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          onClick={() =>
                            toast({
                              title: "Détails du matériel",
                              description: `Détails pour ${eq.name} (à implémenter).`,
                            })
                          }
                        >
                          <Settings className="h-3 w-3" />
                          Détails
                        </Button>

                        {/* 🆕 Bouton ASSIGNER + AlertDialog */}
                        {eq.status === "Disponible" && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1"
                                disabled={assigningId === eq.equipmentId}
                              >
                                <Box className="h-3 w-3" />
                                {assigningId === eq.equipmentId
                                  ? "Assignation..."
                                  : "Assigner"}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Assigner ce matériel ?
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Ce matériel sera retiré du stock et apparaîtra
                                  dans la liste des postes de travail
                                  (équipements assignés).
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <div className="flex justify-end gap-2 mt-4">
                                <AlertDialogCancel asChild>
                                  <Button variant="outline">Annuler</Button>
                                </AlertDialogCancel>
                                <AlertDialogAction asChild>
                                  <Button
                                    variant="default"
                                    onClick={() => handleAssign(eq)}
                                    disabled={assigningId === eq.equipmentId}
                                  >
                                    Confirmer
                                  </Button>
                                </AlertDialogAction>
                              </div>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
