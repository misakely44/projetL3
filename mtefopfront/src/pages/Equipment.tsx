// src/pages/Equipment.tsx
import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardHeader } from "@/components/DashboardHeader";
import { MetricCard } from "@/components/dashboard/MetricCard";
import AddEquipmentDialog from "@/components/inventory/AddEquipmentDialog";
import TransferEquipmentDialog from "@/components/inventory/TransferEquipmentDialog";
import { inventoryService } from "@/services/inventoryService";
import type { Equipment as EquipmentItem } from "@/types/inventory";

import { Computer, Monitor, Printer, Smartphone, Laptop2 } from "lucide-react";

/* ---------- Helpers UI ---------- */

function TypeBadge({ type }: { type: EquipmentItem["type"] }) {
  const map: Record<string, string> = {
    Portable: "bg-blue-50 text-blue-700 border-blue-200",
    Bureau: "bg-slate-50 text-slate-700 border-slate-200",
    Écran: "bg-cyan-50 text-cyan-700 border-cyan-200",
    Imprimante: "bg-amber-50 text-amber-800 border-amber-200",
    Mobile: "bg-indigo-50 text-indigo-700 border-indigo-200",
  };
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs border ${
        map[type] || "bg-slate-50 text-slate-700 border-slate-200"
      }`}
    >
      {type}
    </span>
  );
}

function StatusBadge({ status }: { status: EquipmentItem["status"] }) {
  const map: Record<string, string> = {
    Disponible: "bg-green-50 text-green-700 border-green-200",
    Assigné: "bg-violet-50 text-violet-700 border-violet-200",
    Maintenance: "bg-orange-50 text-orange-700 border-orange-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs border ${
        map[status] || "bg-slate-50 text-slate-700 border-slate-200"
      }`}
    >
      {status}
    </span>
  );
}

function Dot({ className = "bg-slate-400" }: { className?: string }) {
  return <span className={`inline-block w-2 h-2 rounded-full ${className}`} />;
}

function IconByType({ type }: { type: EquipmentItem["type"] }) {
  switch (type) {
    case "Portable":
      return <Laptop2 className="h-5 w-5" />;
    case "Bureau":
    case "Écran":
      return <Monitor className="h-5 w-5" />;
    case "Imprimante":
      return <Printer className="h-5 w-5" />;
    case "Mobile":
      return <Smartphone className="h-5 w-5" />;
    default:
      return <Laptop2 className="h-5 w-5" />;
  }
}

function formatInternalId(id?: number | string) {
  if (id === undefined || id === null) return null;
  if (typeof id === "number") return `EQ${String(id).padStart(3, "0")}`;
  const n = parseInt(id, 10);
  if (Number.isNaN(n)) return `EQ${String(id)}`;
  return `EQ${String(n).padStart(3, "0")}`;
}

function WarrantyCell({ item }: { item: any }) {
  const now = new Date();
  let end: Date | null = null;

  if (item?.warranty_end) {
    const parsed = new Date(item.warranty_end);
    end = isNaN(parsed.getTime()) ? null : parsed;
  }
  if (!end) {
    const d = new Date(now);
    d.setFullYear(now.getFullYear() + 1);
    end = d;
  }

  const expired = end < now;
  return (
    <div className="flex flex-col">
      <span className="font-medium">{end.toLocaleDateString()}</span>
      <span className={`text-xs ${expired ? "text-rose-500" : "text-emerald-600"}`}>
        {expired ? "Expirée" : "Active"}
      </span>
    </div>
  );
}

/* ------------------------- Page ------------------------- */

