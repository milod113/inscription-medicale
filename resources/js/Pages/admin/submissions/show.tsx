import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';

type FieldReview = {
    status: string;
    comment?: string | null;
};

type Submission = {
    id: number;
    status: string;
    submitted_at?: string | null;
    reviewed_at?: string | null;
    review_comment?: string | null;
    campaign: {
        id: number;
        title: string;
        slug: string;
        status: string;
        starts_at?: string | null;
        ends_at?: string | null;
    } | null;
    user: {
        id: number;
        name: string;
        email: string;
    } | null;
    reviewer: {
        id: number;
        name: string;
    } | null;
    answers: Array<{
        id: number;
        value: Record<string, unknown> | null;
        field: {
            id: number;
            label: string;
            step_title?: string | null;
            step_order?: number | null;
            key: string;
            type: string;
            required: boolean;
        } | null;
        review: FieldReview | null;
    }>;
};

const statusMap: Record<string, { label: string; badge: string; gradient: string; icon: string }> = {
    submitted: {
        label: 'Soumise',
        badge: 'border-sky-200/60 bg-sky-50/80 text-sky-700 backdrop-blur-sm',
        gradient: 'from-sky-500 to-blue-500',
        icon: '📨',
    },
    under_review: {
        label: 'En revue',
        badge: 'border-amber-200/60 bg-amber-50/80 text-amber-700 backdrop-blur-sm',
        gradient: 'from-amber-500 to-orange-500',
        icon: '🔍',
    },
    needs_correction: {
        label: 'Correction demandée',
        badge: 'border-orange-200/60 bg-orange-50/80 text-orange-700 backdrop-blur-sm',
        gradient: 'from-orange-500 to-red-500',
        icon: '✏️',
    },
    validated: {
        label: 'Validée',
        badge: 'border-emerald-200/60 bg-emerald-50/80 text-emerald-700 backdrop-blur-sm',
        gradient: 'from-emerald-500 to-teal-500',
        icon: '✅',
    },
    rejected: {
        label: 'Rejetée',
        badge: 'border-rose-200/60 bg-rose-50/80 text-rose-700 backdrop-blur-sm',
        gradient: 'from-rose-500 to-pink-500',
        icon: '❌',
    },
};

const fieldReviewStatusMap: Record<string, { label: string; badge: string; icon: string }> = {
    ok: {
        label: 'Conforme',
        badge: 'border-emerald-200/60 bg-emerald-50/80 text-emerald-700',
        icon: '✅',
    },
    missing: {
        label: 'Manquant',
        badge: 'border-rose-200/60 bg-rose-50/80 text-rose-700',
        icon: '❌',
    },
    incorrect: {
        label: 'Incorrect',
        badge: 'border-orange-200/60 bg-orange-50/80 text-orange-700',
        icon: '⚠️',
    },
    completed_by_agent: {
        label: 'Complété par agent',
        badge: 'border-cyan-200/60 bg-cyan-50/80 text-cyan-700',
        icon: '✏️',
    },
};

const panelClass =
    'rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-sm shadow-xl shadow-slate-200/40 transition-all duration-300 hover:shadow-2xl dark:border-white/10 dark:bg-slate-900/85 dark:shadow-slate-950/30';

const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2.5 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-400/10 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-800';

const labelClass = 'block text-sm font-semibold text-slate-700 dark:text-slate-200';

function formatDate(value?: string | null) {
    if (!value) return 'Non définie';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Non définie';
    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

function renderAnswerValue(answer: Submission['answers'][number]) {
    if (!answer.value) return 'Aucune valeur';
    if (answer.field?.type === 'file') {
        const originalName = answer.value.original_name;
        if (typeof originalName === 'string') return originalName;
    }
    const value = answer.value.value;
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'string' || typeof value === 'number') return String(value);
    return 'Valeur non lisible';
}

function getStatus(statusValue: string) {
    return statusMap[statusValue] ?? {
        label: statusValue,
        badge: 'border-slate-200/60 bg-slate-50/80 text-slate-700',
        gradient: 'from-slate-500 to-gray-500',
        icon: '📋',
    };
}

