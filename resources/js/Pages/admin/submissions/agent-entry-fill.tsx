import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';

type AgentField = {
    answer_id: number;
    form_field_id: number;
    value: string | number | string[] | null;
    field: {
        id: number;
        label: string;
        key: string;
        type: string;
        required: boolean;
        data_source: string;
        options?: string[] | null;
        step_title?: string | null;
    };
    agent_state: {
        status: string;
        comment?: string | null;
        completed_at?: string | null;
    };
};

type Submission = {
    id: number;
    status: string;
    agent_status: string;
    submitted_at?: string | null;
    agent_note?: string | null;
    agent_completed_at?: string | null;
    campaign: {
        id: number;
        title: string;
        slug: string;
        status: string;
    } | null;
    user: {
        id: number;
        name: string;
        email: string;
    } | null;
    agent_fields: AgentField[];
};

type References = {
    services: Array<{
        id: number;
        name: string;
        prime_contagion: number;
    }>;
    corps: Array<{
        id: number;
        name: string;
    }>;
    grades: Array<{
        id: number;
        name: string;
        corps_id: number;
        corps_name?: string | null;
    }>;
};

const fieldStatusLabels: Record<string, string> = {
    pending: 'En attente',
    in_progress: 'En cours',
    completed: 'Complete',
    blocked: 'Bloque',
    not_applicable: 'Non applicable',
};

const fieldStatusTone: Record<string, string> = {
    pending:
        'border-slate-200 bg-slate-50 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200',
    in_progress:
        'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-200',
    completed:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200',
    blocked:
        'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200',
    not_applicable:
        'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200',
};

function formatDate(value?: string | null) {
    if (!value) return 'Non definie';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return 'Non definie';

    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(date);
}

function normalizeInitialValue(value: AgentField['value'], type: string) {
    if (type === 'checkbox') {
        return Array.isArray(value) ? value : [];
    }

    if (value === null || value === undefined) {
        return '';
    }

    return String(value);
}

