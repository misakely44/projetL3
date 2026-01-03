<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Office extends Model
{
    use HasFactory;

    // Nom de la table (optionnel si tu as bien "offices")
    protected $table = 'offices';

    // Champs modifiables
    protected $fillable = [
        'code',   // ex: P02, P506
        'label',  // ex: Service des archives...
    ];

    /**
     * Relation avec les équipements
     * Un bureau (porte) peut avoir plusieurs équipements
     */
    public function equipments()
    {
        return $this->hasMany(Equipment::class, 'office_id');
    }
}
