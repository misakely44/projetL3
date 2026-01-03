// src/modules/support/SupportApp.tsx
import React from "react";
import { NavLink, Routes, Route, Navigate } from "react-router-dom";
import { SupportTicketsPage } from "./SupportTicketsPage";
import { SupportMaintenancesPage } from "./SupportMaintenancesPage";

export function SupportApp() {
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* ======================= */}
      {/*        SIDEBAR          */}
      {/* ======================= */}
      <aside className="w-64 bg-slate-950 text-slate-100 flex flex-col">
        <div className="px-6 py-5 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-tight">
            MTEFOP <span className="text-sky-400">Digital</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">Espace Support IT</p>
        </div>

        <nav className="mt-4 flex-1 space-y-1 px-3">
          <NavLink
            to="tickets"
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-slate-800 text-slate-50"
                  : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
              }`
            }
          >
            Mes tickets
          </NavLink>

          <NavLink
            to="maintenances"
            className={({ isActive }) =>
              `block rounded-md px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-slate-800 text-slate-50"
                  : "text-slate-300 hover:bg-slate-800/60 hover:text-white"
              }`
            }
          >
            Mes maintenances
          </NavLink>
        </nav>

        <div className="px-4 py-4 border-t border-slate-800 text-xs text-slate-500">
          Connecté en tant que{" "}
          <span className="text-slate-200 font-medium">Support</span>
        </div>
      </aside>

      {/* ======================= */}
      {/*   CONTENU PRINCIPAL     */}
      {/* ======================= */}
      <div className="flex-1 flex flex-col">
        {/* 🔹 Header simple (style admin mais sans SidebarTrigger) */}
        <header className="h-16 border-b bg-white flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/mtefpls-logo.png"
              alt="Logo MTEFOP"
              className="h-8 w-8 rounded-sm object-contain"
            />
            <div className="leading-tight">
              <h1 className="text-sm font-semibold">
                <span className="text-slate-900">MTEFOP</span>
                <span className="text-slate-500"> - Parc Informatique</span>
              </h1>
              <p className="text-[11px] text-slate-500">
                Ministère du Travail de L&apos;emploi de la Fonction Publique
              </p>
            </div>
          </div>
{/* 🔵 Menu utilisateur modernisé */}
<div className="relative">
  <details className="group">
    <summary className="list-none cursor-pointer select-none">
      <div className="h-9 w-9 rounded-full bg-gradient-to-br from-blue-600 to-blue-800 
                      text-white flex items-center justify-center text-sm font-semibold 
                      shadow-md hover:shadow-lg transition-shadow duration-200">
        S
      </div>
    </summary>

    {/* Menu */}
    <div className="absolute right-0 mt-3 w-48 rounded-xl bg-white shadow-lg border border-slate-200 
                    overflow-hidden animate-in slide-in-from-top-2 fade-in duration-150 z-20">

      {/* Header du menu */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200">
        <p className="text-xs text-slate-500">Connecté en tant que</p>
        <p className="text-sm font-semibold text-slate-700">Support IT</p>
      </div>

      {/* Bouton Déconnexion */}
      <button
        onClick={() => {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_user");
          window.location.href = "/login";
        }}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-sm 
                   text-red-600 hover:bg-red-50 transition-colors duration-150"
      >
        <svg xmlns="http://www.w3.org/2000/svg" 
             className="h-4 w-4" 
             viewBox="0 0 24 24" 
             fill="none" 
             stroke="currentColor" 
             strokeWidth="2" 
             strokeLinecap="round" 
             strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
        Déconnexion
      </button>

    </div>
  </details>
</div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <Routes>
              {/* /support -> /support/tickets */}
              <Route index element={<Navigate to="tickets" replace />} />
              <Route path="tickets" element={<SupportTicketsPage />} />
              <Route path="maintenances" element={<SupportMaintenancesPage />} />
              {/* sécurité au cas où */}
              <Route path="*" element={<Navigate to="tickets" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}
