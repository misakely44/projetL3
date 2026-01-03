import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Download, Mail, FileSpreadsheet, FileText, Send } from "lucide-react";

interface ExportRequestsFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requests: any[];
}

export function ExportRequestsForm({ open, onOpenChange, requests }: ExportRequestsFormProps) {
  const [exportData, setExportData] = useState({
    format: "excel",
    adminEmail: "",
    subject: "",
    message: "",
    includeAttachments: false,
    filterStatus: "all",
    filterPriority: "all",
    zapierWebhook: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleExport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Filtrer les demandes selon les critères
      let filteredRequests = requests;
      
      if (exportData.filterStatus !== "all") {
        filteredRequests = filteredRequests.filter(req => req.status === exportData.filterStatus);
      }
      
      if (exportData.filterPriority !== "all") {
        filteredRequests = filteredRequests.filter(req => req.priority === exportData.filterPriority);
      }

      // Préparer les données pour l'export
      const exportContent = {
        timestamp: new Date().toISOString(),
        totalRequests: filteredRequests.length,
        exportFormat: exportData.format,
        adminContact: exportData.adminEmail,
        requests: filteredRequests.map(req => ({
          id: req.id,
          type: req.type,
          employee: req.employee,
          department: req.department,
          equipment: req.equipment,
          status: req.status,
          priority: req.priority,
          description: req.description,
          submittedDate: req.submittedDate,
          exportedAt: new Date().toLocaleString('fr-FR')
        }))
      };

      // Si Zapier webhook est fourni, l'utiliser
      if (exportData.zapierWebhook) {
        try {
          await fetch(exportData.zapierWebhook, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            mode: "no-cors",
            body: JSON.stringify({
              ...exportContent,
              subject: exportData.subject || `Export demandes IT - ${new Date().toLocaleDateString('fr-FR')}`,
              message: exportData.message,
              destinationEmail: exportData.adminEmail
            }),
          });

          toast({
            title: "Export envoyé via Zapier",
            description: `Les ${filteredRequests.length} demandes ont été envoyées à l'admin via Zapier`,
          });
        } catch (error) {
          console.error("Erreur Zapier:", error);
          toast({
            title: "Erreur Zapier",
            description: "Erreur lors de l'envoi via Zapier. Vérifiez l'URL du webhook.",
            variant: "destructive"
          });
        }
      } else {
        // Export local selon le format choisi
        await handleLocalExport(exportContent, filteredRequests);
      }

    } catch (error) {
      console.error("Erreur lors de l'export:", error);
      toast({
        title: "Erreur d'export",
        description: "Une erreur s'est produite lors de l'export",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      onOpenChange(false);
    }
  };

  const handleLocalExport = async (exportContent: any, filteredRequests: any[]) => {
    const timestamp = new Date().toISOString().slice(0, 10);
    
    if (exportData.format === "excel" || exportData.format === "csv") {
      // Créer un CSV
      const headers = ["ID", "Type", "Agent", "Département", "Équipement", "Statut", "Priorité", "Description", "Date soumission"];
      const csvContent = [
        headers.join(","),
        ...filteredRequests.map(req => [
          req.id,
          `"${req.type}"`,
          `"${req.employee}"`,
          `"${req.department}"`,
          `"${req.equipment}"`,
          `"${req.status}"`,
          `"${req.priority}"`,
          `"${req.description.replace(/"/g, '""')}"`,
          req.submittedDate
        ].join(","))
      ].join("\n");

      downloadFile(csvContent, `demandes-it-mtefpls-${timestamp}.csv`, "text/csv");
      
    } else if (exportData.format === "json") {
      const jsonContent = JSON.stringify(exportContent, null, 2);
      downloadFile(jsonContent, `demandes-it-mtefpls-${timestamp}.json`, "application/json");
      
    } else if (exportData.format === "pdf") {
      // Créer un rapport PDF simple en HTML
      const htmlContent = generatePDFContent(filteredRequests);
      downloadFile(htmlContent, `rapport-demandes-it-${timestamp}.html`, "text/html");
    }

    toast({
      title: "Export téléchargé",
      description: `Fichier ${exportData.format.toUpperCase()} téléchargé avec ${filteredRequests.length} demandes`,
    });
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const generatePDFContent = (requests: any[]) => {
    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Rapport Demandes IT - MTEFPLS</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { color: #1e40af; font-size: 24px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .priority-urgent { color: #dc2626; font-weight: bold; }
        .priority-normal { color: #059669; }
        .priority-faible { color: #6b7280; }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">MTEFPLS - Ministère du Travail</div>
        <h2>Rapport des Demandes de Support IT</h2>
        <p>Généré le ${new Date().toLocaleString('fr-FR')}</p>
        <p>Total: ${requests.length} demandes</p>
    </div>
    
    <table>
        <thead>
            <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Agent</th>
                <th>Département</th>
                <th>Priorité</th>
                <th>Statut</th>
                <th>Date</th>
            </tr>
        </thead>
        <tbody>
            ${requests.map(req => `
                <tr>
                    <td>${req.id}</td>
                    <td>${req.type}</td>
                    <td>${req.employee}</td>
                    <td>${req.department}</td>
                    <td class="priority-${req.priority.toLowerCase()}">${req.priority}</td>
                    <td>${req.status}</td>
                    <td>${new Date(req.submittedDate).toLocaleDateString('fr-FR')}</td>
                </tr>
            `).join('')}
        </tbody>
    </table>
    
    <div style="margin-top: 30px;">
        <h3>Résumé par Statut</h3>
        <ul>
            <li>En attente: ${requests.filter(r => r.status === 'En attente').length}</li>
            <li>En cours: ${requests.filter(r => r.status === 'En cours').length}</li>
            <li>Résolues: ${requests.filter(r => r.status === 'Résolu').length}</li>
        </ul>
    </div>
</body>
</html>`;
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setExportData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Exporter les demandes vers l'admin
          </DialogTitle>
          <DialogDescription>
            Exportez et envoyez les demandes de support à l'administrateur IT
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleExport} className="space-y-4">
          {/* Options d'export */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Format d'export</h4>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="format">Format de fichier</Label>
                <Select value={exportData.format} onValueChange={(value) => handleInputChange("format", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir le format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excel">📊 Excel/CSV</SelectItem>
                    <SelectItem value="json">📄 JSON</SelectItem>
                    <SelectItem value="pdf">📋 Rapport PDF</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="filterStatus">Filtrer par statut</Label>
                <Select value={exportData.filterStatus} onValueChange={(value) => handleInputChange("filterStatus", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Tous les statuts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">🔄 Tous les statuts</SelectItem>
                    <SelectItem value="En attente">⏳ En attente</SelectItem>
                    <SelectItem value="En cours">🔧 En cours</SelectItem>
                    <SelectItem value="Résolu">✅ Résolues</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="filterPriority">Filtrer par priorité</Label>
              <Select value={exportData.filterPriority} onValueChange={(value) => handleInputChange("filterPriority", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les priorités" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">🎯 Toutes les priorités</SelectItem>
                  <SelectItem value="Urgent">🔴 Urgent</SelectItem>
                  <SelectItem value="Normal">🟡 Normal</SelectItem>
                  <SelectItem value="Faible">🟢 Faible</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Contact administrateur */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Contact administrateur</h4>
            
            <div className="space-y-2">
              <Label htmlFor="adminEmail">Email de l'administrateur</Label>
              <Input
                id="adminEmail"
                type="email"
                value={exportData.adminEmail}
                onChange={(e) => handleInputChange("adminEmail", e.target.value)}
                placeholder="admin.it@mtefpls.gov.mg"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Objet du message</Label>
              <Input
                id="subject"
                value={exportData.subject}
                onChange={(e) => handleInputChange("subject", e.target.value)}
                placeholder="Export demandes IT - MTEFPLS"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message d'accompagnement</Label>
              <Textarea
                id="message"
                value={exportData.message}
                onChange={(e) => handleInputChange("message", e.target.value)}
                placeholder="Bonjour, veuillez trouver ci-joint l'export des demandes de support IT en cours..."
                rows={3}
              />
            </div>
          </div>

          {/* Intégration Zapier */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Envoi automatique (optionnel)</h4>
            
            <div className="space-y-2">
              <Label htmlFor="zapierWebhook">URL Webhook Zapier</Label>
              <Input
                id="zapierWebhook"
                value={exportData.zapierWebhook}
                onChange={(e) => handleInputChange("zapierWebhook", e.target.value)}
                placeholder="https://hooks.zapier.com/hooks/catch/..."
              />
              <p className="text-xs text-muted-foreground">
                🔗 Connectez un Zap pour envoyer automatiquement l'export par email
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox 
                id="includeAttachments" 
                checked={exportData.includeAttachments}
                onCheckedChange={(checked) => handleInputChange("includeAttachments", checked)}
              />
              <Label htmlFor="includeAttachments" className="text-sm">
                Inclure les pièces jointes (si disponibles)
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={isLoading} className="bg-gradient-to-r from-secondary to-accent">
              {isLoading ? "Export en cours..." : (
                <>
                  {exportData.zapierWebhook ? <Send className="h-4 w-4 mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                  {exportData.zapierWebhook ? "Envoyer à l'admin" : "Exporter"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}