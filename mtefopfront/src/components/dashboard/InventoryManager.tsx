import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { AddEquipmentForm } from "@/components/forms/AddEquipmentForm";
import { TransferEquipmentForm } from "@/components/forms/TransferEquipmentForm";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Plus,
  ArrowRightLeft,
  Search,
  Laptop,
  Monitor,
  Printer,
  Smartphone,
  HardDrive
} from "lucide-react";

interface Equipment {
  id: string;
  name: string;
  type: "laptop" | "desktop" | "monitor" | "printer" | "smartphone" | "server";
  status: "available" | "assigned" | "maintenance" | "retired";
  location: string;
  assignedTo?: string;
  serialNumber: string;
  purchaseDate: string;
  warranty: string;
}

const mockEquipment: Equipment[] = [
  {
    id: "EQ001",
    name: "Dell Latitude 5520",
    type: "laptop",
    status: "assigned",
    location: "Bureau 101",
    assignedTo: "Jean Dupont",
    serialNumber: "DL5520-001",
    purchaseDate: "2023-01-15",
    warranty: "2026-01-15"
  },
  {
    id: "EQ002",
    name: "HP EliteDesk 800",
    type: "desktop",
    status: "available",
    location: "Stock IT",
    serialNumber: "HP800-002",
    purchaseDate: "2023-03-20",
    warranty: "2026-03-20"
  },
  {
    id: "EQ003",
    name: "Samsung 24' Monitor",
    type: "monitor",
    status: "assigned",
    location: "Bureau 205",
    assignedTo: "Marie Martin",
    serialNumber: "SM24-003",
    purchaseDate: "2023-02-10",
    warranty: "2026-02-10"
  },
  {
    id: "EQ004",
    name: "Canon MX925",
    type: "printer",
    status: "maintenance",
    location: "Atelier",
    serialNumber: "CN925-004",
    purchaseDate: "2022-11-05",
    warranty: "2025-11-05"
  },
  {
    id: "EQ005",
    name: "iPhone 14 Pro",
    type: "smartphone",
    status: "assigned",
    location: "Commercial",
    assignedTo: "Pierre Leblanc",
    serialNumber: "IP14P-005",
    purchaseDate: "2023-09-22",
    warranty: "2024-09-22"
  }
];

const getStatusColor = (status: Equipment["status"]) => {
  switch (status) {
    case "available":
      return "default";
    case "assigned":
      return "secondary";
    case "maintenance":
      return "destructive";
    case "retired":
      return "outline";
    default:
      return "secondary";
  }
};

const getTypeIcon = (type: Equipment["type"]) => {
  switch (type) {
    case "laptop":
      return Laptop;
    case "desktop":
      return Monitor;
    case "monitor":
      return Monitor;
    case "printer":
      return Printer;
    case "smartphone":
      return Smartphone;
    case "server":
      return HardDrive;
    default:
      return Monitor;
  }
};

export function InventoryManager() {
  const [equipment, setEquipment] = useState<Equipment[]>(mockEquipment);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);
  const { toast } = useToast();

  const filteredEquipment = equipment.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.assignedTo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddEquipment = () => {
    setIsAddDialogOpen(true);
  };

  const handleTransferEquipment = () => {
    setIsTransferDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Inventaire des Matériels MTEFPLS
            </h2>
            <p className="text-muted-foreground mt-1">
              Gestion centralisée du parc informatique du Ministère
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              className="gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg"
              onClick={handleAddEquipment}
            >
              <Plus className="h-4 w-4" />
              Ajouter Matériel
            </Button>
            <Button 
              variant="outline" 
              className="gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary/30"
              onClick={handleTransferEquipment}
            >
              <ArrowRightLeft className="h-4 w-4" />
              Transférer
            </Button>
          </div>
        </div>
      </div>

      <Card className="shadow-lg border-0 bg-gradient-to-br from-background to-muted/20">
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="flex items-center space-x-3 bg-muted/30 p-4 rounded-lg">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Search className="h-5 w-5 text-primary" />
              </div>
              <Input
                placeholder="Rechercher par nom, numéro de série ou utilisateur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border-0 bg-transparent placeholder:text-muted-foreground/70 focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="bg-gradient-to-r from-muted/50 to-transparent p-1 rounded-xl">
              <div className="bg-background rounded-lg overflow-hidden shadow-inner">
                <Table>
                <TableHeader>
                  <TableRow className="border-b border-muted/50 bg-muted/20">
                    <TableHead className="font-semibold text-foreground/80">Équipement</TableHead>
                    <TableHead className="font-semibold text-foreground/80">Type</TableHead>
                    <TableHead className="font-semibold text-foreground/80">Statut</TableHead>
                    <TableHead className="font-semibold text-foreground/80">Localisation</TableHead>
                    <TableHead className="font-semibold text-foreground/80">Utilisateur</TableHead>
                    <TableHead className="font-semibold text-foreground/80">N° Série</TableHead>
                    <TableHead className="font-semibold text-foreground/80">Garantie</TableHead>
                  </TableRow>
                </TableHeader>
              <TableBody>
                {filteredEquipment.map((item) => {
                  const TypeIcon = getTypeIcon(item.type);
                  return (
                    <TableRow key={item.id} className="border-b border-muted/30 hover:bg-muted/20 transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <TypeIcon className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <div className="font-semibold text-foreground">{item.name}</div>
                            <div className="text-sm text-muted-foreground">ID: {item.id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                          {item.type === "laptop" && "Portable"}
                          {item.type === "desktop" && "Bureau"}
                          {item.type === "monitor" && "Écran"}
                          {item.type === "printer" && "Imprimante"}
                          {item.type === "smartphone" && "Mobile"}
                          {item.type === "server" && "Serveur"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={getStatusColor(item.status)} 
                          className={`
                            ${item.status === "available" ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800" : ""}
                            ${item.status === "assigned" ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800" : ""}
                            ${item.status === "maintenance" ? "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800" : ""}
                            ${item.status === "retired" ? "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-400 dark:border-gray-800" : ""}
                          `}
                        >
                          {item.status === "available" && "✓ Disponible"}
                          {item.status === "assigned" && "👤 Assigné"}
                          {item.status === "maintenance" && "🔧 Maintenance"}
                          {item.status === "retired" && "📦 Retiré"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-primary/60 rounded-full"></div>
                          <span className="font-medium">{item.location}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.assignedTo ? (
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-primary/20 to-primary-glow/20 rounded-full flex items-center justify-center">
                              <span className="text-xs font-semibold text-primary">
                                {item.assignedTo.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <span className="font-medium">{item.assignedTo}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground italic">Non assigné</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <code className="bg-muted/50 px-2 py-1 rounded text-sm font-mono border">
                          {item.serialNumber}
                        </code>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="font-medium">
                            {new Date(item.warranty).toLocaleDateString('fr-FR')}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(item.warranty) > new Date() ? "Active" : "Expirée"}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                </TableBody>
              </Table>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <AddEquipmentForm 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen} 
      />
      <TransferEquipmentForm 
        open={isTransferDialogOpen} 
        onOpenChange={setIsTransferDialogOpen} 
      />
    </div>
  );
}