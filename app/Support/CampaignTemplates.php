<?php

namespace App\Support;

class CampaignTemplates
{
    public static function all(): array
    {
        return [
            self::residentsMedical(),
            self::paramedical(),
            self::administrativeHr(),
        ];
    }

    public static function find(?string $key): ?array
    {
        if (! filled($key)) {
            return null;
        }

        foreach (self::all() as $template) {
            if (($template['key'] ?? null) === $key) {
                return $template;
            }
        }

        return null;
    }

    private static function residentsMedical(): array
    {
        return [
            'key' => 'medical_residents',
            'label' => 'Médecins résidents',
            'description' => 'Modèle orienté candidatures médicales avec identité, parcours et pièces justificatives.',
            'steps' => [
                [
                    'title' => 'Identité',
                    'description' => 'Informations personnelles du candidat.',
                    'fields' => [
                        self::field('Nom', 'last_name', 'text', true, 'Nom'),
                        self::field('Prénom', 'first_name', 'text', true, 'Prénom'),
                        self::field('Date de naissance', 'birth_date', 'date', true),
                        self::field('Lieu de naissance', 'birth_place', 'text', true),
                        self::field('Adresse', 'address', 'textarea', true, 'Adresse complète'),
                        self::field('Téléphone', 'phone_number', 'phone', true, '0550 00 00 00'),
                        self::field('Email', 'contact_email', 'email', true, 'nom@exemple.com'),
                    ],
                ],
                [
                    'title' => 'Parcours',
                    'description' => 'Informations professionnelles et académiques.',
                    'fields' => [
                        self::field('Spécialité', 'speciality', 'text', true, 'Spécialité'),
                        self::field('Université', 'university', 'text', false, 'Université d’origine'),
                        self::field('Année d’obtention du diplôme', 'graduation_year', 'number', false, '2024'),
                        self::field('Classement', 'ranking', 'number', false, 'Classement'),
                    ],
                ],
                [
                    'title' => 'Documents',
                    'description' => 'Pièces justificatives du dossier.',
                    'fields' => [
                        self::field('Copie CIN', 'cin_copy', 'file', true),
                        self::field('Diplôme', 'diploma_copy', 'file', true),
                        self::field('Relevé de notes', 'transcript_copy', 'file', false),
                    ],
                ],
                [
                    'title' => 'Traitement administratif',
                    'description' => 'Champs renseignés par l’administration.',
                    'fields' => [
                        self::field('Service d’affectation', 'service_id', 'select', true, null, true, 'services'),
                        self::field('Corps', 'corps_id', 'select', true, null, true, 'corps'),
                        self::field('Grade', 'grade_id', 'select', true, null, true, 'grades'),
                        self::field('Prime de contagion', 'prime_contagion', 'number', false, '0', true),
                    ],
                ],
            ],
        ];
    }

    private static function paramedical(): array
    {
        return [
            'key' => 'paramedical_staff',
            'label' => 'Personnel paramédical',
            'description' => 'Modèle pour infirmiers, sages-femmes, manipulateurs et autres personnels paramédicaux.',
            'steps' => [
                [
                    'title' => 'Identité',
                    'description' => 'Informations personnelles du candidat.',
                    'fields' => [
                        self::field('Nom', 'last_name', 'text', true),
                        self::field('Prénom', 'first_name', 'text', true),
                        self::field('Date de naissance', 'birth_date', 'date', true),
                        self::field('Adresse', 'address', 'textarea', true),
                        self::field('Téléphone', 'phone_number', 'phone', true),
                    ],
                ],
                [
                    'title' => 'Situation professionnelle',
                    'description' => 'Profil professionnel du candidat.',
                    'fields' => [
                        self::field('Diplôme principal', 'main_diploma', 'text', true),
                        self::field('Ancienneté (années)', 'seniority_years', 'number', false),
                        self::field('Expérience de service', 'service_experience', 'textarea', false),
                    ],
                ],
                [
                    'title' => 'Documents',
                    'description' => 'Pièces justificatives à déposer.',
                    'fields' => [
                        self::field('Copie CIN', 'cin_copy', 'file', true),
                        self::field('Diplôme', 'diploma_copy', 'file', true),
                        self::field('Attestation de travail', 'work_certificate', 'file', false),
                    ],
                ],
                [
                    'title' => 'Traitement administratif',
                    'description' => 'Champs réservés à l’administration.',
                    'fields' => [
                        self::field('Service d’affectation', 'service_id', 'select', true, null, true, 'services'),
                        self::field('Grade', 'grade_id', 'select', true, null, true, 'grades'),
                    ],
                ],
            ],
        ];
    }

    private static function administrativeHr(): array
    {
        return [
            'key' => 'administrative_hr',
            'label' => 'Personnel administratif / RH',
            'description' => 'Modèle pour agents administratifs avec identité, poste et gestion RH.',
            'steps' => [
                [
                    'title' => 'Identité',
                    'description' => 'Informations d’état civil.',
                    'fields' => [
                        self::field('Nom', 'last_name', 'text', true),
                        self::field('Prénom', 'first_name', 'text', true),
                        self::field('Date de naissance', 'birth_date', 'date', true),
                        self::field('Lieu de naissance', 'birth_place', 'text', false),
                        self::field('Téléphone', 'phone_number', 'phone', true),
                    ],
                ],
                [
                    'title' => 'Poste demandé',
                    'description' => 'Informations liées au poste.',
                    'fields' => [
                        self::field('Poste', 'position_name', 'text', true),
                        self::field('Direction souhaitée', 'target_department', 'text', false),
                        self::field('Niveau d’étude', 'education_level', 'text', false),
                    ],
                ],
                [
                    'title' => 'Documents',
                    'description' => 'Pièces jointes du dossier.',
                    'fields' => [
                        self::field('CV', 'cv_file', 'file', true),
                        self::field('Diplôme', 'diploma_copy', 'file', true),
                        self::field('Pièce d’identité', 'identity_copy', 'file', true),
                    ],
                ],
                [
                    'title' => 'Traitement administratif',
                    'description' => 'Réservé à la saisie interne.',
                    'fields' => [
                        self::field('Service d’affectation', 'service_id', 'select', false, null, true, 'services'),
                        self::field('Grade', 'grade_id', 'select', false, null, true, 'grades'),
                        self::field('Observation RH', 'hr_note', 'textarea', false, null, true),
                    ],
                ],
            ],
        ];
    }

    private static function field(
        string $label,
        string $key,
        string $type,
        bool $required,
        ?string $placeholder = null,
        bool $filledByAgent = false,
        ?string $dataSource = null
    ): array {
        return [
            'label' => $label,
            'key' => $key,
            'type' => $type,
            'required' => $required,
            'placeholder' => $placeholder,
            'help_text' => null,
            'filled_by_agent' => $filledByAgent,
            'data_source' => $type === 'select' ? ($dataSource ?? 'manual') : null,
            'options' => null,
        ];
    }
}
