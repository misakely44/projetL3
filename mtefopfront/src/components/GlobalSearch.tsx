import { useState, useEffect } from 'react'
import { Search, X, Monitor, Settings, FileText, Users, Wrench } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useNavigate } from 'react-router-dom'

// Données de recherche simulées - à remplacer par de vraies données depuis la base
const searchData = [
  // Équipements
  { id: 1, title: "Ordinateur Dell OptiPlex 7090", type: "equipment", category: "Équipement", url: "/equipment", icon: Monitor },
  { id: 2, title: "Imprimante HP LaserJet Pro", type: "equipment", category: "Équipement", url: "/equipment", icon: Monitor },
  { id: 3, title: "Switch Cisco Catalyst 2960", type: "equipment", category: "Équipement", url: "/equipment", icon: Monitor },
  
  // Postes de travail
  { id: 4, title: "Poste Direction RH", type: "workstation", category: "Poste de travail", url: "/equipment/workstations", icon: Monitor },
  { id: 5, title: "Poste Comptabilité", type: "workstation", category: "Poste de travail", url: "/equipment/workstations", icon: Monitor },
  
  // Tickets
  { id: 6, title: "Problème connexion internet", type: "ticket", category: "Ticket", url: "/tickets", icon: FileText },
  { id: 7, title: "Écran ne s'allume plus", type: "ticket", category: "Ticket", url: "/tickets", icon: FileText },
  { id: 8, title: "Logiciel qui plante", type: "ticket", category: "Ticket", url: "/tickets", icon: FileText },
  
  // Utilisateurs
  { id: 9, title: "Ahmed Ben Ali - Direction", type: "user", category: "Utilisateur", url: "/users", icon: Users },
  { id: 10, title: "Fatima El Khadir - RH", type: "user", category: "Utilisateur", url: "/users", icon: Users },
  
  // Maintenance
  { id: 11, title: "Maintenance serveur principal", type: "maintenance", category: "Maintenance", url: "/maintenance", icon: Wrench },
  { id: 12, title: "Nettoyage postes direction", type: "maintenance", category: "Maintenance", url: "/maintenance", icon: Wrench },
  
  // Paramètres
  { id: 13, title: "Configuration réseau", type: "settings", category: "Paramètres", url: "/settings", icon: Settings },
  { id: 14, title: "Gestion des utilisateurs", type: "settings", category: "Paramètres", url: "/settings", icon: Settings },
]

interface GlobalSearchProps {
  isOpen: boolean
  onClose: () => void
}

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(searchData)
  const navigate = useNavigate()

  useEffect(() => {
    if (query.length === 0) {
      setResults(searchData)
    } else {
      const filtered = searchData.filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      )
      setResults(filtered)
    }
  }, [query])

  const handleSelect = (item: typeof searchData[0]) => {
    navigate(item.url)
    onClose()
    setQuery('')
  }

  const handleClose = () => {
    onClose()
    setQuery('')
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Recherche globale
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher dans tout le système..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-10"
              autoFocus
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => setQuery('')}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto px-6 pb-6">
          {results.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun résultat trouvé</p>
              <p className="text-sm">Essayez d'autres termes de recherche</p>
            </div>
          ) : (
            <div className="space-y-2 mt-4">
              {results.map((item) => {
                const IconComponent = item.icon
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    className="w-full justify-start h-auto p-3 hover:bg-muted"
                    onClick={() => handleSelect(item)}
                  >
                    <div className="flex items-center gap-3 w-full">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <IconComponent className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-medium">{item.title}</div>
                        <div className="text-sm text-muted-foreground">{item.category}</div>
                      </div>
                    </div>
                  </Button>
                )
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}