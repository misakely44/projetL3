// src/pages/Workstations.tsx
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AddWorkstationForm } from "@/components/forms/AddWorkstationForm";
import { DepartmentSearch } from "@/components/DepartmentSearch";
import { useToast } from "@/hooks/use-toast";
import {
  Computer,
  Monitor,
  HardDrive,
  Cpu,
  MemoryStick,
  Activity,
  AlertTriangle,
  CheckCircle,
  Search,
  Plus,
  Filter,
  Power,
  Eye,
} from "lucide-react";

// ✅ on utilise le client axios commun
import { apiClient } from "@/services/api";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// ================= TYPES =================

type Workstation = {
  id: string;
  name: string;
  user: string;
  department: string; // ici on va afficher le bureau
  model: string;
  processor: string;
  memory: string;
  storage: string;
  status: string;
  lastUpdate: string;
  ipAddress: string;
};

type ApiEquipment = {
  id: number;
  name: string;
  type: string;
  status: string; // "Disponible", "Assigné", "Maintenance"
  serial_number: string;
  location: string;
  asset_id?: string | null;
  warranty_end?: string | null;
  user_id?: number | null;
  department_name?: string | null;

  // 🆕 champs techniques ajoutés dans la table equipments
  model?: string | null;
  cpu?: string | null;
  ram?: string | null; // 👈 colonne ram en base
  storage?: string | null;
  ip_address?: string | null;
};

type WorkstationWithScore = Workstation & { searchScore?: number };

// ================= COMPONENT =================

