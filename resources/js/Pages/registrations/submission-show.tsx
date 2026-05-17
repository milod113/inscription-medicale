import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

type Submission = {
    id: number;
    status: string;
    current_step_index?: number;
    submitted_at?: string | null;
    last_saved_at?: string | null;
    reviewed_at?: string | null;
    review_comment?: string | null;
    correction_requested_at?: string | null;
    campaign: {
        id: number;
        title: string;
        slug: string;
        status: string;
        starts_at?: string | null;
        ends_at?: string | null;
    } | null;
    reviewer: {
        id: number;
        name: string;
    } | null;
    review_stats: {
        missing: number;
        incorrect: number;
        completed_by_agent: number;
    };
    answers: Array<{
        id: number;
        value: Record<string, unknown> | null;
        field: {
            id: number;
            label: string;
            key: string;
            type: string;
            required: boolean;
            step_title?: string | null;
            step_order?: number | null;
        } | null;
        review: {
            status: string;
            comment?: string | null;
        } | null;
    }>;
};

type StepGroup = {
    id: string;
    order: number;
    label: string;
    answers: Submission['answers'];
};

const statusMap: Record<string, { label: string; badge: string }> = {
    draft: { label: 'Brouillon', badge: 'bg-slate-200 text-slate-700' },
    submitted: { label: 'Soumise', badge: 'bg-sky-100 text-sky-700' },
    under_review: { label: 'En revue', badge: 'bg-amber-100 text-amber-700' },
    needs_correction: {
        label: 'Correction demandee',
        badge: 'bg-orange-100 text-orange-700',
    },
    validated: { label: 'Validee', badge: 'bg-emerald-100 text-emerald-700' },
    rejected: { label: 'Rejetee', badge: 'bg-rose-100 text-rose-700' },
};

const reviewStatusMap: Record<string, { label: string; badge: string }> = {
    ok: { label: 'Conforme', badge: 'bg-emerald-100 text-emerald-700' },
    missing: { label: 'Champ manquant', badge: 'bg-orange-100 text-orange-700' },
    incorrect: { label: 'A corriger', badge: 'bg-rose-100 text-rose-700' },
    completed_by_agent: {
        label: 'Complete par admin',
        badge: 'bg-cyan-100 text-cyan-700',
    },
};