export default function Equipment() {
  const [items, setItems] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(false);

  async function fetchData() {
    setLoading(true);
    try {
      const data = await inventoryService.list();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const counts = useMemo(() => {
    const byType = {
      Portable: 0,
      Bureau: 0,
      Écran: 0,
      Imprimante: 0,
      Mobile: 0,
    } as Record<string, number>;

    const status = {
      Disponible: 0,
      Assigné: 0,
      Maintenance: 0,
    } as Record<string, number>;

    for (const it of items) {
      if (byType[it.type] !== undefined) byType[it.type]++;
      if (status[it.status] !== undefined) status[it.status]++;
    }
    return { byType, status, total: items.length };
  }, [items]);

  return (
    <DashboardLayout>
      <DashboardHeader />

      {/* ✅ Pas de scroll global, scroll UNIQUEMENT sur la liste */}
      <div className="h-[calc(100vh-90px)] overflow-hidden p-6 space-y-6 animate-fade-in flex flex-col">
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 rounded-xl border border-primary/20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Parc Informatique MTEFPLS
              </h1>
              <p className="text-muted-foreground mt-1">
                Gestion centralisée de tous les équipements informatiques
              </p>
            </div>
            <div className="flex items-center gap-2">
              <TransferEquipmentDialog items={items} onTransferred={fetchData} />
              <AddEquipmentDialog
                onCreated={fetchData}
                triggerClassName="h-9 px-4 bg-gradient-to-r from-blue-600 to-red-500 text-white shadow-sm hover:opacity-95"
              />
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Ordinateurs portables"
            value={String(counts.byType.Portable)}
            change=""
            changeType="neutral"
            icon={Computer}
            className="dashboard-card"
          />
          <MetricCard
            title="Postes fixes"
            value={String(counts.byType.Bureau)}
            change=""
            changeType="neutral"
            icon={Monitor}
            className="dashboard-card"
          />
          <MetricCard
            title="Imprimantes"
            value={String(counts.byType.Imprimante)}
            change=""
            changeType="neutral"
            icon={Printer}
            className="dashboard-card"
          />
          <MetricCard
            title="Équipements mobiles"
            value={String(counts.byType.Mobile)}
            change=""
            changeType="neutral"
            icon={Smartphone}
            className="dashboard-card"
          />
        </div>

        {/* ===== Liste Inventaire ===== */}
        <div className="flex-1 overflow-hidden rounded-2xl border bg-white flex flex-col min-h-0">
          <div className="shrink-0 px-6 py-4 border-b bg-slate-50/50 flex items-center justify-between">
            <div className="text-sm font-semibold">Équipement</div>
            <div className="text-xs text-muted-foreground">
              {loading ? "Chargement…" : `${items.length} élément(s)`}
            </div>
          </div>

          <div className="shrink-0 hidden md:grid grid-cols-[minmax(240px,1fr)_140px_140px_180px_140px_160px] gap-4 px-6 py-3 text-xs font-medium text-slate-500 border-b">
            <span>Équipement</span>
            <span>Type</span>
            <span>Statut</span>
            <span>Localisation</span>
            <span>N° Série</span>
            <span>Garantie</span>
          </div>

          {/* ✅ Scroll sur la LISTE (prend toute la hauteur restante) */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-sm text-muted-foreground">Chargement…</div>
            ) : items.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">
                Aucun matériel pour le moment.
              </div>
            ) : (
              <ul className="divide-y">
                {items.map((it) => (
                  <li key={it.id} className="px-6 py-4">
                    <div className="grid md:grid-cols-[minmax(240px,1fr)_140px_140px_180px_140px_160px] gap-4 items-center">
                      <div className="flex items-center gap-3">
                        <span className="h-9 w-9 rounded-xl bg-slate-100 text-slate-600 grid place-items-center">
                          <IconByType type={it.type} />
                        </span>
                        <div>
                          <div className="font-medium">{it.name}</div>
                          <div className="text-xs text-slate-500">
                            {(it as any)?.code ? `ID: ${(it as any).code}` : formatInternalId(it.id)}
                          </div>
                        </div>
                      </div>

                      <div className="md:justify-self-start">
                        <TypeBadge type={it.type} />
                      </div>

                      <div className="md:justify-self-start">
                        <StatusBadge status={it.status} />
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <Dot />
                        <span>{it.location}</span>
                      </div>

                      <div>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs border bg-slate-50 text-slate-700 border-slate-200">
                          {it.serial_number}
                        </span>
                      </div>

                      <div>
                        <WarrantyCell item={it as any} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
