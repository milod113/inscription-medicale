<?php

namespace Database\Seeders;

use App\Models\Corps;
use App\Models\Grade;
use App\Models\Service;
use Illuminate\Database\Seeder;

class HospitalDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // ---------------------------------------------------
        // 1. CRÉATION DES SERVICES ET DE LEURS PRIMES
        // ---------------------------------------------------
        $services = [
            ['name' => 'Service des Brûlés et Chirurgie', 'prime_contagion' => 7500.00],
            ['name' => 'Urgences Médico-Chirurgicales (UMC)', 'prime_contagion' => 7500.00],
            ['name' => 'Maladies Infectieuses', 'prime_contagion' => 7500.00],
            ['name' => 'Réanimation', 'prime_contagion' => 7500.00],
            ['name' => 'Chirurgie Générale', 'prime_contagion' => 5500.00],
            ['name' => 'Pédiatrie', 'prime_contagion' => 5500.00],
            ['name' => 'Gynécologie-Obstétrique', 'prime_contagion' => 5500.00],
            ['name' => 'Laboratoire Central', 'prime_contagion' => 5500.00],
            ['name' => 'Radiologie / Imagerie Médicale', 'prime_contagion' => 5500.00],
            ['name' => 'Direction Générale', 'prime_contagion' => 0.00],
            ['name' => 'Sous-Direction de la Numérisation', 'prime_contagion' => 0.00],
        ];

        foreach ($services as $service) {
            Service::create($service);
        }

        // ---------------------------------------------------
        // 2. CRÉATION DU CORPS MÉDICAL ET SES GRADES
        // ---------------------------------------------------
        $corpsMedical = Corps::create(['name' => 'Corps Médical']);
        
        $corpsMedical->grades()->createMany([
            ['name' => 'Professeur'],
            ['name' => 'Maître de Conférences (MCA/MCB)'],
            ['name' => 'Maître Assistant (MAA/MAB)'],
            ['name' => 'Résident'],
            ['name' => 'Médecin Généraliste'],
            ['name' => 'Pharmacien'],
            ['name' => 'Chirurgien Dentiste'],
        ]);

        // ---------------------------------------------------
        // 3. CRÉATION DU CORPS PARAMÉDICAL ET SES GRADES
        // ---------------------------------------------------
        $corpsParamedical = Corps::create(['name' => 'Corps Paramédical']);
        
        $corpsParamedical->grades()->createMany([
            ['name' => 'Infirmier de Santé Publique (ISP)'],
            ['name' => 'Aide Soignant'],
            ['name' => 'Manipulateur en Imagerie Médicale'],
            ['name' => 'Laborantin'],
            ['name' => 'Sage-femme'],
            ['name' => 'Anesthésiste-Réanimateur'],
        ]);

        // ---------------------------------------------------
        // 4. CRÉATION DU CORPS ADMINISTRATIF / TECHNIQUE
        // ---------------------------------------------------
        $corpsAdministratif = Corps::create(['name' => 'Corps Administratif et Technique']);
        
        $corpsAdministratif->grades()->createMany([
            ['name' => 'Administrateur'],
            ['name' => 'Ingénieur en Informatique'],
            ['name' => 'Agent de Saisie'],
            ['name' => 'Technicien Supérieur'],
            ['name' => 'Agent de Sécurité'],
        ]);
    }
}