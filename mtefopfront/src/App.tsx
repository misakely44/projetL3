import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/contexts/AuthContext";

// Pages Admin
import Index from "./pages/Index"; 
import Tickets from "./pages/Tickets";
import Equipment from "./pages/Equipment";
import Workstations from "./pages/Workstations";
import Maintenance from "./pages/Maintenance";
import Users from "./pages/Users";
import Reports from "./pages/Reports";

import SupportAgents from "./pages/SupportAgents";
import NotFound from "./pages/NotFound";
import { StockInformatiquePage } from "./pages/StockInformatiquePage"; 
import { Offices } from "./pages/Offices"; 


import { SupportApp } from "@/modules/support/SupportApp";
import UserPortal from "./pages/UserPortal";
import AgentInterventions from "./pages/agent/Interventions";


import AdminLogin from "./pages/Login";
import Logout from "./pages/Logout";

const queryClient = new QueryClient();

type AppRole = "ADMIN" | "SUPPORT" | "USER";

/**
 * On reçoit du backend : "admin", "support", "user"
 * (ou éventuellement des valeurs numériques si un jour tu les ajoutes)
 */
function getUserRole(rawRole: any): AppRole | null {
  if (!rawRole) return null;

  const role = String(rawRole).toLowerCase().trim();

  // 🔹 ADMIN
  if (role === "1" || role === "admin" || role.includes("admin")) {
    return "ADMIN";
  }

  // 🔹 SUPPORT (agents support)
  if (
    role === "2" ||
    role === "support" ||
    role.includes("support") ||
    role.includes("agent")
  ) {
    return "SUPPORT";
  }

  // 🔹 UTILISATEUR
  if (role === "3" || role === "user" || role.includes("user")) {
    return "USER";
  }

  return null;
}