function formatDate(value?: string | null) {
    if (!value) {
        return 'Non definie';
    }

    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

function renderAnswerValue(answer: Submission['answers'][number]) {
    if (!answer.value) {
        return 'Aucune valeur';
    }

    if (answer.field?.type === 'file') {
        const originalName = answer.value.original_name;
        if (typeof originalName === 'string') {
            return originalName;
        }
    }

    const value = answer.value.value;

    if (Array.isArray(value)) {
        return value.join(', ');
    }

    if (typeof value === 'string' || typeof value === 'number') {
        return String(value);
    }

    return 'Valeur non lisible';
}

function hasAnswerValue(answer: Submission['answers'][number]) {
    if (!answer.value) {
        return false;
    }

    if (answer.field?.type === 'file') {
        return typeof answer.value.path === 'string' && answer.value.path.length > 0;
    }

    const value = answer.value.value;

    if (Array.isArray(value)) {
        return value.length > 0;
    }

    if (typeof value === 'string') {
        return value.trim().length > 0;
    }

    return value !== null && value !== undefined;
}

function buildProgressSteps(answers: Submission['answers']): StepGroup[] {
    const grouped = new Map<string, StepGroup>();

    answers.forEach((answer) => {
        const label = answer.field?.step_title || 'Informations';
        const order = answer.field?.step_order ?? 9999;
        const key = `${order}-${label}`;

        if (!grouped.has(key)) {
            grouped.set(key, {
                id: key,
                order,
                label,
                answers: [],
            });
        }

        grouped.get(key)?.answers.push(answer);
    });

    return Array.from(grouped.values()).sort((a, b) => a.order - b.order);
}

function getStepStatus(stepAnswers: Submission['answers'][]): 'completed' | 'current' | 'pending' {
    if (stepAnswers.length === 0) {
        return 'pending';
    }

    const hasIssues = stepAnswers.some(
        (answer) => answer.review?.status === 'missing' || answer.review?.status === 'incorrect'
    );

    if (hasIssues) {
        return 'current';
    }

    const requiredAnswers = stepAnswers.filter((answer) => answer.field?.required);
    const answersToCheck = requiredAnswers.length > 0 ? requiredAnswers : stepAnswers;

    const allFilledOrValidated = answersToCheck.every(
        (answer) =>
            answer.review?.status === 'ok' ||
            answer.review?.status === 'completed_by_agent' ||
            hasAnswerValue(answer)
    );

    return allFilledOrValidated ? 'completed' : 'pending';
}

function StepIcon({ status }: { status: 'completed' | 'current' | 'pending' }) {
    if (status === 'completed') {
        return (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500">
                <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
            </div>
        );
    }

    if (status === 'current') {
        return (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 ring-4 ring-amber-100">
                <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01" />
                </svg>
            </div>
        );
    }

    return (
        <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-300 bg-white">
            <div className="h-2 w-2 rounded-full bg-slate-300" />
        </div>
    );
}

function ProgressStepper({ submission }: { submission: Submission }) {
    const [expandedStep, setExpandedStep] = useState<string | null>(null);
    const progressSteps = buildProgressSteps(submission.answers);
    const completedSteps = progressSteps.filter((step) => getStepStatus(step.answers) === 'completed').length;
    const totalSteps = progressSteps.length;
    const progressPercentage = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

    return (
        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
            <div className="mb-6">
                <h2 className="text-xl font-bold text-slate-950">Progression du formulaire</h2>
                <p className="mt-1 text-sm text-slate-500">
                    {completedSteps} sur {totalSteps} etapes completees
                </p>

                <div className="mt-4 h-2.5 w-full rounded-full bg-slate-200">
                    <div
                        className="h-2.5 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-600 transition-all duration-500"
                        style={{ width: `${progressPercentage}%` }}
                    />
                </div>
            </div>

            <nav className="space-y-3">
                {progressSteps.map((step, index) => {
                    const status = getStepStatus(step.answers);
                    const isExpanded = expandedStep === step.id;
                    const issueCount = step.answers.filter(
                        (answer) =>
                            answer.review?.status === 'missing' || answer.review?.status === 'incorrect'
                    ).length;

                    return (
                        <div key={step.id}>
                            <button
                                onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                                className="w-full"
                            >
                                <div className="flex items-center gap-4">
                                    <StepIcon status={status} />

                                    {index < progressSteps.length - 1 && (
                                        <div className="absolute left-4 ml-4 mt-12 h-8 w-0.5 bg-slate-200" />
                                    )}

                                    <div className="flex-1 text-left">
                                        <div className="flex items-center justify-between">
                                            <p
                                                className={`text-sm font-semibold ${
                                                    status === 'completed'
                                                        ? 'text-emerald-700'
                                                        : status === 'current'
                                                          ? 'text-amber-700'
                                                          : 'text-slate-500'
                                                }`}
                                            >
                                                {step.label}
                                            </p>

                                            {issueCount > 0 && (
                                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                                                    {issueCount} probleme{issueCount > 1 ? 's' : ''}
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-0.5 text-xs text-slate-400">
                                            {status === 'completed' && 'Completee'}
                                            {status === 'current' && 'Problemes detectes'}
                                            {status === 'pending' && 'En attente'}
                                        </p>
                                    </div>

                                    <svg
                                        className={`h-5 w-5 text-slate-400 transition-transform ${
                                            isExpanded ? 'rotate-180' : ''
                                        }`}
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </button>

                            {isExpanded && (
                                <div className="ml-12 mt-3 space-y-2">
                                    {step.answers.map((answer) => {
                                        const fieldStatus = answer.review?.status;
                                        const hasIssue =
                                            fieldStatus === 'missing' || fieldStatus === 'incorrect';

                                        return (
                                            <div
                                                key={answer.id}
                                                className={`rounded-xl border p-3 text-sm ${
                                                    hasIssue
                                                        ? 'border-orange-300 bg-orange-50'
                                                        : fieldStatus === 'ok'
                                                          ? 'border-emerald-300 bg-emerald-50'
                                                          : 'border-slate-200 bg-white'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-medium text-slate-700">
                                                        {answer.field?.label || 'Champ inconnu'}
                                                    </span>
                                                    {hasIssue && (
                                                        <span className="text-xs font-semibold text-orange-600">
                                                            {fieldStatus === 'missing' ? 'Manquant' : 'A corriger'}
                                                        </span>
                                                    )}
                                                    {fieldStatus === 'ok' && (
                                                        <span className="text-xs font-semibold text-emerald-600">
                                                            Valide
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {step.answers.length === 0 && (
                                        <p className="text-xs italic text-slate-400">
                                            Aucun champ dans cette etape
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>
        </div>
    );
}

export default function SubmissionCandidateShow({
    submission,
    canEdit,
}: {
    submission: Submission;
    canEdit: boolean;
}) {
    const progressSteps = buildProgressSteps(submission.answers);
    const status = statusMap[submission.status] ?? {
        label: submission.status,
        badge: 'bg-slate-100 text-slate-700',
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Mon inscription #{submission.id}
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Consultez votre formulaire et les remarques laissees par l'administration.
                    </p>
                </div>
            }
        >
            <Head title={`Inscription #${submission.id}`} />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-10">
                <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                    <section className="overflow-hidden rounded-[2rem] bg-white shadow-sm">
                        <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-1" />
                        <div className="p-6">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                                <div>
                                    <Link
                                        href="/dashboard"
                                        className="inline-flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-500"
                                    >
                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                        </svg>
                                        Retour au tableau de bord
                                    </Link>

                                    <h1 className="mt-3 text-3xl font-bold text-slate-950">
                                        {submission.campaign?.title || 'Campagne indisponible'}
                                    </h1>

                                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                                        <span className="inline-flex items-center gap-1.5">
                                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            {submission.status === 'draft'
                                                ? `Derniere sauvegarde ${formatDate(submission.last_saved_at)}`
                                                : `Soumise le ${formatDate(submission.submitted_at)}`}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-3">
                                        {canEdit && submission.campaign && (
                                            <Link
                                                href={route('registrations.show', submission.campaign.slug)}
                                                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                            >
                                                {submission.status === 'draft'
                                                    ? 'Reprendre le brouillon'
                                                    : 'Corriger ma candidature'}
                                            </Link>
                                        )}
                                        <a
                                            href={route('registrations.submissions.pdf', submission.id)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                                        >
                                            Telecharger le PDF
                                        </a>
                                    </div>
                                </div>

                                <span
                                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${status.badge}`}
                                >
                                    <div
                                            className={`h-2 w-2 rounded-full ${
                                            submission.status === 'draft'
                                                ? 'bg-slate-500'
                                                : submission.status === 'validated'
                                                ? 'bg-emerald-500'
                                                : submission.status === 'rejected'
                                                  ? 'bg-rose-500'
                                                  : submission.status === 'needs_correction'
                                                    ? 'bg-orange-500'
                                                    : submission.status === 'under_review'
                                                      ? 'bg-amber-500'
                                                      : 'bg-sky-500'
                                        }`}
                                    />
                                    {status.label}
                                </span>
                            </div>
                        </div>
                    </section>

                    <section className="grid gap-5 md:grid-cols-3">
                        <div className="group rounded-[2rem] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-orange-100 p-2.5">
                                    <svg className="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Champs manquants</p>
                                    <p className="mt-1 text-3xl font-bold text-orange-600">
                                        {submission.review_stats.missing}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="group rounded-[2rem] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-rose-100 p-2.5">
                                    <svg className="h-5 w-5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Champs a corriger</p>
                                    <p className="mt-1 text-3xl font-bold text-rose-600">
                                        {submission.review_stats.incorrect}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="group rounded-[2rem] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-cyan-100 p-2.5">
                                    <svg className="h-5 w-5 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-sm text-slate-500">Completes par admin</p>
                                    <p className="mt-1 text-3xl font-bold text-cyan-600">
                                        {submission.review_stats.completed_by_agent}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                        <div className="space-y-6">
                            <ProgressStepper submission={submission} />

                            <div className="rounded-[2rem] bg-white p-6 shadow-sm">
                                <h2 className="text-xl font-bold text-slate-950">
                                    Suivi de la revue
                                </h2>

                                <div className="mt-5 space-y-4">
                                    <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 p-4">
                                        <div className="flex items-center gap-2">
                                            <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                            </svg>
                                            <p className="text-xs uppercase tracking-wide text-slate-400">
                                                Revue le
                                            </p>
                                        </div>
                                        <p className="mt-2 font-semibold text-slate-900">
                                            {formatDate(submission.reviewed_at)}
                                        </p>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {submission.reviewer?.name || 'Agent non assigne'}
                                        </p>
                                    </div>

                                    <div className="rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 p-4">
                                        <div className="flex items-center gap-2">
                                            <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                            </svg>
                                            <p className="text-xs uppercase tracking-wide text-slate-400">
                                                Commentaire global
                                            </p>
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-slate-700">
                                            {submission.review_comment ||
                                                "Aucun commentaire global n'a encore ete ajoute."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[2rem] bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-emerald-100 p-2">
                                    <svg className="h-5 w-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-950">
                                        Votre formulaire d'inscription
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Chaque champ affiche la valeur envoyee et les remarques de l'administration
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 space-y-5">
                                {progressSteps.map((step) => {
                                    const stepStatus = getStepStatus(step.answers);

                                    return (
                                        <section
                                            key={step.id}
                                            className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
                                                        Etape
                                                    </p>
                                                    <h3 className="mt-1 text-lg font-bold text-slate-950">
                                                        {step.label}
                                                    </h3>
                                                </div>

                                                <span
                                                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                                                        stepStatus === 'completed'
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : stepStatus === 'current'
                                                              ? 'bg-amber-100 text-amber-700'
                                                              : 'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {stepStatus === 'completed' && 'Completee'}
                                                    {stepStatus === 'current' && 'Problemes detectes'}
                                                    {stepStatus === 'pending' && 'En attente'}
                                                </span>
                                            </div>

                                            <div className="mt-4 space-y-4">
                                                {step.answers.map((answer) => {
                                                    const review = answer.review
                                                        ? reviewStatusMap[answer.review.status] ?? {
                                                              label: answer.review.status,
                                                              badge: 'bg-slate-100 text-slate-700',
                                                          }
                                                        : null;

                                                    return (
                                                        <div
                                                            key={answer.id}
                                                            className="group rounded-3xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-200 hover:shadow-sm"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="font-semibold text-slate-900">
                                                                    {answer.field?.label || 'Champ inconnu'}
                                                                </p>
                                                                {answer.field?.required && (
                                                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">
                                                                        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                                                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                                        </svg>
                                                                        Obligatoire
                                                                    </span>
                                                                )}
                                                                {review && (
                                                                    <span
                                                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${review.badge}`}
                                                                    >
                                                                        {review.label}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                                                                <span className="font-mono">
                                                                    {answer.field?.key || 'key_indisponible'}
                                                                </span>
                                                                <span>•</span>
                                                                <span>
                                                                    {answer.field?.type || 'type_indisponible'}
                                                                </span>
                                                            </div>

                                                            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 shadow-sm">
                                                                {renderAnswerValue(answer)}
                                                            </div>

                                                            {answer.review?.comment && (
                                                                <div className="mt-3 flex gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3">
                                                                    <svg className="mt-0.5 h-4 w-4 flex-shrink-0 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                    </svg>
                                                                    <p className="text-sm text-orange-900">
                                                                        {answer.review.comment}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </section>
                                    );
                                })}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
