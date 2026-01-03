import { useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { GlobalSearch } from "@/components/GlobalSearch";
import { NotificationPanel } from "@/components/NotificationPanel";
import { UserMenu } from "@/components/auth/UserMenu";

export function DashboardHeader() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const handleSearch = () => {
    setIsSearchOpen(true);
  };
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-6">
        <SidebarTrigger className="h-8 w-8" />
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center p-1">
              <img src="/src/assets/mtefpls-logo.png" alt="Logo MTEFPLS" className="w-full h-full object-contain opacity-90" />
            </div>
            <div>
              <h1 className="text-lg font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                MTEFOP - Parc Informatique
              </h1>
              <p className="text-xs text-muted-foreground">Ministère du Travail de L'emploi de la Fonction Publique</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1" />
        
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="relative" onClick={handleSearch}>
            <Search className="h-4 w-4" />
          </Button>
          
          <NotificationPanel />
          
          <UserMenu />
        </div>
      </div>
      
      <GlobalSearch 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />
    </header>
  );
}