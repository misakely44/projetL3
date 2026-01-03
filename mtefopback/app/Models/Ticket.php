<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class Ticket extends Model
{
    use HasFactory;

    /**
     * 🧩 Champs autorisés à l'insertion (mass assignable)
     */
    protected $fillable = [
        'title',
        'description',
        'category',
        'priority',        // low | medium | high | urgent
        'status',          // open | in_progress | resolved | closed
        'requester_name',  // nom du demandeur
        'location',        // bureau / lieu
        'department',      // direction / service
        'assigned_to',     // agent support assigné
        'resolved_by',     // agent ayant résolu
        'resolved_at',     // date de résolution
        'equipment_id',    // 🔧 matériel concerné (maintenance)
    ];

    /**
     * ⚙️ Valeurs par défaut
     */
    protected $attributes = [
        'status'   => 'open',
        'priority' => 'medium',
    ];

    /**
     * 📅 Casts automatiques
     */
    protected $casts = [
        'created_at'  => 'datetime:Y-m-d H:i:s',
        'updated_at'  => 'datetime:Y-m-d H:i:s',
        'resolved_at' => 'datetime:Y-m-d H:i:s',
        'equipment_id'=> 'integer',
        'assigned_to' => 'integer',
    ];

    /**
     * 🔁 Observer :
     * - resolved / closed → set resolved_at
     * - open / in_progress → reset resolved_at
     */
    protected static function booted()
    {
        static::saving(function (Ticket $ticket) {
            if (in_array($ticket->status, ['resolved', 'closed'], true) && !$ticket->resolved_at) {
                $ticket->resolved_at = Carbon::now();
            }

            if (in_array($ticket->status, ['open', 'in_progress'], true)) {
                $ticket->resolved_at = null;
            }
        });
    }

    /**
     * ✅ Vérifie si le ticket est résolu
     */
    public function isResolved(): bool
    {
        return in_array($this->status, ['resolved', 'closed'], true);
    }

    /**
     * 🔗 🔧 Matériel lié (maintenance)
     */
    public function equipment()
    {
        return $this->belongsTo(\App\Models\Equipment::class, 'equipment_id');
    }

    /**
     * 🔗 (Optionnel) Agent support assigné
     * À activer si tu as un modèle SupportAgent
     */
    // public function agent()
    // {
    //     return $this->belongsTo(\App\Models\SupportAgent::class, 'assigned_to');
    // }
}
