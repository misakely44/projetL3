import {
  Computer,
  TicketIcon,
  Users,
  Settings,
  BarChart3,
  HelpCircle,
  Home,
  Monitor,
  Wrench,
  Box, // ⭐ icône pour "Stock informatique"
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  {
    title: "Tableau de bord",
    url: "/",
    icon: Home,
    group: "principal",
  },
  {
    title: "Support & Tickets",
    url: "/tickets",
    icon: TicketIcon,
    group: "helpdesk",
  },
  {
    title: "Parc informatique",
    url: "/equipment",
    icon: Computer,
    group: "parc",
  },
  {
    title: "Postes de travail",
    url: "/equipment/workstations",
    icon: Monitor,
    group: "parc",
  },
  // ⭐ STOCK INFORMATIQUE
  {
    title: "Stock informatique",
    url: "/equipment/stock",
    icon: Box,
    group: "parc",
  },
  {
    title: "Maintenance",
    url: "/maintenance",
    icon: Wrench,
    group: "parc",
  },

  // 🧩 ADMINISTRATION MTEFPLS
  // {
  //   title: "Rapports",
  //   url: "/reports",
  //   icon: BarChart3,
  //   group: "gestion",
  // },
  {
    title: "Utilisateurs",
    url: "/users",
    icon: Users,
    group: "gestion",
  },
{
  title: "Bureaux",
  url: "/offices",
  icon: Settings,
  group: "gestion",
},

];

const groups = {
  principal: "Vue d'ensemble",
  helpdesk: "Support IT",
  parc: "Parc informatique",
  gestion: "Administration MTEFPLS",
};

export function DashboardSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(path);
  };

  const getNavCls = ({ isActive }: { isActive: boolean }) =>
    `transition-colors duration-200 ${
      isActive
        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
    }`;

  const groupedItems = Object.entries(groups).map(([groupKey, groupLabel]) => ({
    key: groupKey,
    label: groupLabel,
    items: menuItems.filter((item) => item.group === groupKey),
  }));

  return (
    <Sidebar className={collapsed ? "w-16" : "w-64"} collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white/95 backdrop-blur-sm border border-white/20 p-1.5 shadow-sm">
            <img
              src="/src/assets/mtefpls-logo.png"
              alt="Logo MTEFPLS"
              className="h-6 w-6 object-contain"
            />
          </div>
          {!collapsed && (
            <div>
              <h2 className="text-lg font-semibold text-sidebar-foreground">
                MTEFOP Digital
              </h2>
              <p className="text-sm text-sidebar-foreground/70">
                Gestion du Parc IT
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        {groupedItems.map(({ key, label, items }) =>
          items.length === 0 ? null : (
            <SidebarGroup key={key} className="mb-4">
              {!collapsed && (
                <SidebarGroupLabel className="text-sidebar-foreground/70 text-xs font-medium uppercase tracking-wider px-3 py-2">
                  {label}
                </SidebarGroupLabel>
              )}
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild className="w-full">
                        <NavLink
                          to={item.url}
                          end={item.url === "/"}
                          className={getNavCls}
                          title={collapsed ? item.title : undefined}
                        >
                          <item.icon className="h-4 w-4 flex-shrink-0" />
                          {!collapsed && (
                            <span className="truncate">{item.title}</span>
                          )}
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )
        )}
      </SidebarContent>
    </Sidebar>
  );
}
