import { useState } from 'react'
import { Search, Users, MapPin, Monitor, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'

// Données des départements et personnels
const departmentData = [
  {
    name: "Direction Générale",
    code: "DG",
    personnel: [
      { name: "Andry Rasoamanana", poste: "Directeur Général", workstation: "WS-DG-001", status: "Actif" },
      { name: "Miora Rakotondrazaka", poste: "Secrétaire de Direction", workstation: "WS-DG-002", status: "Actif" },
      { name: "Paul Ratsimba", poste: "Conseiller Technique", workstation: "WS-DG-003", status: "Maintenance" }
    ]
  },
  {
    name: "Ressources Humaines",
    code: "RH",
    personnel: [
      { name: "Hery Rakoto", poste: "Chef de Service RH", workstation: "WS-RH-008", status: "Maintenance" },
      { name: "Naina Andriamalala", poste: "Gestionnaire RH", workstation: "WS-RH-009", status: "Actif" },
      { name: "Ravo Randriamampionona", poste: "Assistant RH", workstation: "WS-RH-010", status: "Actif" },
      { name: "Soa Raharison", poste: "Spécialiste Formation", workstation: "WS-RH-011", status: "Hors ligne" }
    ]
  },
  {
    name: "Comptabilité",
    code: "COMPTA",
    personnel: [
      { name: "Nirina Andrianina", poste: "Chef Comptable", workstation: "WS-COMPTA-005", status: "Actif" },
      { name: "Lala Rakotoson", poste: "Comptable Senior", workstation: "WS-COMPTA-006", status: "Actif" },
      { name: "Diary Razafy", poste: "Assistant Comptable", workstation: "WS-COMPTA-007", status: "Actif" }
    ]
  },
  {
    name: "Communication",
    code: "COM",
    personnel: [
      { name: "Fara Razafy", poste: "Responsable Communication", workstation: "WS-COM-012", status: "Hors ligne" },
      { name: "Kanto Rasoloson", poste: "Chargé de Communication", workstation: "WS-COM-013", status: "Actif" },
      { name: "Tsiry Andriamihaja", poste: "Webmaster", workstation: "WS-COM-014", status: "Actif" }
    ]
  },
  {
    name: "Affaires Juridiques",
    code: "JUR",
    personnel: [
      { name: "Tovo Randriamahefa", poste: "Conseiller Juridique", workstation: "WS-JUR-003", status: "Actif" },
      { name: "Hanta Rasoanirina", poste: "Assistant Juridique", workstation: "WS-JUR-004", status: "Actif" }
    ]
  },
  {
    name: "Informatique",
    code: "IT",
    personnel: [
      { name: "Rindra Rakotovao", poste: "Responsable IT", workstation: "WS-IT-001", status: "Actif" },
      { name: "Tahina Ramarosoa", poste: "Technicien Réseau", workstation: "WS-IT-002", status: "Actif" },
      { name: "Lova Andrianaina", poste: "Support Technique", workstation: "WS-IT-003", status: "Maintenance" }
    ]
  },
  {
    name: "Finances",
    code: "FIN",
    personnel: [
      { name: "Voahangy Razafindrabe", poste: "Directeur Financier", workstation: "WS-FIN-001", status: "Actif" },
      { name: "Haja Rakotonindrina", poste: "Contrôleur de Gestion", workstation: "WS-FIN-002", status: "Actif" },
      { name: "Mirana Rajaonarison", poste: "Analyste Financier", workstation: "WS-FIN-003", status: "Actif" }
    ]
  }
]

const getStatusColor = (status: string) => {
  switch (status) {
    case "Actif": return "bg-green-100 text-green-800";
    case "Maintenance": return "bg-yellow-100 text-yellow-800";
    case "Hors ligne": return "bg-red-100 text-red-800";
    default: return "bg-gray-100 text-gray-800";
  }
}

interface DepartmentSearchProps {
  isOpen: boolean
  onClose: () => void
  onSelectDepartment?: (department: string) => void
}

export function DepartmentSearch({ isOpen, onClose, onSelectDepartment }: DepartmentSearchProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredDepartments = departmentData.filter(dept => {
    const query = searchQuery.toLowerCase()
    return (
      dept.name.toLowerCase().includes(query) ||
      dept.code.toLowerCase().includes(query) ||
      dept.personnel.some(person => 
        person.name.toLowerCase().includes(query) ||
        person.poste.toLowerCase().includes(query)
      )
    )
  })

  const handleClose = () => {
    onClose()
    setSearchQuery('')
  }

  const selectDepartment = (deptName: string) => {
    if (onSelectDepartment) {
      onSelectDepartment(deptName)
    }
    handleClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] p-0">
        <DialogHeader className="p-6 pb-2 border-b">
          <DialogTitle className="flex items-center gap-2 text-xl">
            <MapPin className="h-6 w-6" />
            Départements du MTEFPLS
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-6 py-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher un département ou un personnel..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10"
              autoFocus
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                onClick={() => setSearchQuery('')}
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
          
          {searchQuery && (
            <div className="mt-2 text-sm text-muted-foreground">
              {filteredDepartments.length} département(s) trouvé(s)
            </div>
          )}
        </div>

        <ScrollArea className="max-h-[60vh] px-6 pb-6">
          {filteredDepartments.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <h3 className="text-lg font-medium mb-2">Aucun département trouvé</h3>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? `Aucun résultat pour "${searchQuery}"`
                  : "Aucun département disponible"
                }
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {filteredDepartments.map((department) => (
                <Card key={department.code} className="overflow-hidden hover:shadow-md transition-shadow">
                  <CardHeader 
                    className="bg-gradient-to-r from-primary/10 to-secondary/10 cursor-pointer hover:from-primary/20 hover:to-secondary/20 transition-colors"
                    onClick={() => selectDepartment(department.name)}
                  >
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/20">
                          <MapPin className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold">{department.name}</h3>
                          <p className="text-sm text-muted-foreground font-normal">
                            Code: {department.code} • {department.personnel.length} personnel(s)
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {department.personnel.length} postes
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="p-0">
                    <div className="grid gap-2 p-4">
                      {department.personnel.map((person, index) => (
                        <div 
                          key={index}
                          className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-blue-100">
                              <Users className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="font-medium">{person.name}</h4>
                              <p className="text-sm text-muted-foreground">{person.poste}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Monitor className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground font-mono">
                                {person.workstation}
                              </span>
                            </div>
                            <Badge className={getStatusColor(person.status)}>
                              {person.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
        
        <div className="px-6 pb-6 border-t pt-4">
          <div className="flex justify-between items-center text-sm text-muted-foreground">
            <span>
              Total: {departmentData.reduce((acc, dept) => acc + dept.personnel.length, 0)} personnels 
              dans {departmentData.length} départements
            </span>
            <Button variant="outline" onClick={handleClose}>
              Fermer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}