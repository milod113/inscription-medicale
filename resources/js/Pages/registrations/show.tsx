import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';

type Field = {
    id: number;
    label: string;
    key: string;
    type: string;
    placeholder?: string | null;
    help_text?: string | null;
    required: boolean;
    options?: string[] | null;
};

type Step = {
    id: number;
    title: string;
    description?: string | null;
    sort_order: number;
    fields: Field[];
};

type Campaign = {
    id: number;
    title: string;
    slug: string;
    description?: string | null;
    steps: Step[];
};

type DraftSubmission = {
    id: number;
    status: string;
    current_step_index: number;
    last_saved_at?: string | null;
    submitted_at?: string | null;
    review_comment?: string | null;
    answers: Record<string, any>;
} | null;

const inputClass =
    'w-full rounded-2xl border border-slate-200 bg-slate-50/90 px-4 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-cyan-700 focus:ring-4 focus:ring-cyan-700/10 dark:border-white/10 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500';

function isFieldCompleted(field: Field, value: unknown) {
    if (Array.isArray(value)) {
        return value.length > 0;
    }

    if (value instanceof File) {
        return true;
    }

    if (typeof value === 'string') {
        return value.trim().length > 0;
    }

    return Boolean(value);
}

function formatDate(value?: string | null) {
    if (!value) {
        return 'Non definie';
    }

    return new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }).format(new Date(value));
}

