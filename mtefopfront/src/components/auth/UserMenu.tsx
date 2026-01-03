// src/components/UserMenu.tsx
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { LogOut, User } from "lucide-react";
import { apiClient } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

export function UserMenu() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { user } = useAuth() as any;

  // ✅ Valeurs par défaut si user est vide
  const displayName = user?.email || "Utilisateur";
  const initial = (user?.email?.charAt(0) || "U").toUpperCase();

  const handleSignOut = async () => {
    if (loading) return;
    setLoading(true);

    try {
      // ✅ Ton apiClient a déjà baseURL = http://.../api donc juste /v1/logout
      await apiClient.post("/v1/logout");
    } catch (error) {
      console.warn("Erreur logout API :", error);
    } finally {
      // ✅ Token du système Laravel
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");

      // ✅ Redirection vers ton NOUVEAU login Laravel
      navigate("/admin/login", { replace: true });

      setLoading(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarFallback className="bg-primary text-primary-foreground">
              {initial}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user?.email || "Non connecté"}
            </p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem>
          <User className="mr-2 h-4 w-4" />
          <span>Profil</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleSignOut} disabled={loading}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>{loading ? "Déconnexion..." : "Se déconnecter"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