export default function AgentEntryFill({
    submission,
    references,
    agentFieldStatusOptions,
    isReadOnly,
}: {
    submission: Submission;
    references: References;
    agentFieldStatusOptions: string[];
    isReadOnly: boolean;
}) {
    const [saving, setSaving] = useState(false);
    const [agentNote, setAgentNote] = useState(submission.agent_note ?? '');
    const [values, setValues] = useState<Record<number, string | string[]>>(() =>
        Object.fromEntries(
            submission.agent_fields.map((field) => [
                field.form_field_id,
                normalizeInitialValue(field.value, field.field.type),
            ]),
        ),
    );
    const [fieldStates, setFieldStates] = useState<
        Record<number, { status: string; comment: string }>
    >(() =>
        Object.fromEntries(
            submission.agent_fields.map((field) => [
                field.form_field_id,
                {
                    status: field.agent_state.status,
                    comment: field.agent_state.comment ?? '',
                },
            ]),
        ),
    );

    const requiredRemaining = useMemo(
        () =>
            submission.agent_fields.filter(
                (field) =>
                    field.field.required &&
                    fieldStates[field.form_field_id]?.status !== 'completed',
            ).length,
        [fieldStates, submission.agent_fields],
    );

    const completedCount = useMemo(
        () =>
            submission.agent_fields.filter(
                (field) => fieldStates[field.form_field_id]?.status === 'completed',
            ).length,
        [fieldStates, submission.agent_fields],
    );

    const blockedCount = useMemo(
        () =>
            submission.agent_fields.filter(
                (field) => fieldStates[field.form_field_id]?.status === 'blocked',
            ).length,
        [fieldStates, submission.agent_fields],
    );

    const progress = submission.agent_fields.length
        ? Math.round((completedCount / submission.agent_fields.length) * 100)
        : 0;

    const updateValue = (fieldId: number, value: string | string[]) => {
        const field = submission.agent_fields.find((item) => item.form_field_id === fieldId);

        setValues((current) => {
            const next = {
                ...current,
                [fieldId]: value,
            };

            if (field?.field.data_source === 'services' || field?.field.key === 'service_id') {
                const selectedService = references.services.find(
                    (service) => String(service.id) === String(value),
                );
                const primeField = submission.agent_fields.find(
                    (item) => item.field.key === 'prime_contagion',
                );

                if (selectedService && primeField) {
                    next[primeField.form_field_id] = String(selectedService.prime_contagion);
                }
            }

            return next;
        });
    };

    const updateFieldState = (
        fieldId: number,
        nextState: Partial<{ status: string; comment: string }>,
    ) => {
        setFieldStates((current) => ({
            ...current,
            [fieldId]: {
                ...current[fieldId],
                ...nextState,
            },
        }));
    };

    const getSelectOptions = (field: AgentField['field']) => {
        if (field.data_source === 'services') {
            return {
                placeholder: 'Choisir un service',
                options: references.services.map((service) => ({
                    value: String(service.id),
                    label: service.name,
                })),
            };
        }

        if (field.data_source === 'grades') {
            return {
                placeholder: 'Choisir un grade',
                options: references.grades.map((grade) => ({
                    value: String(grade.id),
                    label: grade.name,
                })),
            };
        }

        if (field.data_source === 'corps') {
            return {
                placeholder: 'Choisir un corps',
                options: references.corps.map((corps) => ({
                    value: String(corps.id),
                    label: corps.name,
                })),
            };
        }

        return {
            placeholder: 'Choisir une option',
            options: (field.options ?? []).map((option) => ({
                value: option,
                label: option,
            })),
        };
    };

    const save = (complete = false) => {
        if (isReadOnly) return;

        setSaving(true);

        router.put(
            `/admin/submissions-agent/${submission.id}`,
            {
                agent_values: values,
                field_states: fieldStates,
                agent_note: agentNote,
                complete,
            },
            {
                preserveScroll: true,
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <AdminLayout
            title={`Remplir dossier #${submission.id}`}
            heading={`Remplir dossier #${submission.id}`}
            description="Renseignez les informations RH / Paie avec un suivi plus net, plus lisible, et pensé pour la reprise de traitement."
        >
            <div className="space-y-6">
                <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.12),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.10),_transparent_28%),linear-gradient(135deg,_#ffffff,_#f8fafc)] p-6 shadow-2xl shadow-slate-200/60 dark:border-white/10 dark:bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.14),_transparent_24%),linear-gradient(135deg,_rgba(15,23,42,0.96),_rgba(2,6,23,0.94))] dark:shadow-slate-950/30">
                    <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
                        <div>
                            <div className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-200">
                                Dossier agent
                            </div>
                            <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                <div>
                                    <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                                        {submission.user?.name || 'Utilisateur inconnu'}
                                    </h1>
                                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                                        {submission.user?.email || 'Email indisponible'}
                                    </p>
                                </div>
                                <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-100">
                                    Dossier #{submission.id}
                                </div>
                            </div>

                            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                                <div className="rounded-3xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Campagne
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                                        {submission.campaign?.title || 'Indisponible'}
                                    </p>
                                </div>
                                <div className="rounded-3xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Statut dossier
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                                        {submission.status}
                                    </p>
                                </div>
                                <div className="rounded-3xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Soumis le
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                                        {formatDate(submission.submitted_at)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200 bg-white/88 p-5 shadow-lg shadow-slate-200/60 dark:border-white/10 dark:bg-white/5 dark:shadow-slate-950/20">
                            <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
                                <span>Progression de saisie</span>
                                <span className="font-bold text-slate-950 dark:text-white">
                                    {progress}%
                                </span>
                            </div>
                            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 transition-all duration-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>

                            <div className="mt-5 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                                <div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/5">
                                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Champs complets
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">
                                        {completedCount}
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/5">
                                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Restants requis
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-300">
                                        {requiredRemaining}
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/5">
                                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Champs bloques
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-300">
                                        {blockedCount}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-white/10 dark:bg-white/5">
                                <span className="font-semibold text-slate-700 dark:text-slate-200">
                                    Suivi agent:
                                </span>
                                <span
                                    className={`ml-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                                        fieldStatusTone[submission.agent_status] ??
                                        fieldStatusTone.pending
                                    }`}
                                >
                                    {fieldStatusLabels[submission.agent_status] ??
                                        submission.agent_status}
                                </span>
                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    Termine le {formatDate(submission.agent_completed_at)}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {isReadOnly && (
                    <section className="rounded-[2rem] border border-amber-200 bg-amber-50 p-5 text-sm font-medium text-amber-800 shadow-lg shadow-amber-100/50 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                        Cette fiche RH / Paie est en lecture seule car le dossier est
                        {' '}
                        {submission.status === 'validated' ? 'valide' : 'rejete'}.
                    </section>
                )}

                <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                    <section className="space-y-6">
                        {submission.agent_fields.map((item, index) => {
                            const currentValue = values[item.form_field_id] ?? '';
                            const selectOptions =
                                item.field.type === 'select'
                                    ? getSelectOptions(item.field)
                                    : null;
                            const currentState = fieldStates[item.form_field_id];
                            const tone =
                                fieldStatusTone[currentState.status] ?? fieldStatusTone.pending;

                            return (
                                <article
                                    key={item.form_field_id}
                                    className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/50 transition hover:shadow-2xl dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20"
                                >
                                    <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-sky-50 px-6 py-5 dark:border-white/10 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
                                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                            <div className="flex items-start gap-4">
                                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white dark:bg-sky-500">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                                                        {item.field.label}
                                                    </h2>
                                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                                        <span>{item.field.step_title || item.field.key}</span>
                                                        <span>•</span>
                                                        <span className="font-mono">{item.field.key}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                <span className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                                                    {item.field.required ? 'Obligatoire' : 'Optionnel'}
                                                </span>
                                                <span
                                                    className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${tone}`}
                                                >
                                                    {fieldStatusLabels[currentState.status] ??
                                                        currentState.status}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid gap-6 p-6 lg:grid-cols-[1.15fr_0.85fr]">
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                                    Valeur
                                                </label>
                                                <div className="mt-2">
                                                    {item.field.type === 'select' && selectOptions ? (
                                                        <select
                                                            value={
                                                                Array.isArray(currentValue)
                                                                    ? ''
                                                                    : currentValue
                                                            }
                                                            onChange={(e) =>
                                                                updateValue(
                                                                    item.form_field_id,
                                                                    e.target.value,
                                                                )
                                                            }
                                                            disabled={isReadOnly}
                                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-400/10 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                                        >
                                                            <option value="">
                                                                {selectOptions.placeholder}
                                                            </option>
                                                            {selectOptions.options.map((option) => (
                                                                <option
                                                                    key={option.value}
                                                                    value={option.value}
                                                                >
                                                                    {option.label}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        <input
                                                            value={
                                                                Array.isArray(currentValue)
                                                                    ? currentValue.join(', ')
                                                                    : currentValue
                                                            }
                                                            onChange={(e) =>
                                                                updateValue(
                                                                    item.form_field_id,
                                                                    e.target.value,
                                                                )
                                                            }
                                                            disabled={isReadOnly}
                                                            placeholder={item.field.key}
                                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-400/10 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                                        />
                                                    )}
                                                </div>
                                            </div>

                                            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                                    Derniere completion
                                                </p>
                                                <p className="mt-2 text-sm font-medium text-slate-900 dark:text-white">
                                                    {formatDate(item.agent_state.completed_at)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                                    Etat du champ
                                                </label>
                                                <select
                                                    value={currentState.status}
                                                    onChange={(e) =>
                                                        updateFieldState(item.form_field_id, {
                                                            status: e.target.value,
                                                        })
                                                    }
                                                    disabled={isReadOnly}
                                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                                >
                                                    {agentFieldStatusOptions.map((status) => (
                                                        <option key={status} value={status}>
                                                            {fieldStatusLabels[status] ?? status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                                                    Remarque
                                                </label>
                                                <textarea
                                                    value={currentState.comment}
                                                    onChange={(e) =>
                                                        updateFieldState(item.form_field_id, {
                                                            comment: e.target.value,
                                                        })
                                                    }
                                                    disabled={isReadOnly}
                                                    placeholder="Document absent, verification RH, attente de confirmation..."
                                                    className="mt-2 min-h-28 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-white"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </section>

                    <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
                        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20">
                            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                                Synthese admin
                            </h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Gardez une trace globale de votre analyse RH / Paie.
                            </p>

                            <textarea
                                value={agentNote}
                                onChange={(e) => setAgentNote(e.target.value)}
                                disabled={isReadOnly}
                                placeholder="Note globale sur l'avancement, les arbitrages, ou les points en attente..."
                                className="mt-5 min-h-40 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-4 focus:ring-sky-400/10 disabled:cursor-not-allowed disabled:opacity-70 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            />
                        </section>

                        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20">
                            <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                                Actions
                            </h2>
                            <div className="mt-5 space-y-3">
                                <Link
                                    href="/admin/submissions-agent"
                                    className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                                >
                                    Retour a la liste
                                </Link>
                                <Link
                                    href={`/admin/submissions/${submission.id}`}
                                    className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100 dark:hover:bg-white/10"
                                >
                                    Voir la fiche admin complete
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => save(false)}
                                    disabled={saving || isReadOnly}
                                    className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                                >
                                    {saving ? 'Sauvegarde...' : 'Enregistrer brouillon'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => save(true)}
                                    disabled={saving || requiredRemaining > 0 || isReadOnly}
                                    className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:from-emerald-500 hover:to-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    Terminer la saisie agent
                                </button>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}
