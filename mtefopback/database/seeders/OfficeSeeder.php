<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Office;

class OfficeSeeder extends Seeder
{
    public function run(): void
    {
        $offices = [
            ['code' => 'P02',  'label' => 'Service des archives et fichiers électroniques'],
            ['code' => 'P506', 'label' => "Service d'appui à l'informatisation de l'administration et administration des données"],
            ['code' => 'P512', 'label' => "Service de la maintenance et de l'administration système et réseaux"],
            ['code' => 'P507', 'label' => "Secrétariat et comptabilité (DSI)"],

            ['code' => 'P01',  'label' => 'Direction générale'],
            ['code' => 'P03',  'label' => 'Bureau du secrétariat administratif'],
            ['code' => 'P04',  'label' => 'Service du courrier et communication administrative'],
            ['code' => 'P05',  'label' => 'Service juridique et contentieux'],

            ['code' => 'P201', 'label' => 'Service du recrutement et gestion du personnel'],
            ['code' => 'P202', 'label' => 'Service de la formation du personnel'],
            ['code' => 'P203', 'label' => 'Service de paie et dossiers administratifs'],

            ['code' => 'P508', 'label' => 'Service développement informatique et applications métiers'],
            ['code' => 'P509', 'label' => 'Service support technique et helpdesk'],
            ['code' => 'P510', 'label' => 'Service gestion et sauvegarde des données'],
            ['code' => 'P511', 'label' => 'Service infrastructures informatiques et sécurité'],

            ['code' => 'P301', 'label' => 'Service de la comptabilité générale'],
            ['code' => 'P302', 'label' => 'Service des engagements et contrôles budgétaires'],
            ['code' => 'P303', 'label' => 'Service des marchés publics'],
        ];

        foreach ($offices as $office) {
            Office::firstOrCreate(['code' => $office['code']], $office);
        }
    }
}