export default function Workstations() {
  const { toast } = useToast();

  const [isAddWorkstationOpen, setIsAddWorkstationOpen] = useState(false);
  const [isDepartmentSearchOpen, setIsDepartmentSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");

  const [workstations, setWorkstations] = useState<Workstation[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // ✅ Dialog détails
  const [selectedWorkstation, setSelectedWorkstation] =
    useState<Workstation | null>(null);

  // ---------- Récupération des postes de travail ----------

  useEffect(() => {
    const fetchWorkstations = async () => {
      try {
        setIsLoading(true);

        const response = await apiClient.get<ApiEquipment[]>("/v1/workstations");
        const data = response.data;

        const mapped: Workstation[] = data.map((e) => ({
          id: e.asset_id || `EQ-${e.id}`,
          name: e.name,
          user: "",
          department: e.location || e.department_name || "Non défini",
          model: e.model || e.serial_number || "N/A",
          processor: e.cpu || "N/A",
          memory: e.ram || "N/A",
          storage: e.storage || "N/A",
          status: e.status === "Assigné" ? "Actif" : e.status,
          lastUpdate: e.warranty_end || new Date().toISOString(),
          ipAddress: e.ip_address || "N/A",
        }));

        setWorkstations(mapped);
      } catch (error: any) {
        console.error("Erreur chargement workstations", error);
        toast({
          title: "Erreur",
          description: "Impossible de charger les postes de travail.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkstations();
  }, [toast]);

  // ---------- Handlers UI ----------

  const handleAddWorkstation = () => setIsAddWorkstationOpen(true);
  const handleDepartmentSearch = () => setIsDepartmentSearchOpen(true);

  const handleSelectDepartment = (department: string) => {
    setSelectedDepartment(department);
    setSearchQuery(department);
  };

  const handleFilter = () => setIsDepartmentSearchOpen(true);

  const handleViewDetails = (workstation: Workstation) => {
    setSelectedWorkstation(workstation);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Actif":
        return "bg-green-100 text-green-800";
      case "Maintenance":
        return "bg-yellow-100 text-yellow-800";
      case "Hors ligne":
        return "bg-red-100 text-red-800";
      case "Disponible":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Actif":
        return <CheckCircle className="h-3 w-3" />;
      case "Maintenance":
        return <AlertTriangle className="h-3 w-3" />;
      case "Hors ligne":
        return <Power className="h-3 w-3" />;
      default:
        return <Activity className="h-3 w-3" />;
    }
  };

  // ---------- Recherche avancée ----------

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

  const searchWorkstations = (
    workstationList: Workstation[],
    query: string
  ): WorkstationWithScore[] => {
    if (!query.trim()) return workstationList;

    const resultsWithScore: WorkstationWithScore[] = workstationList.map(
      (workstation) => {
        const fields = [
          workstation.name,
          workstation.user,
          workstation.department,
          workstation.model,
          workstation.processor,
          workstation.ipAddress,
          workstation.id,
          workstation.status,
          workstation.memory,
          workstation.storage,
        ];

        let maxScore = 0;
        fields.forEach((field) => {
          const score = calculateSimilarity(field, query);
          maxScore = Math.max(maxScore, score);
        });

        return { ...workstation, searchScore: maxScore };
      }
    );

    return resultsWithScore
      .filter((item) => (item.searchScore ?? 0) >= 15)
      .sort((a, b) => (b.searchScore ?? 0) - (a.searchScore ?? 0));
  };

  const filteredWorkstations = searchWorkstations(workstations, searchQuery);

  // ---------- Metrics ----------

  const totalPostes = workstations.length;
  const postesActifs = workstations.filter((w) => w.status === "Actif").length;
  const postesMaintenance = workstations.filter(
    (w) => w.status === "Maintenance"
  ).length;
  const postesOffline = workstations.filter(
    (w) => w.status === "Hors ligne"
  ).length;

  // ================= RENDER =================

  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="p-6 space-y-6 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Postes de Travail
              </h1>
              <p className="text-muted-foreground mt-1">
                Gestion et monitoring des stations de travail du MTEFPLS
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="gap-2 border-primary/20"
                onClick={handleFilter}
              >
                <Filter className="h-4 w-4" />
                Filtrer
              </Button>
              <Button
                className="gap-2 bg-gradient-to-r from-primary to.secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg"
                onClick={handleAddWorkstation}
              >
                <Plus className="h-4 w-4" />
                Ajouter Poste
              </Button>
            </div>
          </div>
        </div>

        {/* Search */}
        <Card className="dashboard-card">
          <CardContent className="p-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par bureau, modèle, IP..."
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
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedDepartment("");
                      }}
                    >
                      ×
                    </Button>
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                className="gap-2 border-primary/20 hover:bg-primary/10"
                onClick={handleDepartmentSearch}
              >
                <Search className="h-4 w-4" />
                Départements
              </Button>
            </div>
            {searchQuery && (
              <div className="mt-2 text-sm text-muted-foreground">
                {filteredWorkstations.length} résultat(s) trouvé(s) pour "
                {searchQuery}"
                {filteredWorkstations.length > 0 && (
                  <span className="ml-2 text-xs">(triés par pertinence)</span>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Total postes"
            value={isLoading ? "…" : totalPostes.toString()}
            change=""
            changeType="neutral"
            icon={Computer}
            className="dashboard-card"
          />
          <MetricCard
            title="Postes actifs"
            value={isLoading ? "…" : postesActifs.toString()}
            change=""
            changeType="positive"
            icon={CheckCircle}
            className="dashboard-card"
          />
          <MetricCard
            title="En maintenance"
            value={isLoading ? "…" : postesMaintenance.toString()}
            change=""
            changeType="neutral"
            icon={AlertTriangle}
            className="dashboard-card"
          />
          <MetricCard
            title="Hors ligne"
            value={isLoading ? "…" : postesOffline.toString()}
            change=""
            changeType="neutral"
            icon={Power}
          />
        </div>

        {/* Workstations List */}
        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Liste des Postes de Travail
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                Chargement des postes de travail...
              </div>
            ) : filteredWorkstations.length === 0 ? (
              <div className="text-center py-12">
                <Search className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-medium mb-2">
                  Aucun poste de travail trouvé
                </h3>
                <p className="text-muted-foreground">
                  {searchQuery
                    ? `Aucun résultat similaire pour "${searchQuery}". Essayez des termes plus généraux ou vérifiez l'orthographe.`
                    : "Aucun poste de travail disponible."}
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
                {filteredWorkstations.map((workstation) => (
                  <div
                    key={workstation.id}
                    className="p-4 border border-border/50 rounded-lg hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="font-mono">
                            {workstation.id}
                          </Badge>
                          <Badge className={getStatusColor(workstation.status)}>
                            {getStatusIcon(workstation.status)}
                            <span className="ml-1">{workstation.status}</span>
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium text-foreground">
                              Nom:
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {workstation.name}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-foreground">
                              Bureau:
                            </span>
                            <span className="ml-2 text-muted-foreground">
                              {workstation.department}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Computer className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {workstation.model}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Cpu className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {workstation.processor}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MemoryStick className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {workstation.memory}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <HardDrive className="h-3 w-3 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              {workstation.storage}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div>
                            <span className="font-medium">IP:</span>{" "}
                            {workstation.ipAddress}
                          </div>
                          <div>
                            <span className="font-medium">Dernière MàJ:</span>{" "}
                            {new Date(workstation.lastUpdate).toLocaleDateString(
                              "fr-FR"
                            )}
                          </div>
                        </div>
                      </div>

                      {/* ✅ Un seul bouton Détails */}
                      <div className="flex items-center gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1"
                          onClick={() => handleViewDetails(workstation)}
                        >
                          <Eye className="h-3 w-3" />
                          Détails
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <AddWorkstationForm
        open={isAddWorkstationOpen}
        onOpenChange={setIsAddWorkstationOpen}
      />

      <DepartmentSearch
        isOpen={isDepartmentSearchOpen}
        onClose={() => setIsDepartmentSearchOpen(false)}
        onSelectDepartment={handleSelectDepartment}
      />

      {/* ✅ Dialog Détails */}
      <Dialog
        open={!!selectedWorkstation}
        onOpenChange={(open) => !open && setSelectedWorkstation(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Détails du poste</DialogTitle>
          </DialogHeader>

          {selectedWorkstation && (
            <div className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono">
                  {selectedWorkstation.id}
                </Badge>
                <Badge className={getStatusColor(selectedWorkstation.status)}>
                  {getStatusIcon(selectedWorkstation.status)}
                  <span className="ml-1">{selectedWorkstation.status}</span>
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground">Nom</div>
                  <div className="font-medium">{selectedWorkstation.name}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Bureau</div>
                  <div className="font-medium">
                    {selectedWorkstation.department}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Adresse IP</div>
                  <div className="font-medium">{selectedWorkstation.ipAddress}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Dernière mise à jour</div>
                  <div className="font-medium">
                    {new Date(selectedWorkstation.lastUpdate).toLocaleDateString(
                      "fr-FR"
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-xs text-muted-foreground">Modèle</div>
                  <div className="font-medium">{selectedWorkstation.model}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">CPU</div>
                  <div className="font-medium">{selectedWorkstation.processor}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">RAM</div>
                  <div className="font-medium">{selectedWorkstation.memory}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Stockage</div>
                  <div className="font-medium">{selectedWorkstation.storage}</div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