function getFieldReviewStatus(statusValue: string) {
    return fieldReviewStatusMap[statusValue] ?? {
        label: statusValue,
        badge: 'border-slate-200/60 bg-slate-50/80 text-slate-700',
        icon: '📝',
    };
}

export default function SubmissionShow({
    submission,
    statusOptions,
    isReadOnly,
    canReopen,
    downloadUrl,
    fieldReviewStatusOptions,
}: {
    submission: Submission;
    statusOptions: string[];
    isReadOnly: boolean;
    canReopen: boolean;
    downloadUrl: string;
    fieldReviewStatusOptions: string[];
}) {
    const reviewableAnswers = submission.answers.filter((answer) => answer.field);
    const groupedAnswers = reviewableAnswers.reduce(
        (groups, answer, index) => {
            const stepTitle = answer.field?.step_title || 'Sans étape';
            const stepOrder = answer.field?.step_order ?? 9999;
            const existingGroup = groups.find((group) => group.title === stepTitle);

            if (existingGroup) {
                existingGroup.items.push({ answer, index });
                return groups;
            }

            groups.push({
                title: stepTitle,
                order: stepOrder,
                items: [{ answer, index }],
            });

            return groups;
        },
        [] as Array<{
            title: string;
            order: number;
            items: Array<{
                answer: Submission['answers'][number];
                index: number;
            }>;
        }>,
    ).sort((a, b) => a.order - b.order);
    
    const [collapsedSteps, setCollapsedSteps] = useState<Record<string, boolean>>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const form = useForm({
        status: submission.status,
        review_comment: submission.review_comment || '',
        field_reviews: reviewableAnswers.map((answer) => ({
            form_field_id: answer.field!.id,
            status: answer.review?.status || '',
            comment: answer.review?.comment || '',
        })),
    });

    const saveReview = (nextStatus?: string) => {
        if (isReadOnly) return;

        router.put(
            `/admin/submissions/${submission.id}`,
            {
                ...form.data,
                status: nextStatus || form.data.status,
            },
            {
                preserveScroll: true,
            },
        );
    };

    const reopenSubmission = () => {
        router.post(`/admin/submissions/${submission.id}/reopen`, {}, {
            preserveScroll: true,
        });
    };

    const updateFieldReview = (index: number, key: 'status' | 'comment', value: string) => {
        const nextReviews = [...form.data.field_reviews];
        nextReviews[index] = {
            ...nextReviews[index],
            [key]: value,
        };
        form.setData('field_reviews', nextReviews);
    };

    const status = getStatus(submission.status);
    const reviewSummary = {
        total: reviewableAnswers.length,
        reviewed: form.data.field_reviews.filter((review) => review.status).length,
        conform: form.data.field_reviews.filter((review) => review.status === 'ok').length,
        issues: form.data.field_reviews.filter(
            (review) => review.status && review.status !== 'ok',
        ).length,
    };

    const filteredAnswers = reviewableAnswers.filter((_, index) => {
        if (filterStatus === 'all') return true;
        if (filterStatus === 'reviewed') return form.data.field_reviews[index]?.status;
        if (filterStatus === 'pending') return !form.data.field_reviews[index]?.status;
        return form.data.field_reviews[index]?.status === filterStatus;
    });

    const toggleStep = (stepKey: string) => {
        setCollapsedSteps((current) => ({
            ...current,
            [stepKey]: !current[stepKey],
        }));
    };

    return (
        <AdminLayout
            title={`Dossier de ${submission.user?.name || 'Candidat inconnu'}`}
            heading={`Dossier de ${submission.user?.name || 'Candidat inconnu'}`}
            description="Consultez les informations soumises par le candidat et faites avancer le workflow de validation."
        >
            <div className="space-y-8">
                {/* Hero Section avec effet glassmorphisme */}
                <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-blue-500/10 p-8 backdrop-blur-sm dark:border-white/10 dark:from-emerald-500/15 dark:via-cyan-500/10 dark:to-blue-500/10">
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-transparent dark:from-emerald-500/10" />
                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-2xl font-bold text-white shadow-lg">
                                #{submission.id}
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                                    {submission.user?.name || `Dossier #${submission.id}`}
                                </h1>
                                <div className="mt-2 flex items-center gap-3">
                                    <span
                                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${status.badge}`}
                                    >
                                        <div className={`h-2 w-2 rounded-full bg-gradient-to-r ${status.gradient} animate-pulse`} />
                                        {status.label}
                                    </span>
                                    {submission.reviewer && (
                                        <span className="text-sm text-slate-500 dark:text-slate-300">
                                            Revu par {submission.reviewer.name}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/admin/submissions"
                            className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-5 py-2.5 text-sm font-semibold text-slate-700 backdrop-blur-sm transition-all hover:border-slate-300 hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-800"
                        >
                            <span className="transition-transform group-hover:-translate-x-1">←</span>
                            Retour aux inscriptions
                        </Link>
                        <div className="flex flex-wrap gap-3">
                            <a
                                href={downloadUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-5 py-2.5 text-sm font-semibold text-slate-700 backdrop-blur-sm transition-all hover:border-slate-300 hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-slate-800"
                            >
                                PDF complet
                            </a>
                            {canReopen && (
                                <button
                                    type="button"
                                    onClick={reopenSubmission}
                                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-400"
                                >
                                    Réouvrir le dossier
                                </button>
                            )}
                        </div>
                    </div>
                </section>

                {isReadOnly && (
                    <section className="rounded-2xl border border-amber-200/80 bg-amber-50/90 p-5 text-sm font-medium text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                        Ce dossier est en lecture seule car il est
                        {' '}
                        {submission.status === 'validated' ? 'validé' : 'rejeté'}.
                        {canReopen && ' Vous pouvez le réouvrir avec le bouton dédié.'}
                    </section>
                )}

                {/* Stats Cards avec animations */}
                <section className="grid gap-4 md:grid-cols-4">
                    {[
                        { icon: '📊', label: 'Total champs', value: reviewSummary.total, color: 'from-slate-500 to-gray-500' },
                        { icon: '✅', label: 'Conformes', value: reviewSummary.conform, color: 'from-emerald-500 to-teal-500' },
                        { icon: '⚠️', label: 'Problèmes', value: reviewSummary.issues, color: 'from-rose-500 to-pink-500' },
                        { icon: '📝', label: 'Révisés', value: reviewSummary.reviewed, color: 'from-amber-500 to-orange-500' },
                    ].map((stat, idx) => (
                        <div
                            key={idx}
                            className="group relative overflow-hidden rounded-xl border border-slate-200/80 bg-white/80 p-5 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-2xl dark:border-white/10 dark:bg-slate-900/80"
                        >
                            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 transition-opacity duration-300 group-hover:opacity-5`} />
                            <span className="relative text-3xl">{stat.icon}</span>
                            <p className="relative mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                {stat.label}
                            </p>
                            <p className="relative mt-1 text-4xl font-bold text-slate-900 dark:text-white">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </section>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
                    <div className="space-y-6">

                        {/* Réponses du formulaire avec recherche et filtres */}
                        <section className={panelClass}>
                            <div className="border-b border-slate-200/80 p-6">
                                <div className="mb-4 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 text-white shadow-lg">
                                        📝
                                    </div>
                                    <div className="flex-1">
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                            Réponses du formulaire
                                        </h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-300">
                                            Vérification détaillée des champs
                                        </p>
                                    </div>
                                </div>

                                {/* Barre de recherche et filtres */}
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            placeholder="🔍 Rechercher un champ..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 bg-white/50 px-4 py-2 pl-9 text-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 dark:border-white/10 dark:bg-slate-800/80 dark:text-white"
                                        />
                                    </div>
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="rounded-xl border border-slate-200 bg-white/50 px-4 py-2 text-sm focus:border-emerald-400 focus:outline-none dark:border-white/10 dark:bg-slate-800/80 dark:text-white"
                                    >
                                        <option value="all">Tous les champs</option>
                                        <option value="reviewed">Révisés</option>
                                        <option value="pending">En attente</option>
                                        <option value="ok">Conformes</option>
                                        <option value="missing">Manquants</option>
                                        <option value="incorrect">Incorrects</option>
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-4 p-6">
                                {reviewableAnswers.length === 0 ? (
                                    <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-12 text-center">
                                        <span className="text-5xl">📭</span>
                                        <p className="mt-4 font-semibold text-slate-900">
                                            Aucune réponse
                                        </p>
                                        <p className="mt-2 text-sm text-slate-500">
                                            Le candidat n'a pas encore soumis de réponses.
                                        </p>
                                    </div>
                                ) : (
                                    groupedAnswers.map((group, groupIndex) => {
                                        const filteredItems = group.items.filter(({ answer }) =>
                                            answer.field?.label.toLowerCase().includes(searchTerm.toLowerCase())
                                        );
                                        if (filteredItems.length === 0) return null;
                                        
                                        return (
                                            <div
                                                key={`${group.title}-${group.order}`}
                                                className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/50 backdrop-blur-sm transition-all duration-300"
                                            >
                                                <button
                                                    onClick={() => toggleStep(`${group.title}-${group.order}`)}
                                                    className="flex w-full items-center justify-between border-b border-slate-200/80 bg-gradient-to-r from-slate-50 to-white p-4 transition-colors hover:bg-slate-50/80"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 text-xs font-bold text-white shadow-md">
                                                            {groupIndex + 1}
                                                        </div>
                                                        <div className="text-left">
                                                            <h3 className="font-bold text-slate-900">
                                                                {group.title}
                                                            </h3>
                                                            <p className="text-xs text-slate-500">
                                                                {filteredItems.length} champ{filteredItems.length > 1 ? 's' : ''}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="text-2xl text-slate-400 transition-transform duration-300">
                                                        {collapsedSteps[`${group.title}-${group.order}`] ? '▼' : '▲'}
                                                    </span>
                                                </button>

                                                {!collapsedSteps[`${group.title}-${group.order}`] && (
                                                    <div className="space-y-3 p-4">
                                                        {filteredItems.map(({ answer, index }) => {
                                                            const selectedStatus = form.data.field_reviews[index]?.status || '';
                                                            const currentStatus = selectedStatus ? getFieldReviewStatus(selectedStatus) : null;

                                                            return (
                                                                <div
                                                                    key={answer.id}
                                                                    className="group rounded-xl border border-slate-200/60 bg-white p-4 transition-all duration-300 hover:shadow-lg"
                                                                >
                                                                    <div className="grid gap-4 lg:grid-cols-2">
                                                                        {/* Réponse */}
                                                                        <div>
                                                                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                                                                <p className="font-semibold text-slate-900">
                                                                                    {answer.field?.label || 'Champ inconnu'}
                                                                                </p>
                                                                                {answer.field?.required && (
                                                                                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                                                                                        <span className="text-[10px]">●</span>
                                                                                        Obligatoire
                                                                                    </span>
                                                                                )}
                                                                                {currentStatus && (
                                                                                    <span
                                                                                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${currentStatus.badge}`}
                                                                                    >
                                                                                        <span>{currentStatus.icon}</span>
                                                                                        {currentStatus.label}
                                                                                    </span>
                                                                                )}
                                                                            </div>

                                                                            <p className="mb-2 text-xs font-mono text-slate-400">
                                                                                {answer.field?.key || 'key_indisponible'}
                                                                            </p>

                                                                            <div className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-sm text-slate-700">
                                                                                {renderAnswerValue(answer)}
                                                                            </div>
                                                                        </div>

                                                                        {/* Décision de revue */}
                                                                        <div className="rounded-lg border border-slate-200/60 bg-gradient-to-br from-slate-50 to-white p-3">
                                                                            <p className="mb-3 text-sm font-bold text-slate-900">
                                                                                Décision de revue
                                                                            </p>

                                                                            <div className="grid grid-cols-2 gap-2">
                                                                                {fieldReviewStatusOptions.map((option) => {
                                                                                    const item = getFieldReviewStatus(option);
                                                                                    const isActive = selectedStatus === option;

                                                                                    return (
                                                                                        <button
                                                                                            type="button"
                                                                                            key={option}
                                                                                            onClick={() => updateFieldReview(index, 'status', option)}
                                                                                            disabled={isReadOnly}
                                                                                            className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${isActive
                                                                                                    ? item.badge + ' ring-2 ring-offset-1'
                                                                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                                                                                                } ${isReadOnly ? 'cursor-not-allowed opacity-60' : ''}`}
                                                                                        >
                                                                                            <span>{item.icon}</span>
                                                                                            {item.label}
                                                                                        </button>
                                                                                    );
                                                                                })}
                                                                            </div>

                                                                            <div className="mt-3">
                                                                                <label className="mb-1 block text-xs font-semibold text-slate-600">
                                                                                    Remarque
                                                                                </label>
                                                                                <textarea
                                                                                    value={form.data.field_reviews[index]?.comment || ''}
                                                                                    onChange={(e) => updateFieldReview(index, 'comment', e.target.value)}
                                                                                    disabled={isReadOnly}
                                                                                    rows={2}
                                                                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs transition-all focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/20"
                                                                                    placeholder="Commentaire spécifique à ce champ..."
                                                                                />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-6">
                        {/* Pilotage de la revue */}
                        <section className={`${panelClass} sticky top-6`}>
                            <div className="border-b border-slate-200/80 p-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg">
                                        🚀
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                            Pilotage de la revue
                                        </h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-300">
                                            Finalisez le dossier
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5 p-6">
                                <div>
                                    <label className={labelClass}>Commentaire global</label>
                                    <textarea
                                        value={form.data.review_comment}
                                        onChange={(e) => form.setData('review_comment', e.target.value)}
                                        disabled={isReadOnly}
                                        rows={4}
                                        className={`${inputClass} mt-1.5`}
                                        placeholder="Exemple : dossier complet, merci de corriger la date de naissance..."
                                    />
                                </div>

                                    <div className="rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 p-4 dark:from-emerald-500/10 dark:to-teal-500/10">
                                    <div className="mb-2 flex items-center justify-between">
                                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Progression de la revue
                                        </span>
                                        <span className="text-sm font-bold text-emerald-600">
                                            {reviewSummary.reviewed}/{reviewSummary.total}
                                        </span>
                                    </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-emerald-200 dark:bg-slate-700">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500"
                                            style={{
                                                width: `${reviewSummary.total > 0
                                                        ? (reviewSummary.reviewed / reviewSummary.total) * 100
                                                        : 0
                                                    }%`,
                                            }}
                                        />
                                    </div>
                                    {reviewSummary.issues > 0 && (
                                        <p className="mt-2 text-xs text-amber-600">
                                            ⚠️ {reviewSummary.issues} champ(s) avec problème
                                        </p>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => saveReview()}
                                    disabled={form.processing || isReadOnly}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span>💾</span>
                                    {form.processing ? 'Enregistrement...' : 'Enregistrer toutes les remarques'}
                                </button>

                                <div className="border-t border-slate-200/60 pt-5">
                                        <h3 className="mb-3 text-sm font-bold text-slate-800 dark:text-white">
                                        Changer le statut du dossier
                                    </h3>
                                    <div className="grid gap-2">
                                        {statusOptions.map((option) => {
                                            const item = getStatus(option);
                                            const isCurrent = option === submission.status;

                                            return (
                                                <button
                                                    type="button"
                                                    key={option}
                                                    onClick={() => saveReview(option)}
                                                    disabled={form.processing || isCurrent || isReadOnly}
                                                    className={`group flex items-center justify-between rounded-xl border px-4 py-3 transition-all ${isCurrent
                                                            ? 'border-emerald-200 bg-emerald-50 shadow-md'
                                                            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
                                                        } disabled:cursor-not-allowed disabled:opacity-60`}
                                                >
                                                    <span className="flex items-center gap-2">
                                                        <span className="text-xl">{item.icon}</span>
                                                        <span className="font-semibold text-slate-900">
                                                            {item.label}
                                                        </span>
                                                        {isCurrent && (
                                                            <span className="text-xs font-medium text-emerald-600">
                                                                (actuel)
                                                            </span>
                                                        )}
                                                    </span>
                                                    <div className={`h-8 w-8 rounded-full bg-gradient-to-r ${item.gradient} opacity-0 transition-opacity group-hover:opacity-100`} />
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Tips section */}
                        <section className={panelClass}>
                            <div className="p-6">
                                <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg">
                                        💡
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900">Méthode rapide</h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            Toute la vérification se fait dans la carte de chaque champ. 
                                            Utilisez les filtres pour trouver rapidement les champs en attente.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
