import AdminLayout from '@/Layouts/AdminLayout';
import { Link, useForm } from '@inertiajs/react';
import { useMemo, useState, useEffect } from 'react';
import type { FormEvent } from 'react';

type CampaignCreateForm = {
    title: string;
    description: string;
    starts_at: string;
    ends_at: string;
    corps_id: string;
    grade_id: string;
    template_key: string;
};

type Corps = {
    id: number;
    name: string;
};

type Grade = {
    id: number;
    name: string;
    corps_id: number;
    corps_name?: string | null;
};

type CampaignTemplate = {
    key: string;
    label: string;
    description: string;
    steps_count: number;
    fields_count: number;
};

function formatDatePreview(value: string) {
    if (!value) return 'Non définie';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Non définie';
    return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <p className="mt-2 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-sm text-rose-600 dark:text-rose-400">
            <span>⚠️</span>
            {message}
        </p>
    );
}

// Animated input component
const AnimatedInput = ({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
    <div className="group">
        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            {label}
        </label>
        <div className="relative mt-2">
            {children}
            <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300 group-focus-within:w-full" />
        </div>
        {error && <FieldError message={error} />}
    </div>
);

export default function CampaignCreate({
    corps,
    grades,
    templates,
}: {
    corps: Corps[];
    grades: Grade[];
    templates: CampaignTemplate[];
}) {
    const { data, setData, post, processing, errors } = useForm<CampaignCreateForm>({
        title: '',
        description: '',
        starts_at: '',
        ends_at: '',
        corps_id: '',
        grade_id: '',
        template_key: '',
    });

    const [charCount, setCharCount] = useState(0);
    const [isPreviewVisible, setIsPreviewVisible] = useState(true);

    useEffect(() => {
        setCharCount(data.description.length);
    }, [data.description]);

    const submit = (e: FormEvent) => {
        e.preventDefault();
        post('/admin/campaigns');
    };

    const hasPeriod = data.starts_at || data.ends_at;
    const filteredGrades = useMemo(
        () => grades.filter((grade) => String(grade.corps_id) === data.corps_id),
        [grades, data.corps_id],
    );
    const selectedTemplate = useMemo(
        () => templates.find((template) => template.key === data.template_key) ?? null,
        [templates, data.template_key],
    );

    const isFormValid = data.title && data.corps_id && data.grade_id;

    return (
        <AdminLayout
            title="Créer une campagne"
            heading="Créer une campagne"
            description="Préparez une nouvelle campagne d'inscription avec sa période d'ouverture et sa description."
        >
            <div className="space-y-8">
                {/* Header Navigation */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/admin/campaigns"
                        className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:scale-105 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
                    >
                        <span className="transition-transform group-hover:-translate-x-1">←</span>
                        Retour aux campagnes
                    </Link>

                    <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-700 shadow-sm dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400">
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-500 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-600" />
                        </span>
                        La campagne sera créée en brouillon
                    </div>
                </div>

                {/* Hero Section */}
                <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-white shadow-xl dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
                    <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/20" />
                    <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 blur-3xl" />
                    <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-gradient-to-tr from-blue-400/20 to-purple-400/20 blur-3xl" />

                    <div className="relative p-8 lg:p-10">
                        <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:items-center">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-sm font-semibold text-emerald-700 backdrop-blur-sm dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <span className="relative flex h-2 w-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                                    </span>
                                    Nouvelle campagne
                                </div>

                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl lg:text-5xl">
                                    Lancez une nouvelle inscription
                                    <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-cyan-400">
                                        {" "}pour les médecins résidents
                                    </span>
                                </h1>

                                <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                                    Créez la campagne, définissez la période d'ouverture, puis ajoutez les champs
                                    dynamiques depuis la page de modification.
                                </p>
                            </div>

                            {/* Workflow Steps */}
                            <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/50">
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    🚀 Workflow simplifié
                                </p>
                                <div className="mt-5 space-y-4">
                                    {[
                                        { step: '01', title: 'Créer', text: 'Titre, description et période', icon: '✨' },
                                        { step: '02', title: 'Composer', text: 'Ajout des champs du formulaire', icon: '📝' },
                                        { step: '03', title: 'Publier', text: 'Ouverture des inscriptions', icon: '🚀' },
                                    ].map((item) => (
                                        <div key={item.step} className="group flex gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-sm font-bold text-white shadow-lg transition-transform group-hover:scale-105">
                                                {item.step}
                                            </div>
                                            <div className="flex-1">
                                                <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                                                    {item.icon}
                                                    {item.title}
                                                </p>
                                                <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                                                    {item.text}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Main Form and Sidebar */}
                <div className="grid gap-6 xl:grid-cols-[1fr_400px]">
                    {/* Form */}
                    <form onSubmit={submit} className="space-y-6">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-slate-950/50">
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                        Informations de la campagne
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        Ces informations seront visibles dans votre espace admin
                                    </p>
                                </div>
                                <div className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    Étape 1/3
                                </div>
                            </div>

                            {/* Template Selection */}
                            <div className="space-y-6">
                                <AnimatedInput label="Modèle type" error={errors.template_key}>
                                    <select
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                        value={data.template_key}
                                        onChange={(e) => setData('template_key', e.target.value)}
                                    >
                                        <option value="">Aucun modèle prédéfini</option>
                                        {templates.map((template) => (
                                            <option key={template.key} value={template.key}>
                                                {template.label}
                                            </option>
                                        ))}
                                    </select>
                                </AnimatedInput>

                                {selectedTemplate && (
                                    <div className="overflow-hidden rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-emerald-50/50 p-5 dark:border-emerald-500/20 dark:from-emerald-500/10 dark:to-emerald-500/5">
                                        <div className="flex items-start gap-3">
                                            <div className="text-2xl">📋</div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-emerald-900 dark:text-emerald-100">
                                                    {selectedTemplate.label}
                                                </p>
                                                <p className="mt-1 text-sm text-emerald-700 dark:text-emerald-300/80">
                                                    {selectedTemplate.description}
                                                </p>
                                                <div className="mt-3 flex gap-3 text-xs">
                                                    <span className="rounded-full bg-emerald-200 px-2 py-1 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                                                        📊 {selectedTemplate.steps_count} étapes
                                                    </span>
                                                    <span className="rounded-full bg-emerald-200 px-2 py-1 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                                                        🔧 {selectedTemplate.fields_count} champs
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Title */}
                                <AnimatedInput label="Titre de la campagne" error={errors.title}>
                                    <input
                                        type="text"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                        placeholder="Exemple : Inscription résidents 2026"
                                        value={data.title}
                                        onChange={(e) => setData('title', e.target.value)}
                                    />
                                </AnimatedInput>

                                {/* Description */}
                                <div>
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Description
                                        </label>
                                        <span className={`text-xs ${charCount > 500 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                                            {charCount}/500 caractères
                                        </span>
                                    </div>
                                    <textarea
                                        className="mt-2 min-h-36 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                        placeholder="Présentez la campagne, les conditions générales ou les documents à préparer."
                                        value={data.description}
                                        maxLength={500}
                                        onChange={(e) => setData('description', e.target.value)}
                                    />
                                    <FieldError message={errors.description} />
                                </div>

                                {/* Corps & Grade */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <AnimatedInput label="Corps" error={errors.corps_id}>
                                        <select
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                            value={data.corps_id}
                                            onChange={(e) => {
                                                setData('corps_id', e.target.value);
                                                setData('grade_id', '');
                                            }}
                                        >
                                            <option value="">Sélectionner un corps</option>
                                            {corps.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                    </AnimatedInput>

                                    <AnimatedInput label="Grade" error={errors.grade_id}>
                                        <select
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:shadow-md disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                            value={data.grade_id}
                                            onChange={(e) => setData('grade_id', e.target.value)}
                                            disabled={!data.corps_id}
                                        >
                                            <option value="">Sélectionner un grade</option>
                                            {filteredGrades.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                    </AnimatedInput>
                                </div>

                                {/* Dates */}
                                <div className="grid gap-4 md:grid-cols-2">
                                    <AnimatedInput label="Date début" error={errors.starts_at}>
                                        <input
                                            type="datetime-local"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                            value={data.starts_at}
                                            onChange={(e) => setData('starts_at', e.target.value)}
                                        />
                                    </AnimatedInput>

                                    <AnimatedInput label="Date fin" error={errors.ends_at}>
                                        <input
                                            type="datetime-local"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                                            value={data.ends_at}
                                            onChange={(e) => setData('ends_at', e.target.value)}
                                        />
                                    </AnimatedInput>
                                </div>

                                {/* Info Box */}
                                <div className="overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-blue-50/50 p-5 dark:border-blue-500/20 dark:from-blue-500/10 dark:to-blue-500/5">
                                    <div className="flex gap-3">
                                        <div className="text-2xl">💡</div>
                                        <div>
                                            <p className="font-semibold text-blue-900 dark:text-blue-100">
                                                Étape suivante
                                            </p>
                                            <p className="mt-1 text-sm text-blue-700 dark:text-blue-300/80">
                                                Après la création, vous serez redirigé vers la page de modification pour
                                                ajuster les étapes et champs du modèle choisi, ou ajouter vos propres champs.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Form Actions */}
                                <div className="flex flex-col gap-3 border-t border-slate-200 pt-6 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
                                    <Link
                                        href="/admin/campaigns"
                                        className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-50 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                                    >
                                        Annuler
                                    </Link>

                                    <button
                                        type="submit"
                                        disabled={processing || !isFormValid}
                                        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 dark:from-emerald-500 dark:to-emerald-400"
                                    >
                                        <span className="relative z-10">
                                            {processing ? 'Création en cours...' : '✨ Créer la campagne'}
                                        </span>
                                        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>

                    {/* Sidebar */}
                    <aside className="space-y-6">
                        {/* Preview Card */}
                        <div className="sticky top-6 space-y-6">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-slate-950/50">
                                <div className="mb-4 flex items-center justify-between">
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                        📱 Aperçu
                                    </h2>
                                    <button
                                        onClick={() => setIsPreviewVisible(!isPreviewVisible)}
                                        className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-white/10"
                                    >
                                        {isPreviewVisible ? '▼' : '▲'}
                                    </button>
                                </div>

                                {isPreviewVisible && (
                                    <div className="space-y-4">
                                        <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 dark:border-white/10 dark:from-white/5 dark:to-transparent">
                                            <div className="mb-2 flex items-center justify-between">
                                                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                                    Campagne
                                                </span>
                                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                                                    Brouillon
                                                </span>
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                                                {data.title || 'Titre de la campagne'}
                                            </h3>
                                            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                                                {data.description || 'La description de votre campagne apparaîtra ici.'}
                                            </p>
                                        </div>

                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-white/10">
                                                <span className="text-sm text-slate-600 dark:text-slate-400">📋 Modèle</span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">
                                                    {selectedTemplate?.label || 'Aucun modèle'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-white/10">
                                                <span className="text-sm text-slate-600 dark:text-slate-400">📅 Début</span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">
                                                    {formatDatePreview(data.starts_at)}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-white/10">
                                                <span className="text-sm text-slate-600 dark:text-slate-400">🏁 Fin</span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">
                                                    {formatDatePreview(data.ends_at)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Tips Card */}
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-slate-950/50">
                                <h2 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
                                    💡 Conseils
                                </h2>
                                <div className="space-y-4">
                                    <div className="flex gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/5">
                                        <div className="text-emerald-600 dark:text-emerald-400">✓</div>
                                        <p className="text-sm text-slate-700 dark:text-slate-300">
                                            Utilisez un titre clair, par exemple : Inscription médecins résidents 2026.
                                        </p>
                                    </div>
                                    <div className="flex gap-3 rounded-xl bg-cyan-50 p-3 dark:bg-cyan-500/5">
                                        <div className="text-cyan-600 dark:text-cyan-400">✓</div>
                                        <p className="text-sm text-slate-700 dark:text-slate-300">
                                            La campagne reste en brouillon jusqu'à ce que vous la publiiez.
                                        </p>
                                    </div>
                                    <div className="flex gap-3 rounded-xl bg-amber-50 p-3 dark:bg-amber-500/5">
                                        <div className="text-amber-600 dark:text-amber-400">✓</div>
                                        <p className="text-sm text-slate-700 dark:text-slate-300">
                                            Choisissez un modèle type pour gagner du temps, puis adaptez-le librement.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Readiness Status */}
                            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-50/50 p-6 dark:border-emerald-500/20 dark:from-emerald-500/10 dark:to-emerald-500/5">
                                <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-100">
                                    <span>✅</span>
                                    État de préparation
                                </p>
                                <div className="mt-4 space-y-2">
                                    {[
                                        { label: 'Titre', ok: !!data.title, required: true },
                                        { label: 'Description', ok: !!data.description, required: false },
                                        { label: 'Modèle', ok: !!selectedTemplate, required: false },
                                        { label: 'Corps', ok: !!data.corps_id, required: true },
                                        { label: 'Grade', ok: !!data.grade_id, required: true },
                                        { label: 'Période', ok: hasPeriod, required: false },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center justify-between rounded-lg bg-white/50 px-3 py-2 dark:bg-white/5">
                                            <span className="text-sm text-slate-700 dark:text-slate-300">
                                                {item.label}
                                                {item.required && <span className="ml-1 text-rose-500">*</span>}
                                            </span>
                                            <span className={`text-sm font-medium ${item.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                                                {item.ok ? '✓ OK' : (item.required ? '⚠️ Requis' : 'Optionnel')}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                {!isFormValid && (
                                    <div className="mt-4 rounded-lg bg-amber-50 p-2 text-center text-xs text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                                        ⚠️ Veuillez remplir tous les champs obligatoires
                                    </div>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </AdminLayout>
    );
}