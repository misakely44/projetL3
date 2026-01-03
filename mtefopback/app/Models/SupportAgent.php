<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SupportAgent extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'speciality',
        'status',
        'user_id',
    ];

    /**
     * Relation vers User
     * - Permet d’utiliser with('user') dans SupportAgentController
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
