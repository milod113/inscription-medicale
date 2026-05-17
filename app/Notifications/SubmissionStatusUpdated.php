<?php

namespace App\Notifications;

use App\Models\RegistrationSubmission;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SubmissionStatusUpdated extends Notification
{
    use Queueable;

    public function __construct(
        public RegistrationSubmission $submission
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $campaignTitle = $this->submission->campaign?->title ?? 'votre campagne';
        $institutionSignature = "Sous-direction du Personnel\nCentre Hospitalo-Universitaire de Tlemcen";

        return (new MailMessage)
            ->subject('Mise a jour du statut de votre inscription')
            ->greeting('Bonjour ' . $notifiable->name . ',')
            ->line('Le statut de votre inscription a ete mis a jour.')
            ->line('Campagne : ' . $campaignTitle)
            ->line('Nouveau statut : ' . $this->statusLabel())
            ->when(
                filled($this->submission->review_comment),
                fn (MailMessage $message) => $message->line('Commentaire : ' . $this->submission->review_comment)
            )
            ->action('Voir mes inscriptions', url('/dashboard'))
            ->line("Pour toute information complementaire, veuillez vous rapprocher de la Direction des Ressources Humaines.")
            ->salutation($institutionSignature);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'submission_id' => $this->submission->id,
            'campaign_title' => $this->submission->campaign?->title,
            'status' => $this->submission->status,
            'status_label' => $this->statusLabel(),
            'review_comment' => $this->submission->review_comment,
            'reviewed_at' => optional($this->submission->reviewed_at)?->toIso8601String(),
        ];
    }

    private function statusLabel(): string
    {
        return match ($this->submission->status) {
            RegistrationSubmission::STATUS_SUBMITTED => 'Soumise',
            RegistrationSubmission::STATUS_UNDER_REVIEW => 'En revue',
            RegistrationSubmission::STATUS_NEEDS_CORRECTION => 'Correction demandee',
            RegistrationSubmission::STATUS_VALIDATED => 'Validee',
            RegistrationSubmission::STATUS_REJECTED => 'Rejetee',
            default => $this->submission->status,
        };
    }
}
