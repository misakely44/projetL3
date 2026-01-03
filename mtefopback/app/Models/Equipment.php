<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Helpers\DepartmentHelper;

class Equipment extends Model
{
    use HasFactory;

    protected $table = 'equipments';

    protected $fillable = [
        'name',
        'type',
        'status',
        'serial_number',
        'location',
        'asset_id',
        'warranty_end',
        'user_id',

        // 🆕 champs techniques + département
        'department_name',
        'model',
        'cpu',
        'ram',
        'storage',
        'ip_address',

        // 🆕 liaison avec le bureau / porte (table offices)
        'office_id',
    ];

    // On veut toujours voir department_name dans les réponses JSON
    protected $appends = ['department_name'];

    protected $casts = [
        'warranty_end' => 'date',
    ];

    /**
     * ✅ Relation vers l'utilisateur affecté à cet équipement (si existant)
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * ✅ Relation vers le bureau / porte (Office)
     */
    public function office(): BelongsTo
    {
        return $this->belongsTo(Office::class);
    }

    /**
     * 🔹 Accessor pour department_name utilisé dans le frontend
     *
     * Priorité :
     * 1️⃣ Si un département est saisi manuellement en base → on le renvoie
     * 2️⃣ Sinon, si un office est lié → on utilise le label du bureau
     * 3️⃣ Sinon, on retombe sur l’ancienne logique DepartmentHelper + location
     */
    public function getDepartmentNameAttribute(): ?string
    {
        // 1️⃣ Valeur stockée en base (si tu as déjà un champ department_name rempli)
        if (!empty($this->attributes['department_name'] ?? null)) {
            return $this->attributes['department_name'];
        }

        // 2️⃣ Si on a un bureau lié (office_id + relation), on utilise son label
        if ($this->relationLoaded('office') || !is_null($this->office)) {
            // ex: "Service de la maintenance et de l'administration système et réseaux"
            return $this->office?->label;
        }

        // 3️⃣ Compatibilité avec ton ancienne logique (basée sur location/porte)
        return DepartmentHelper::fromOffice($this->location);
    }
}
