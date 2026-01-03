import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { EquipmentChart } from "@/components/dashboard/EquipmentChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Calendar,
  FileText,
  PieChart,
  Activity,
  Target
} from "lucide-react";

export default function Reports() {
  return (
    <DashboardLayout>
      <DashboardHeader />
      <div className="p-6 space-y-6 animate-fade-in">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Rapports & Analyses MTEFPLS
              </h1>
              <p className="text-muted-foreground mt-1">
                Tableaux de bord et statistiques du parc informatique
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="gap-2 border-primary/20">
                <Calendar className="h-4 w-4" />
                Période
              </Button>
              <Button className="gap-2 bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 shadow-lg">
                <Download className="h-4 w-4" />
                Exporter
              </Button>
            </div>
          </div>
        </div>

        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Taux de disponibilité"
            value="99.2%"
            change="+0.3% ce mois"
            changeType="positive"
            icon={Target}
            className="dashboard-card"
          />
          <MetricCard
            title="Tickets résolus"
            value="89%"
            change="+5% vs mois dernier"
            changeType="positive"
            icon={TrendingUp}
            className="dashboard-card"
          />
          <MetricCard
            title="Temps moyen résolution"
            value="2.4h"
            change="-0.3h amélioration"
            changeType="positive"
            icon={Activity}
            className="dashboard-card"
          />
          <MetricCard
            title="Satisfaction utilisateurs"
            value="4.7/5"
            change="+0.2 ce mois"
            changeType="positive"
            icon={Target}
            className="dashboard-card"
          />
        </div>

        {/* Charts and Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <EquipmentChart />
          </div>
          
          <div className="lg:col-span-2">
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Évolution mensuelle des tickets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Graphique d'évolution des tickets</p>
                    <p className="text-sm">Données des 12 derniers mois</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Rapports disponibles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div>
                  <p className="font-medium">Rapport mensuel IT</p>
                  <p className="text-sm text-muted-foreground">Synthèse complète janvier 2024</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-green-100 text-green-700">Prêt</Badge>
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div>
                  <p className="font-medium">Analyse du parc</p>
                  <p className="text-sm text-muted-foreground">État des équipements Q4 2023</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-blue-100 text-blue-700">Archivé</Badge>
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                <div>
                  <p className="font-medium">Rapport sécurité</p>
                  <p className="text-sm text-muted-foreground">Audit sécurité décembre 2023</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-orange-100 text-orange-700">En cours</Badge>
                  <Button size="sm" variant="outline" disabled>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Métriques clés
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-primary">128</p>
                  <p className="text-sm text-muted-foreground">Équipements gérés</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-secondary">156</p>
                  <p className="text-sm text-muted-foreground">Utilisateurs actifs</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-success">92%</p>
                  <p className="text-sm text-muted-foreground">Tickets résolus</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-warning">24/7</p>
                  <p className="text-sm text-muted-foreground">Support disponible</p>
                </div>
              </div>
              
              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Utilisation CPU serveurs</span>
                  <span className="text-sm font-medium">68%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-primary h-2 rounded-full" style={{ width: "68%" }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Espace disque utilisé</span>
                  <span className="text-sm font-medium">82%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-warning h-2 rounded-full" style={{ width: "82%" }}></div>
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Bande passante réseau</span>
                  <span className="text-sm font-medium">45%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="bg-success h-2 rounded-full" style={{ width: "45%" }}></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}