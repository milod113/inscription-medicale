<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Inscription {{ $submission->id }}</title>
    <style>
        body {
            font-family: 'Helvetica', 'Arial', sans-serif;
            color: #000;
            font-size: 11px;
            line-height: 1.4;
            margin: 0;
        }
        .page {
            padding: 20px;
        }
        .header-table {
            width: 100%;
            margin-bottom: 15px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }
        .header-left {
            width: 65%;
            text-align: center;
            vertical-align: top;
        }
        .header-right {
            width: 35%;
            vertical-align: top;
        }
        .republic {
            font-size: 13px;
            font-weight: bold;
            text-transform: uppercase;
            margin: 0 0 5px 0;
            letter-spacing: 0.5px;
        }
        .ministry, .hospital {
            font-size: 11px;
            font-weight: bold;
            margin: 0 0 2px 0;
        }
        .sub-direction {
            font-size: 10px;
            margin: 0;
        }
        .admin-box {
            border: 1px solid #000;
            padding: 8px;
            text-align: center;
            background-color: #fafafa;
        }
        .admin-box-title {
            font-weight: bold;
            font-size: 9px;
            text-transform: uppercase;
            border-bottom: 1px solid #000;
            padding-bottom: 4px;
            margin-bottom: 4px;
        }
        .doc-title {
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            text-transform: uppercase;
            margin: 15px 0;
            padding: 8px;
            background-color: #f0f0f0;
            border: 1px solid #000;
        }
        .section-title {
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            background: #e4e4e4;
            border: 1px solid #000;
            border-bottom: none;
            padding: 4px 8px;
            margin: 10px 0 0 0;
        }
        .info-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }
        .info-table th, .info-table td {
            border: 1px solid #000;
            padding: 6px 8px;
            text-align: left;
            vertical-align: middle;
        }
        .info-table th {
            width: 35%;
            background-color: #fafafa;
            font-size: 10px;
            font-weight: bold;
        }
        .signature-table {
            width: 100%;
            margin-top: 25px;
            page-break-inside: avoid;
        }
        .signature-table td {
            width: 50%;
            text-align: center;
            vertical-align: top;
        }
        .signature-box {
            border: 1px dotted #000;
            height: 70px;
            margin: 10px 30px;
        }
        .footer {
            margin-top: 20px;
            text-align: center;
            font-size: 9px;
            color: #555;
            border-top: 1px solid #ddd;
            padding-top: 5px;
        }
        .declaration {
            margin-top: 20px;
            font-size: 11px;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="page">
        <table class="header-table" cellspacing="0" cellpadding="0">
            <tr>
                <td class="header-left">
                    <p class="republic">République Algérienne Démocratique et Populaire</p>
                    <p class="ministry">Ministère de la Santé</p>
                    <p class="hospital">Centre Hospitalo-Universitaire de Tlemcen</p>
                    <p class="sub-direction">Direction des Ressources Humaines</p>
                    <p class="sub-direction">Sous-direction du Personnel</p>
                </td>
                <td class="header-right">
                    <div class="admin-box">
                        <div class="admin-box-title">Cadre réservé à l'administration</div>
                        <p style="margin: 5px 0; font-size: 12px; font-weight: bold;">N° Dossier : {{ $submission->id }}</p>
                        <img src="data:image/svg+xml;base64,{{ $qrCode }}" alt="QR Code" style="height: 60px; margin: 5px 0;">
                        <p style="margin: 0; font-size: 8px;">Scan de contrôle</p>
                        <p style="margin: 3px 0 0 0; font-size: 7px; color: #555; word-break: break-all;">{{ $qrUrl }}</p>
                    </div>
                </td>
            </tr>
        </table>

        <div class="doc-title">
            Formulaire d'Inscription<br>
            <span style="font-size: 13px;">{{ $submission->campaign->title ?? 'Concours médical' }}</span>
        </div>

        <div class="section-title">Informations Générales</div>
        <table class="info-table" cellspacing="0" cellpadding="0">
            <tr>
                <th>Candidat</th>
                <td>{{ $submission->user->name ?? 'Non défini' }}</td>
            </tr>
            <tr>
                <th>Adresse Email</th>
                <td>{{ $submission->user->email ?? 'Non définie' }}</td>
            </tr>
            <tr>
                <th>Date de soumission</th>
                <td>{{ optional($submission->submitted_at)->format('d/m/Y H:i') ?? 'Non définie' }}</td>
            </tr>
            <tr>
                <th>Période du concours</th>
                <td>
                    Du {{ optional($submission->campaign?->starts_at)->format('d/m/Y') ?? '...' }} 
                    au {{ optional($submission->campaign?->ends_at)->format('d/m/Y') ?? '...' }}
                </td>
            </tr>
        </table>

        @foreach ($groupedAnswers as $stepTitle => $answers)
            <div class="section-title">{{ $stepTitle }}</div>
            <table class="info-table" cellspacing="0" cellpadding="0">
                @foreach ($answers as $answer)
                    @php
                        $rawValue = $answer->value['value'] ?? null;
                        $displayValue = 'Aucune valeur';

                        if (($answer->field?->type ?? null) === 'file') {
                            $displayValue = $answer->value['original_name'] ?? 'Fichier téléversé';
                        } elseif (is_array($rawValue)) {
                            $displayValue = implode(', ', $rawValue);
                        } elseif (is_string($rawValue) || is_numeric($rawValue)) {
                            $displayValue = (string) $rawValue;
                        }
                    @endphp
                    <tr>
                        <th>{{ $answer->field?->label ?? 'Champ inconnu' }}</th>
                        <td>{{ $displayValue }}</td>
                    </tr>
                @endforeach
            </table>
        @endforeach

        <div class="declaration">
            Je soussigné(e), certifie sur l'honneur l'exactitude des renseignements portés sur ce document.
        </div>

        <table class="signature-table" cellspacing="0" cellpadding="0">
            <tr>
                <td>
                    <strong>Le Candidat</strong><br>
                    <span style="font-size: 9px; color: #555;">(Lu et approuvé)</span>
                    <div class="signature-box"></div>
                </td>
                <td>
                    <strong>L'Administration</strong><br>
                    <span style="font-size: 9px; color: #555;">(Cachet et signature)</span>
                    <div class="signature-box"></div>
                </td>
            </tr>
        </table>
        
        <div class="footer">
            Document généré électroniquement par le système d'information du CHU le {{ now()->format('d/m/Y à H:i') }}.
        </div>
    </div>
</body>
</html>