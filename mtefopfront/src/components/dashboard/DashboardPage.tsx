import { useEffect, useState } from "react"
import { ticketService } from "@/services/ticketService"
import { agentService, Agent } from "@/services/api"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { AlertCircle, Clock, CheckCircle, FilePlus, Users } from "lucide-react"

interface DashboardStats {
  total: number
  open: number
  in_progress: number
  closed: number
  resolved_today: number
  new_today: number
}

export function SupportDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    open: 0,
    in_progress: 0,
    closed: 0,
    resolved_today: 0,
    new_today: 0,
  })

  const [agents, setAgents] = useState<Agent[]>([])
  const [loadingAgents, setLoadingAgents] = useState(false)

  /** 🔁 Charge les statistiques depuis le backend Laravel */
  const fetchStats = async () => {
    try {
      const statsData = await ticketService.getTicketsStats()
      setStats(statsData)
      console.log("📊 Statistiques chargées:", statsData);
    } catch (error) {
      console.error("Erreur lors du chargement des statistiques:", error)
    }
  }

  /** 👥 Charge l'équipe support (agents validés) */
  const fetchAgents = async () => {
    try {
      setLoadingAgents(true)
      const list = await agentService.getAll()
      setAgents(list)
    } catch (error) {
      console.error("Erreur lors du chargement de l'équipe support:", error)
    } finally {
      setLoadingAgents(false)
    }
  }

  useEffect(() => {
    fetchStats()
    fetchAgents()
  }, [])

  return (
    <div className="space-y-4">
      {/* ✅ Statistiques globales */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Tickets ouverts */}
        <Card className="shadow-sm border border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4 text-red-500" />
              Tickets ouverts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.open}</p>
          </CardContent>
        </Card>

        {/* Tickets en cours */}
        <Card className="shadow-sm border border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4 text-yellow-500" />
              En cours
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.in_progress}</p>
          </CardContent>
        </Card>

        {/* Résolus aujourd’hui */}
        <Card className="shadow-sm border border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Résolus aujourd’hui
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.resolved_today}</p>
          </CardContent>
        </Card>

        {/* Nouveaux tickets du jour */}
        <Card className="shadow-sm border border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
              <FilePlus className="h-4 w-4 text-blue-500" />
              Nouveaux tickets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{stats.new_today}</p>
          </CardContent>
        </Card>
      </div>

      {/* 👥 Équipe Support */}
      <Card className="shadow-sm border border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4 text-primary" />
            Équipe Support
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingAgents ? (
            <p className="text-sm text-muted-foreground">Chargement de l'équipe...</p>
          ) : agents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun agent disponible.</p>
          ) : (
            <div className="space-y-3">
              {agents.map((ag) => (
                <div
                  key={ag.id}
                  className="flex items-center justify-between border border-border rounded-lg px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-semibold">{ag.name}</p>
                    {ag.email && (
                      <p className="text-xs text-muted-foreground">{ag.email}</p>
                    )}
                    {ag.speciality && (
                      <p className="text-xs text-primary mt-0.5">
                        Spécialité : {ag.speciality}
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-2 py-1 text-[11px] rounded-full ${
                      ag.status === "online"
                        ? "bg-green-100 text-green-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {ag.status ?? "offline"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card> 
    </div>
  )
}
