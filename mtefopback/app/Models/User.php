<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',        // 'admin' | 'support' | 'user'
        'status',      // 'pending' | 'active' | 'disabled' | 'rejected'
        'phone',
        'office',      // Bureau / Service de l'utilisateur
        'speciality',  // Spécialité de l'agent support (Logiciel / Matériel / Réseaux)
        'approved_by', // ID de l'admin qui a approuvé
        'approved_at', // Date d'approbation
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
            'approved_at'       => 'datetime',
            'approved_by'       => 'integer',
        ];
    }

    // ---------------------------
    // 🔥 3 rôles de ton système :
    // admin   → gestionnaire du parc
    // support → techniciens support
    // user    → simple agent utilisateur
    // ---------------------------

    public function isAdmin(): bool
    {
      return $this->role === 'admin';
    }

    public function isSupport(): bool
    {
      return $this->role === 'support';
    }

    public function isUser(): bool
    {
      return $this->role === 'user';
    }

    // ---------------------------
    // Helpers sur le statut
    // ---------------------------

    public function isActive(): bool
    {
      return $this->status === 'active';
    }

    public function isPending(): bool
    {
      return $this->status === 'pending';
    }
}
