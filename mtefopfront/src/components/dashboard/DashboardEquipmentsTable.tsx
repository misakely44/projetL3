import { Equipment } from "@/services/equipmentService";
import { Monitor, Smartphone, Laptop, Printer, PcCase } from "lucide-react";

function typeBadgeClass(type: string) {
  // look "pill" léger comme ta capture
  if (type === "Portable") return "bg-blue-50 text-blue-700 border-blue-200";
  if (type === "Bureau") return "bg-slate-50 text-slate-700 border-slate-200";
  if (type === "Écran") return "bg-indigo-50 text-indigo-700 border-indigo-200";
  if (type === "Imprimante") return "bg-amber-50 text-amber-700 border-amber-200";
  if (type === "Mobile") return "bg-violet-50 text-violet-700 border-violet-200";
  return "bg-slate-50 text-slate-700 border-slate-200";
}

function statusBadgeClass(status: string) {
  if (status === "Disponible") return "bg-green-50 text-green-700 border-green-200";
  if (status === "Assigné") return "bg-violet-50 text-violet-700 border-violet-200";
  if (status === "Maintenance") return "bg-orange-50 text-orange-700 border-orange-200";
  return "bg-slate-50 text-slate-700 border-slate-200";
}

function getIcon(type: string) {
  const cls = "h-5 w-5 text-slate-600";
  if (type === "Portable") return <Laptop className={cls} />;
  if (type === "Bureau") return <PcCase className={cls} />;
  if (type === "Écran") return <Monitor className={cls} />;
  if (type === "Imprimante") return <Printer className={cls} />;
  if (type === "Mobile") return <Smartphone className={cls} />;
  return <Monitor className={cls} />;
}

function formatDateFR(value?: string | null) {
  if (!value) return "-";
  // si backend renvoie YYYY-MM-DD
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value; // fallback
  return d.toLocaleDateString("fr-FR");
}

export function DashboardEquipmentsTable({
  equipments,
  limit = 6,
  title = "Équipement",
}: {
  equipments: Equipment[];
  limit?: number;
  title?: string;
}) {
  const rows = equipments.slice(0, limit);

  return (
    <div className="rounded-xl border border-border bg-white">
      <div className="px-4 py-3 border-b">
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>

      <div className="w-full overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="text-left font-medium py-3 px-4 min-w-[260px]">Équipement</th>
              <th className="text-left font-medium py-3 px-4 min-w-[120px]">Type</th>
              <th className="text-left font-medium py-3 px-4 min-w-[140px]">Statut</th>
              <th className="text-left font-medium py-3 px-4 min-w-[260px]">Localisation</th>
              <th className="text-left font-medium py-3 px-4 min-w-[140px]">N° Série</th>
              <th className="text-left font-medium py-3 px-4 min-w-[140px]">Garantie</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((e) => (
              <tr key={e.id} className="border-b last:border-b-0">
                {/* Équipement (icône + nom + code) */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center">
                      {getIcon(e.type)}
                    </div>

                    <div className="leading-tight">
                      <div className="font-semibold">{e.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {e.code ? e.code : `EQ${String(e.id).padStart(3, "0")}`}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Type badge */}
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${typeBadgeClass(
                      e.type
                    )}`}
                  >
                    {e.type}
                  </span>
                </td>

                {/* Statut badge */}
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeClass(
                      e.status
                    )}`}
                  >
                    {e.status}
                  </span>
                </td>

                {/* Localisation (pastille + texte) */}
                <td className="py-4 px-4">
                  <div className="flex items-start gap-2">
                    <span className="mt-2 h-2 w-2 rounded-full bg-slate-400" />
                    <span className="text-sm">{e.location}</span>
                  </div>
                </td>

                {/* N° Série (pill) */}
                <td className="py-4 px-4">
                  <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs bg-slate-50">
                    {e.serial_number}
                  </span>
                </td>

                {/* Garantie (date + état) */}
                <td className="py-4 px-4">
                  <div className="font-semibold">{formatDateFR(e.warranty_end)}</div>
                  <div className="text-xs text-green-600">Active</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {equipments.length === 0 && (
          <div className="p-4 text-sm text-muted-foreground">Aucun équipement.</div>
        )}
      </div>
    </div>
  );
}