export default function RegistrationShow({
    campaign,
    draftSubmission,
    canEdit,
}: {
    campaign: Campaign;
    draftSubmission: DraftSubmission;
    canEdit: boolean;
}) {
    const initialData: Record<string, any> = {};

    campaign.steps.forEach((step) => {
        step.fields.forEach((field) => {
            const draftValue = draftSubmission?.answers?.[field.key];

            if (field.type === 'checkbox') {
                initialData[field.key] = Array.isArray(draftValue) ? draftValue : [];
                return;
            }

            initialData[field.key] =
                draftValue !== null && draftValue !== undefined && typeof draftValue !== 'object'
                    ? draftValue
                    : '';
        });
    });

    initialData.mode = 'submit';
    initialData.current_step_index = draftSubmission?.current_step_index ?? 0;

    const { data, setData, post, processing, errors, progress, transform } =
        useForm<Record<string, any>>(initialData);

    const [currentStep, setCurrentStep] = useState(
        Math.min(draftSubmission?.current_step_index ?? 0, Math.max(campaign.steps.length - 1, 0)),
    );
    const totalSteps = campaign.steps.length;

    const stepMetrics = useMemo(
        () =>
            campaign.steps.map((step) => {
                const requiredFields = step.fields.filter((field) => field.required);
                const completedRequired = requiredFields.filter((field) =>
                    isFieldCompleted(field, data[field.key]),
                ).length;

                const allCompleted = step.fields.filter((field) =>
                    isFieldCompleted(field, data[field.key]),
                ).length;

                return {
                    id: step.id,
                    required: requiredFields.length,
                    completedRequired,
                    completedFields: allCompleted,
                    totalFields: step.fields.length,
                    completion:
                        requiredFields.length > 0
                            ? Math.round((completedRequired / requiredFields.length) * 100)
                            : step.fields.length > 0
                              ? Math.round((allCompleted / step.fields.length) * 100)
                              : 100,
                };
            }),
        [campaign.steps, data],
    );

    const totalRequiredFields = stepMetrics.reduce((total, step) => total + step.required, 0);
    const completedRequiredFields = stepMetrics.reduce(
        (total, step) => total + step.completedRequired,
        0,
    );

    const overallCompletion = totalRequiredFields
        ? Math.round((completedRequiredFields / totalRequiredFields) * 100)
        : 100;

    const currentStepData = campaign.steps[currentStep];
    const currentStepMetric = stepMetrics[currentStep];

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        transform((formData) => ({
            ...formData,
            mode: 'submit',
            current_step_index: currentStep,
        }));
        post(`/inscriptions/${campaign.slug}`, {
            forceFormData: true,
        });
    };

    const saveDraft = () => {
        transform((formData) => ({
            ...formData,
            mode: 'draft',
            current_step_index: currentStep,
        }));
        post(`/inscriptions/${campaign.slug}`, {
            forceFormData: true,
        });
    };

    const updateCheckbox = (key: string, option: string, checked: boolean) => {
        const currentValues = Array.isArray(data[key]) ? data[key] : [];

        if (checked) {
            setData(key, [...currentValues, option]);
        } else {
            setData(
                key,
                currentValues.filter((value: string) => value !== option),
            );
        }
    };

    const goToStep = (index: number) => {
        setCurrentStep(index);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const nextStep = () => {
        if (currentStep < totalSteps - 1) {
            goToStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 0) {
            goToStep(currentStep - 1);
        }
    };

    const renderField = (field: Field) => {
        switch (field.type) {
            case 'text':
            case 'email':
            case 'number':
            case 'date':
                return (
                    <input
                        type={field.type}
                        disabled={!canEdit}
                        className={inputClass}
                        placeholder={field.placeholder || ''}
                        value={data[field.key] || ''}
                        onChange={(e) => setData(field.key, e.target.value)}
                    />
                );
            case 'phone':
                return (
                    <input
                        type="tel"
                        disabled={!canEdit}
                        className={inputClass}
                        placeholder={field.placeholder || ''}
                        value={data[field.key] || ''}
                        onChange={(e) => setData(field.key, e.target.value)}
                    />
                );
            case 'textarea':
                return (
                    <textarea
                        rows={5}
                        disabled={!canEdit}
                        className={`${inputClass} min-h-32 resize-y`}
                        placeholder={field.placeholder || ''}
                        value={data[field.key] || ''}
                        onChange={(e) => setData(field.key, e.target.value)}
                    />
                );
            case 'select':
                return (
                    <select
                        disabled={!canEdit}
                        className={inputClass}
                        value={data[field.key] || ''}
                        onChange={(e) => setData(field.key, e.target.value)}
                    >
                        <option value="">-- Choisir --</option>
                        {field.options?.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                );
            case 'radio':
                return (
                    <div className="grid gap-3">
                        {field.options?.map((option) => {
                            const checked = data[field.key] === option;

                            return (
                                <label
                                    key={option}
                                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition-all ${
                                        checked
                                            ? 'border-cyan-200 bg-cyan-50 shadow-sm'
                                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/70 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name={field.key}
                                        value={option}
                                        checked={checked}
                                        disabled={!canEdit}
                                        onChange={(e) => setData(field.key, e.target.value)}
                                        className="h-4 w-4 border-slate-300 text-cyan-700 focus:ring-cyan-700"
                                    />
                                    <span className="min-w-0 text-sm font-medium text-slate-700 dark:text-slate-100">
                                        {option}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                );
            case 'checkbox':
                return (
                    <div className="grid gap-3">
                        {field.options?.map((option) => {
                            const checked =
                                Array.isArray(data[field.key]) && data[field.key].includes(option);

                            return (
                                <label
                                    key={option}
                                    className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition-all ${
                                        checked
                                            ? 'border-cyan-200 bg-cyan-50 shadow-sm'
                                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/70 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        value={option}
                                        checked={checked}
                                        disabled={!canEdit}
                                        onChange={(e) =>
                                            updateCheckbox(field.key, option, e.target.checked)
                                        }
                                        className="h-4 w-4 rounded border-slate-300 text-cyan-700 focus:ring-cyan-700"
                                    />
                                    <span className="min-w-0 text-sm font-medium text-slate-700 dark:text-slate-100">
                                        {option}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                );
            case 'file':
                return (
                    <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 p-4 transition hover:border-cyan-400 hover:bg-cyan-50/40 dark:border-white/10 dark:bg-slate-800/70">
                        <input
                            type="file"
                            disabled={!canEdit}
                            className="block w-full cursor-pointer text-sm text-slate-600 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-950 file:px-4 file:py-2.5 file:font-semibold file:text-white hover:file:bg-cyan-700 dark:text-slate-300"
                            onChange={(e) => setData(field.key, e.target.files?.[0] || null)}
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <>
            <Head title={campaign.title} />

            <div className="relative min-h-screen overflow-hidden bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-white">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.12),_transparent_28%),linear-gradient(180deg,_#f8fafc_0%,_#eff6ff_48%,_#ecfeff_100%)] dark:bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.22),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(135deg,_#020617_0%,_#0f172a_46%,_#164e63_100%)]" />
                    <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(15,23,42,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.04)_1px,transparent_1px)] [background-size:72px_72px] dark:opacity-20 dark:[background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)]" />
                </div>

                <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    <header className="rounded-[2rem] border border-slate-200/70 bg-white/90 px-5 py-5 shadow-[0_25px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-white/8 dark:shadow-[0_25px_80px_rgba(2,6,23,0.25)] sm:px-8">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex items-center gap-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2 shadow-lg shadow-cyan-950/25">
                                    <img
                                        src="/Logo%20CHU.jpg"
                                        alt="Logo CHU"
                                        className="max-h-full max-w-full rounded-xl object-contain"
                                    />
                                </div>
                                <div>
                                    <p className="text-xs uppercase tracking-[0.35em] text-cyan-700/70 dark:text-cyan-100/70">CHU</p>
                                    <p className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                                        Dossier de candidature
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                <Link
                                    href={route('home')}
                                    className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-3 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-white/8 dark:text-slate-100 dark:hover:bg-white/12 sm:w-auto"
                                >
                                    Retour a l'accueil
                                </Link>
                                <Link
                                    href={route('dashboard')}
                                    className="w-full rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 px-5 py-3 text-center text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400 sm:w-auto"
                                >
                                    Tableau de bord
                                </Link>
                            </div>
                        </div>
                    </header>

                    <section className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
                        <div className="rounded-[2rem] border border-slate-200/70 bg-white/88 px-6 py-8 shadow-[0_25px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-white/8 dark:shadow-[0_25px_80px_rgba(2,6,23,0.22)] sm:px-8">
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-800 dark:text-cyan-100">
                                Concours public
                            </div>

                            <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                                {campaign.title}
                            </h1>

                            <p className="mt-5 max-w-3xl text-sm leading-8 text-slate-600 dark:text-slate-200/80 sm:text-base">
                                {campaign.description ||
                                    "Completez chaque etape avec precision. La progression est mise a jour en direct pour vous guider jusqu'a l'envoi final de votre candidature."}
                            </p>

                            <div className="mt-8 grid gap-4 sm:grid-cols-3">
                                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/10">
                                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">Etapes</p>
                                    <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{totalSteps}</p>
                                </div>
                                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/10">
                                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">Champs requis</p>
                                    <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{totalRequiredFields}</p>
                                </div>
                                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/10">
                                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500 dark:text-slate-300">Completes</p>
                                    <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">{completedRequiredFields}</p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200/70 bg-white/88 p-6 shadow-[0_25px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-white/10 dark:shadow-[0_25px_80px_rgba(2,6,23,0.22)]">
                            <div className="flex items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-200">
                                <span>Avancement global</span>
                                <span className="font-semibold text-slate-950 dark:text-white">{overallCompletion}%</span>
                            </div>
                            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-emerald-300 transition-all duration-500"
                                    style={{ width: `${overallCompletion}%` }}
                                />
                            </div>
                            <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-200/75">
                                Suivez votre progression et avancez etape par etape jusqu'a la soumission finale
                                de votre dossier.
                            </p>
                            {draftSubmission && (
                                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                                    Brouillon retrouve
                                    {draftSubmission.last_saved_at
                                        ? `, derniere sauvegarde le ${formatDate(draftSubmission.last_saved_at)}`
                                        : ''}
                                </div>
                            )}
                        </div>
                    </section>

                    <form onSubmit={submit} className="mt-8 grid gap-8 xl:grid-cols-[320px_minmax(0,1fr)]">
                        <aside className="space-y-5 xl:sticky xl:top-6 xl:self-start">
                            <div className="rounded-[2rem] border border-white/10 bg-white/90 p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl dark:bg-slate-900/88">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-base font-semibold text-slate-950 dark:text-white">Parcours</h2>
                                    <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700">
                                        {currentStep + 1}/{totalSteps}
                                    </span>
                                </div>

                                <div className="mt-5 space-y-3">
                                    {campaign.steps.map((step, index) => {
                                        const metric = stepMetrics[index];
                                        const isCurrent = index === currentStep;
                                        const isDone = index < currentStep;

                                        return (
                                            <button
                                                key={step.id}
                                                type="button"
                                                onClick={() => goToStep(index)}
                                                className={`w-full rounded-[1.5rem] border p-4 text-left transition-all ${
                                                    isCurrent
                                                        ? 'border-cyan-200 bg-cyan-50 shadow-md shadow-cyan-100/60'
                                                        : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-slate-800/70 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div
                                                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl text-sm font-semibold ${
                                                            isDone
                                                                ? 'bg-emerald-500 text-white'
                                                                : isCurrent
                                                                  ? 'bg-slate-950 text-white'
                                                                  : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                                        }`}
                                                    >
                                                        {isDone ? 'OK' : index + 1}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                                {step.title}
                                                            </p>
                                                            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                                                {metric.completion}%
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                                            {metric.completedRequired}/{metric.required} champs requis
                                                        </p>
                                                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                                                            <div
                                                                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                                                                style={{ width: `${metric.completion}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="rounded-[2rem] border border-white/10 bg-white/90 p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl dark:bg-slate-900/88">
                                <h3 className="text-base font-semibold text-slate-950 dark:text-white">Etape actuelle</h3>
                                <div className="mt-4 rounded-[1.5rem] bg-slate-50 p-4 dark:bg-slate-800/70">
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                                        Progression
                                    </p>
                                    <p className="mt-2 text-3xl font-semibold text-slate-950 dark:text-white">
                                        {currentStepMetric.completion}%
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">
                                        {currentStepMetric.completedFields} champ
                                        {currentStepMetric.completedFields > 1 ? 's' : ''} rempli
                                        {currentStepMetric.completedFields > 1 ? 's' : ''} sur{' '}
                                        {currentStepMetric.totalFields}.
                                    </p>
                                </div>
                            </div>
                        </aside>

                        <div className="space-y-6">
                            <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/92 shadow-xl shadow-slate-950/10 backdrop-blur-xl dark:bg-slate-900/90">
                                <div className="border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-cyan-50 px-6 py-6 sm:px-8 dark:border-white/10 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
                                    <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                                        <div>
                                            <div className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                                                Etape {currentStep + 1}
                                            </div>
                                            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                                                {currentStepData.title}
                                            </h2>
                                            {currentStepData.description && (
                                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-300">
                                                    {currentStepData.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="w-full rounded-[1.5rem] border border-cyan-100 bg-cyan-50 p-4 lg:w-auto lg:min-w-[240px]">
                                            <div className="flex items-center justify-between text-sm text-cyan-900">
                                                <span className="font-medium">Champs requis</span>
                                                <span className="font-semibold">
                                                    {currentStepMetric.completedRequired}/{currentStepMetric.required}
                                                </span>
                                            </div>
                                            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-cyan-100">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-emerald-500 transition-all duration-500"
                                                    style={{ width: `${currentStepMetric.completion}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 sm:p-8">
                                    <div className="grid gap-6 md:grid-cols-2">
                                        {currentStepData.fields.map((field) => (
                                            <div
                                                key={field.id}
                                                className={field.type === 'textarea' || field.type === 'file' ? 'md:col-span-2' : ''}
                                            >
                                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                                    <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                                                        {field.label}
                                                    </label>
                                                    {field.required && (
                                                        <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
                                                            Obligatoire
                                                        </span>
                                                    )}
                                                </div>

                                                {renderField(field)}

                                                {field.type === 'file' &&
                                                    draftSubmission?.answers?.[field.key]?.original_name && (
                                                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
                                                            Fichier deja sauvegarde :
                                                            {' '}
                                                            {draftSubmission.answers[field.key].original_name}
                                                        </p>
                                                    )}

                                                {field.help_text && (
                                                    <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-300">
                                                        {field.help_text}
                                                    </p>
                                                )}

                                                {errors[field.key] && (
                                                    <p className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                                                        {errors[field.key]}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>

                            <section className="rounded-[2rem] border border-white/10 bg-white/92 p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl dark:bg-slate-900/90 sm:p-6">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <button
                                        type="button"
                                        onClick={prevStep}
                                        disabled={currentStep === 0}
                                        className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition sm:w-auto ${
                                            currentStep === 0
                                                ? 'cursor-not-allowed border border-slate-200 text-slate-300'
                                                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/80'
                                        }`}
                                    >
                                        Precedent
                                    </button>

                                    <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                                        <span className="hidden text-sm text-slate-500 dark:text-slate-300 sm:inline">
                                            Etape {currentStep + 1} sur {totalSteps}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={saveDraft}
                                            disabled={processing || !canEdit}
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/80 sm:w-auto"
                                        >
                                            Enregistrer brouillon
                                        </button>

                                        {currentStep === totalSteps - 1 ? (
                                            <button
                                                type="submit"
                                                disabled={processing || !canEdit}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-900/20 transition hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
                                            >
                                                {processing ? "Envoi de l'inscription..." : "Envoyer l'inscription"}
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={nextStep}
                                                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5 hover:bg-cyan-700 sm:w-auto"
                                            >
                                                Suivant
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {progress && (
                                    <div className="mt-5">
                                        <div className="mb-2 flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
                                            <span>Televersement en cours</span>
                                            <span className="font-semibold">{progress.percentage}%</span>
                                        </div>
                                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-emerald-500"
                                                style={{ width: `${progress.percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </section>
                        </div>
                    </form>

                    {!canEdit && (
                        <section className="mt-6 rounded-[2rem] border border-slate-200/70 bg-white/90 px-6 py-5 text-sm text-slate-600 shadow-[0_25px_80px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-white/8 dark:text-slate-200">
                            Cette candidature est verrouillee apres envoi. Elle redeviendra modifiable uniquement si l'administration demande une rectification.
                        </section>
                    )}
                </div>
            </div>
        </>
    );
}