/* -------------------------------------------------- */
/* 🧠 LIRE L’UTILISATEUR DEPUIS localStorage          */
/* -------------------------------------------------- */
function getUserFromStorage(): any | null {
  try {
    const raw = localStorage.getItem("auth_user");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** 🔐 ADMIN principal unique (email fixe) */
function isMainAdmin(user: any | null): boolean {
  if (!user) return false;
  const email = String(user.email || "").toLowerCase().trim();
  return email === "admin@mtefpls.gov"; // ⬅️ ton email admin
}

/* -------------------------------------------------- */
/* 🔐 ROUTE PROTECTION                                */
/* -------------------------------------------------- */
function RequireRole({
  roles,
  children,
}: {
  roles: AppRole[];
  children: React.ReactNode;
}) {
  const { user: contextUser } = useAuth();
  const user = contextUser ?? getUserFromStorage();

  if (!user) return <Navigate to="/login" replace />;

  const role = getUserRole((user as any).role);
  if (!role) return <Navigate to="/login" replace />;

  // 🛡 Cas particulier : rôle ADMIN mais mauvais email
  if (role === "ADMIN" && !isMainAdmin(user)) {
    // On NE le considère PAS comme admin autorisé
    // → on le redirige vers son espace support
    return <Navigate to="/support" replace />;
  }

  // utilisateur authentifié mais pas autorisé → on le renvoie vers son espace
  if (!roles.includes(role)) {
    if (role === "ADMIN") return <Navigate to="/tickets" replace />;
    if (role === "SUPPORT") return <Navigate to="/support" replace />;
    if (role === "USER") return <Navigate to="/user" replace />;
  }

  return <>{children}</>;
}

/* -------------------------------------------------- */
/* 🔁 AUTO-REDIRECT SELON LE RÔLE                     */
/* -------------------------------------------------- */
function RoleRedirect() {
  const { user: contextUser } = useAuth();
  const user = contextUser ?? getUserFromStorage();

  if (!user) return <Navigate to="/login" replace />;

  const role = getUserRole((user as any).role);
  if (!role) return <Navigate to="/login" replace />;

  // 🛡 Seul admin@mtefpls.gov peut aller sur l’espace admin
  if (role === "ADMIN") {
    if (isMainAdmin(user)) {
      // page d’accueil admin : dashboard
      return <Navigate to="/" replace />;
    } else {
      // "faux" admin → on le traite comme support
      return <Navigate to="/support" replace />;
    }
  }

  if (role === "SUPPORT") return <Navigate to="/support" replace />;
  if (role === "USER") return <Navigate to="/user" replace />;

  return <Navigate to="/login" replace />;
}

/* -------------------------------------------------- */
/* ⭐ APP PRINCIPAL                                    */
/* -------------------------------------------------- */
const App = () => (
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />

          <Routes>
            {/* Redirection auto selon le rôle à la racine */}
            <Route path="/home" element={<RoleRedirect />} />

            {/* Auth */}
            <Route path="/login" element={<AdminLogin />} />

            {/* ---------------------- */}
            {/* 🌐 ESPACE ADMIN        */}
            {/* ---------------------- */}
            {/* Dashboard admin (Index) – ADMIN SEULEMENT */}
            <Route
              path="/"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Index />
                </RequireRole>
              }
            />

            {/* Tickets admin – ADMIN SEULEMENT */}
            <Route
              path="/tickets"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Tickets />
                </RequireRole>
              }
            />

            {/* Équipements – ADMIN SEULEMENT */}
            <Route
              path="/equipment"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Equipment />
                </RequireRole>
              }
            />

            {/* Postes de travail – ADMIN SEULEMENT */}
            <Route
              path="/equipment/workstations"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Workstations />
                </RequireRole>
              }
            />

            {/* ⭐ NOUVEL ÉCRAN : STOCK INFORMATIQUE – ADMIN SEULEMENT */}
            <Route
              path="/equipment/stock"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <StockInformatiquePage />
                </RequireRole>
              }
            />

            {/* Maintenance admin – ADMIN SEULEMENT */}
            <Route
              path="/maintenance"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Maintenance />
                </RequireRole>
              }
            />

            {/* Utilisateurs – ADMIN SEULEMENT */}
            <Route
              path="/users"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Users />
                </RequireRole>
              }
            />

            {/* Bureaux – ADMIN SEULEMENT */}
            <Route
              path="/offices"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Offices />
                </RequireRole>
              }
            />

            {/* Rapports – ADMIN SEULEMENT */}
            <Route
              path="/reports"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Reports />
                </RequireRole>
              }
            />

            {/* Paramètres – ❌ supprimé */}
            {/*
            <Route
              path="/settings"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <Settings />
                </RequireRole>
              }
            />
            */}

            {/* Support agents – ADMIN SEULEMENT */}
            <Route
              path="/support-agents"
              element={
                <RequireRole roles={["ADMIN"]}>
                  <SupportAgents />
                </RequireRole>
              }
            />

            {/* ---------------------- */}
            {/* 🌐 ESPACE SUPPORT      */}
            {/* ---------------------- */}
            <Route
              path="/support/*"
              element={
                <RequireRole roles={["SUPPORT"]}>
                  <SupportApp />
                </RequireRole>
              }
            />

            {/* ---------------------- */}
            {/* 🌐 ESPACE UTILISATEUR  */}
            {/* ---------------------- */}
            <Route
              path="/user"
              element={
                <RequireRole roles={["USER"]}>
                  <UserPortal />
                </RequireRole>
              }
            />

            {/* Interventions support */}
            <Route
              path="/agent/interventions"
              element={
                <RequireRole roles={["SUPPORT"]}>
                  <AgentInterventions />
                </RequireRole>
              }
            />

            {/* Déconnexion */}
            <Route path="/logout" element={<Logout />} />

            {/* Redirections legacy */}
            <Route path="/admin" element={<Navigate to="/" replace />} />
            <Route
              path="/admin/dashboard"
              element={<Navigate to="/" replace />}
            />
            <Route
              path="/admin/login"
              element={<Navigate to="/login" replace />}
            />
            <Route path="/auth" element={<Navigate to="/login" replace />} />
            <Route path="/auth/*" element={<Navigate to="/login" replace />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </TooltipProvider>
      </AuthProvider>
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
