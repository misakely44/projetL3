<?php

namespace App\Helpers;

class DepartmentHelper
{
    public static function fromOffice(?string $office): ?string
    {
        if (!$office) {
            return null;
        }

        // Nettoyage : on récupère tous les chiffres (ex: "Bureau 004" → 4)
        $num = (int) preg_replace('/\D/', '', $office);

        // Si aucun chiffre trouvé → on ne peut rien déterminer
        if ($num === 0) {
            return null;
        }

        // 🔥 Définition des départements par plages
        if ($num >= 1 && $num <= 10) {
            return 'Direction Générale';
        }

        if ($num >= 11 && $num <= 20) {
            return 'Ressources Humaines';
        }

        if ($num >= 21 && $num <= 30) {
            return 'Direction Financière';
        }

        if ($num >= 31 && $num <= 40) {
            return 'Service Informatique';
        }

        if ($num >= 41 && $num <= 50) {
            return 'Service Communication';
        }

        // 👉 Si pas dans les plages
        return 'Autre Département';
    }
}
