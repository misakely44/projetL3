import { Button } from "./ui/button";
import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function LogoutButton() {
  const { logout } = useAuth();

  return (
    <Button variant="destructive" className="gap-2" onClick={logout}>
      <LogOut className="h-4 w-4" />
      Déconnexion
    </Button>
  );
}
