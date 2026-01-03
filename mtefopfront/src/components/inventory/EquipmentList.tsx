import { useEffect, useMemo, useState } from "react";
import { equipmentService, Equipment } from "@/services/equipmentService";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, RefreshCcw } from "lucide-react";
import { AddEquipmentDialog } from "./AddEquipmentDialog";

function TypeBadge({ t }: { t: Equipment["type"] }) {
  return <Badge variant="secondary" className="rounded-full">{t}</Badge>;
}

function StatusBadge({ s }: { s: Equipment["status"] }) {
  if (s === "Disponible") return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">✓ Disponible</Badge>;
  if (s === "Assigné") return <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-100">Assigné</Badge>;
  return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">Maintenance</Badge>;
}

function WarrantyCell({ date }: { date?: string | null }) {
  if (!date) return <span className="text-muted-foreground">—</span>;
  const d = new Date(date);
  const expired = d < new Date(new Date().toDateString());
  const fmt = d.toLocaleDateString();
  return (
    <div className="flex flex-col">
      <span className={`font-semibold ${expired ? "text-rose-600" : "text-slate-800"}`}>{fmt}</span>
      <span className={`text-xs ${expired ? "text-rose-600" : "text-emerald-600"}`}>
        {expired ? "Expirée" : "Active"}
      </span>
    </div>
  );
}

export default function EquipmentList() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [q, setQ] = useState("");

  async function reload() {
    const data = await equipmentService.list();
    setItems(data);
  }

  useEffect(() => { reload(); }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;
    return items.filter(it =>
      [it.name, it.serial_number, it.location, it.user_name, it.code]
        .filter(Boolean)
        .some(v => String(v).toLowerCase().includes(s))
    );
  }, [items, q]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold">
            Inventaire des Matériels <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-red-500">MTEFPLS</span>
          </h2>
          <p className="text-sm text-muted-foreground">Gestion centralisée du parc informatique du Ministère</p>
        </div>

        <div className="flex gap-2">
          <AddEquipmentDialog onCreated={reload} />
          <Button variant="outline">
            <RefreshCcw className="h-4 w-4 mr-2" />
            Transférer
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={e => setQ(e.target.value)}
                placeholder="Rechercher par nom, numéro de série ou utilisateur..."
                className="pl-9"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-y-3">
              <thead>
                <tr className="text-left text-sm text-muted-foreground">
                  <th className="px-6 py-2">Équipement</th>
                  <th className="px-6 py-2">Type</th>
                  <th className="px-6 py-2">Statut</th>
                  <th className="px-6 py-2">Localisation</th>
                  <th className="px-6 py-2">Utilisateur</th>
                  <th className="px-6 py-2">N° Série</th>
                  <th className="px-6 py-2">Garantie</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((it) => (
                  <tr key={it.id} className="bg-white shadow-sm">
                    <td className="px-6 py-4">
                      <div className="font-medium">{it.name}</div>
                      <div className="text-xs text-muted-foreground">ID: {it.code ?? `EQ${String(it.id).padStart(3,"0")}`}</div>
                    </td>
                    <td className="px-6 py-4"><TypeBadge t={it.type} /></td>
                    <td className="px-6 py-4"><StatusBadge s={it.status} /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-slate-400 inline-block" />
                        {it.location}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {it.user_name ? (
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-xs">
                            {it.user_name.split(" ").map(s=>s[0]).join("").slice(0,2).toUpperCase()}
                          </div>
                          <span>{it.user_name}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Non assigné</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="rounded-full">{it.serial_number}</Badge>
                    </td>
                    <td className="px-6 py-4">
                      <WarrantyCell date={it.warranty_end ?? null} />
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-muted-foreground">
                      Aucun résultat
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
