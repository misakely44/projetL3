import { useState } from 'react'
import { Bell, Check, Clock, AlertTriangle, Info, X } from 'lucide-react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

// Données de notifications simulées
const notifications = [
  {
    id: 1,
    title: "Intervention terminée",
    message: "Ahmed Ben Ali a résolu le problème de connexion internet au poste RH",
    type: "success",
    time: "Il y a 5 minutes",
    read: false,
    icon: Check
  },
  {
    id: 2,
    title: "Nouvelle intervention",
    message: "Fatima El Khadir a commencé la réparation de l'imprimante comptabilité",
    type: "info",
    time: "Il y a 15 minutes",
    read: false,
    icon: Info
  },
  {
    id: 3,
    title: "Maintenance programmée",
    message: "Maintenance serveur principal prévue demain à 14h00",
    type: "warning",
    time: "Il y a 1 heure",
    read: false,
    icon: Clock
  },
  {
    id: 4,
    title: "Problème critique",
    message: "Panne réseau détectée dans le département comptabilité",
    type: "error",
    time: "Il y a 2 heures",
    read: true,
    icon: AlertTriangle
  },
  {
    id: 5,
    title: "Intervention en cours",
    message: "Youssef Amrani répare l'écran du poste direction",
    type: "info",
    time: "Il y a 3 heures",
    read: true,
    icon: Clock
  }
]

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'success': return 'text-green-600 bg-green-100'
    case 'warning': return 'text-yellow-600 bg-yellow-100'
    case 'error': return 'text-red-600 bg-red-100'
    default: return 'text-blue-600 bg-blue-100'
  }
}

export function NotificationPanel() {
  const [notificationList, setNotificationList] = useState(notifications)
  
  const unreadCount = notificationList.filter(n => !n.read).length

  const markAsRead = (id: number) => {
    setNotificationList(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    )
  }

  const markAllAsRead = () => {
    setNotificationList(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    )
  }

  const removeNotification = (id: number) => {
    setNotificationList(prev => prev.filter(notif => notif.id !== id))
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="font-semibold">Notifications</h3>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={markAllAsRead}
              className="text-xs"
            >
              Tout marquer comme lu
            </Button>
          )}
        </div>
        
        <ScrollArea className="max-h-96">
          {notificationList.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune notification</p>
            </div>
          ) : (
            <div className="space-y-1">
              {notificationList.map((notification, index) => {
                const IconComponent = notification.icon
                return (
                  <div key={notification.id}>
                    <div 
                      className={`p-4 hover:bg-muted cursor-pointer transition-colors ${
                        !notification.read ? 'bg-blue-50/50' : ''
                      }`}
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${getNotificationColor(notification.type)}`}>
                          <IconComponent className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <h4 className={`font-medium text-sm ${
                              !notification.read ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {notification.title}
                            </h4>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => {
                                e.stopPropagation()
                                removeNotification(notification.id)
                              }}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {notification.time}
                          </p>
                        </div>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        )}
                      </div>
                    </div>
                    {index < notificationList.length - 1 && <Separator />}
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
        
        {notificationList.length > 0 && (
          <div className="p-3 border-t">
            <Button variant="ghost" className="w-full text-sm" size="sm">
              Voir toutes les notifications
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}