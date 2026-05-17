import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router, useForm } from '@inertiajs/react';
import { useMemo, useState, useEffect, type FormEvent } from 'react';

type Field = {
    id: number;
    form_step_id: number;
    label: string;
    key: string;
    type: string;
    placeholder?: string | null;
    help_text?: string | null;
    required: boolean;
    filled_by_agent: boolean;
    data_source: string;
    options?: string[] | null;
    sort_order: number;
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
    starts_at?: string | null;
    ends_at?: string | null;
    status: string;
    steps: Step[];
};

const fieldTypes = [
    { value: 'text', label: 'Texte', icon: '📝', color: 'blue' },
    { value: 'textarea', label: 'Texte long', icon: '📄', color: 'indigo' },
    { value: 'email', label: 'Email', icon: '✉️', color: 'purple' },
    { value: 'phone', label: 'Téléphone', icon: '📞', color: 'green' },
    { value: 'number', label: 'Nombre', icon: '🔢', color: 'orange' },
    { value: 'date', label: 'Date', icon: '📅', color: 'pink' },
    { value: 'select', label: 'Liste déroulante', icon: '📋', color: 'cyan' },
    { value: 'radio', label: 'Choix unique', icon: '🔘', color: 'amber' },
    { value: 'checkbox', label: 'Choix multiple', icon: '✅', color: 'emerald' },
    { value: 'file', label: 'Fichier', icon: '📎', color: 'rose' },
];

const dataSourceOptions = [
    { value: 'manual', label: 'Options manuelles', icon: '✏️' },
    { value: 'services', label: 'Services existants', icon: '🏥' },
    { value: 'corps', label: 'Corps existants', icon: '👥' },
    { value: 'grades', label: 'Grades existants', icon: '⭐' },
];

// Custom styled components
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-xl dark:border-white/10 dark:bg-slate-950/50 ${className}`}>
        {children}
    </div>
);

const Input = ({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input
        className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400/50 dark:focus:bg-white/10 ${className}`}
        {...props}
    />
);

const Textarea = ({ className = '', ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
    <textarea
        className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400/50 dark:focus:bg-white/10 ${className}`}
        {...props}
    />
);

const Select = ({ className = '', ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
    <select
        className={`w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition-all focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:focus:border-emerald-400/50 dark:focus:bg-white/10 ${className}`}
        {...props}
    />
);

const Button = ({ children, variant = 'primary', className = '', ...props }: any) => {
    const variants = {
        primary: 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-600/30 hover:shadow-xl hover:shadow-emerald-600/40 dark:from-emerald-500 dark:to-emerald-400',
        secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10',
        danger: 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200 dark:hover:bg-rose-400/20',
    };

    return (
        <button
            className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl px-5 py-2.5 text-sm font-semibold transition-all hover:scale-105 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 ${variants[variant]} ${className}`}
            {...props}
        >
            <span className="relative z-10">{children}</span>
            {variant === 'primary' && (
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
            )}
        </button>
    );
};

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode; variant?: string }) => {
    const variants: Record<string, string> = {
        default: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300',
        required: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200',
        agent: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-200',
        source: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200',
    };

    return (
        <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${variants[variant] || variants.default}`}>
            {children}
        </span>
    );
};

function shouldShowDataSource(type: string, filledByAgent: boolean) {
    return type === 'select' && filledByAgent;
}

function shouldShowManualOptions(type: string, filledByAgent: boolean, dataSource: string) {
    if (!['select', 'radio', 'checkbox'].includes(type)) return false;
    if (type !== 'select' || !filledByAgent) return true;
    return dataSource === 'manual';
}

export default function CampaignEdit({ campaign }: { campaign: Campaign }) {
    const [editingStepId, setEditingStepId] = useState<number | null>(null);
    const [editingFieldId, setEditingFieldId] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'config' | 'steps'>('config');

    const sortedSteps = useMemo(
        () => [...campaign.steps].sort((a, b) => a.sort_order - b.sort_order),
        [campaign.steps],
    );

    const totalFields = useMemo(
        () => sortedSteps.reduce((total, step) => total + step.fields.length, 0),
        [sortedSteps],
    );

    const requiredFields = useMemo(
        () => sortedSteps.reduce((total, step) => total + step.fields.filter((field) => field.required).length, 0),
        [sortedSteps],
    );

    const agentFields = useMemo(
        () => sortedSteps.reduce((total, step) => total + step.fields.filter((field) => field.filled_by_agent).length, 0),
        [sortedSteps],
    );

    const campaignForm = useForm({
        title: campaign.title || '',
        description: campaign.description || '',
        starts_at: campaign.starts_at ? campaign.starts_at.slice(0, 16) : '',
        ends_at: campaign.ends_at ? campaign.ends_at.slice(0, 16) : '',
        status: campaign.status || 'draft',
    });

    const stepForm = useForm({
        title: '',
        description: '',
        sort_order: sortedSteps.length + 1,
    });

    const stepEditForm = useForm({
        title: '',
        description: '',
        sort_order: 1,
    });

    const fieldForm = useForm({
        form_step_id: sortedSteps[0]?.id || 0,
        label: '',
        key: '',
        type: 'text',
        placeholder: '',
        help_text: '',
        required: false,
        filled_by_agent: false,
        data_source: 'manual',
        options_text: '',
        sort_order: 1,
    });

    const fieldEditForm = useForm({
        form_step_id: 0,
        label: '',
        key: '',
        type: 'text',
        placeholder: '',
        help_text: '',
        required: false,
        filled_by_agent: false,
        data_source: 'manual',
        options_text: '',
        sort_order: 1,
    });

    const updateCampaign = (e: FormEvent) => {
        e.preventDefault();
        campaignForm.put(`/admin/campaigns/${campaign.id}`, { preserveScroll: true });
    };

    const createStep = (e: FormEvent) => {
        e.preventDefault();
        stepForm.post(`/admin/campaigns/${campaign.id}/steps`, {
            preserveScroll: true,
            onSuccess: () => {
                stepForm.reset();
                stepForm.setData('sort_order', sortedSteps.length + 2);
            },
        });
    };

    const startEditStep = (step: Step) => {
        setEditingStepId(step.id);
        stepEditForm.setData({
            title: step.title,
            description: step.description || '',
            sort_order: step.sort_order,
        });
    };

    const updateStep = (e: FormEvent) => {
        e.preventDefault();
        if (!editingStepId) return;
        stepEditForm.put(`/admin/steps/${editingStepId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingStepId(null),
        });
    };

    const deleteStep = (stepId: number) => {
        if (confirm('⚠️ Supprimer cette étape ? Tous les champs associés seront également supprimés.')) {
            router.delete(`/admin/steps/${stepId}`, { preserveScroll: true });
        }
    };

    const createField = (e: FormEvent) => {
        e.preventDefault();
        fieldForm.post(`/admin/campaigns/${campaign.id}/fields`, {
            preserveScroll: true,
            onSuccess: () => {
                fieldForm.reset();
                fieldForm.setData('form_step_id', sortedSteps[0]?.id || 0);
                fieldForm.setData('type', 'text');
                fieldForm.setData('data_source', 'manual');
                fieldForm.setData('sort_order', 1);
            },
        });
    };

    const startEditField = (field: Field) => {
        setEditingFieldId(field.id);
        fieldEditForm.setData({
            form_step_id: field.form_step_id,
            label: field.label,
            key: field.key,
            type: field.type,
            placeholder: field.placeholder || '',
            help_text: field.help_text || '',
            required: field.required,
            filled_by_agent: field.filled_by_agent,
            data_source: field.data_source || 'manual',
            options_text: field.options?.join('\n') || '',
            sort_order: field.sort_order,
        });
    };

    const updateField = (e: FormEvent) => {
        e.preventDefault();
        if (!editingFieldId) return;
        fieldEditForm.put(`/admin/fields/${editingFieldId}`, {
            preserveScroll: true,
            onSuccess: () => setEditingFieldId(null),
        });
    };

    const deleteField = (fieldId: number) => {
        if (confirm('Supprimer ce champ ?')) {
            router.delete(`/admin/fields/${fieldId}`, { preserveScroll: true });
        }
    };

    const stats = [
        { label: 'Étapes', value: sortedSteps.length, icon: '📋', color: 'from-cyan-500 to-blue-500' },
        { label: 'Champs', value: totalFields, icon: '📝', color: 'from-emerald-500 to-teal-500' },
        { label: 'Obligatoires', value: requiredFields, icon: '⚠️', color: 'from-rose-500 to-pink-500' },
        { label: 'Agent', value: agentFields, icon: '👤', color: 'from-purple-500 to-indigo-500' },
    ];

    return (
        <AdminLayout
            title="Modifier campagne"
            heading={`Modifier ${campaign.title}`}
            description="Gérez la campagne, les étapes et les champs depuis une seule page."
        >
            <div className="space-y-8">
                {/* Hero Section */}
                <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-white via-slate-50 to-white shadow-xl dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
                    <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/20" />
                    <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 blur-3xl" />
                    <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-gradient-to-tr from-blue-400/20 to-purple-400/20 blur-3xl" />

                    <div className="relative p-8 lg:p-10">
                        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-sm font-semibold text-emerald-700 backdrop-blur-sm dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <span className="relative flex h-2 w-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                                    </span>
                                    Form builder
                                </div>

                                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl lg:text-5xl">
                                    Construisez le formulaire
                                    <br />
                                    <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-cyan-400">
                                        de la campagne
                                    </span>
                                </h1>

                                <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                                    Organisez les informations en étapes, ajoutez les champs demandés
                                    et publiez le formulaire quand il est prêt.
                                </p>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    <Link
                                        href="/admin/campaigns"
                                        className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all hover:scale-105 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                                    >
                                        <span className="transition-transform group-hover:-translate-x-1">←</span>
                                        Retour aux campagnes
                                    </Link>

                                    <a
                                        href={`/inscriptions/${campaign.slug}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 hover:shadow-xl dark:from-emerald-500 dark:to-emerald-400"
                                    >
                                        Voir le formulaire public
                                        <span className="transition-transform group-hover:translate-x-0.5">→</span>
                                    </a>
                                </div>
                            </div>

                            {/* Stats Cards */}
                            <div className="grid grid-cols-2 gap-4">
                                {stats.map((stat) => (
                                    <div
                                        key={stat.label}
                                        className={`group relative overflow-hidden rounded-xl bg-gradient-to-br ${stat.color} p-4 shadow-lg transition-all hover:scale-105 hover:shadow-xl`}
                                    >
                                        <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white/20 blur-xl transition-all group-hover:scale-150" />
                                        <div className="relative">
                                            <div className="text-2xl">{stat.icon}</div>
                                            <p className="mt-2 text-2xl font-bold text-white">{stat.value}</p>
                                            <p className="text-xs text-white/80">{stat.label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Tabs Navigation */}
                <div className="flex gap-2 border-b border-slate-200 dark:border-white/10">
                    <button
                        onClick={() => setActiveTab('config')}
                        className={`px-6 py-3 text-sm font-semibold transition-all ${
                            activeTab === 'config'
                                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                        }`}
                    >
                        ⚙️ Configuration
                    </button>
                    <button
                        onClick={() => setActiveTab('steps')}
                        className={`px-6 py-3 text-sm font-semibold transition-all ${
                            activeTab === 'steps'
                                ? 'border-b-2 border-emerald-500 text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                        }`}
                    >
                        📋 Étapes & Champs
                    </button>
                </div>

                {/* Campaign Configuration Tab */}
                {activeTab === 'config' && (
                    <Card>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-2xl shadow-lg">
                                ⚙️
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                    Configuration campagne
                                </h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Modifiez les informations générales et le statut de la campagne.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={updateCampaign} className="space-y-5">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Titre de la campagne
                                </label>
                                <Input
                                    value={campaignForm.data.title}
                                    onChange={(e) => campaignForm.setData('title', e.target.value)}
                                    placeholder="Titre de la campagne"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                    Description
                                </label>
                                <Textarea
                                    rows={4}
                                    value={campaignForm.data.description}
                                    onChange={(e) => campaignForm.setData('description', e.target.value)}
                                    placeholder="Description de la campagne"
                                />
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Statut
                                    </label>
                                    <Select
                                        value={campaignForm.data.status}
                                        onChange={(e) => campaignForm.setData('status', e.target.value)}
                                    >
                                        <option value="draft">📝 Brouillon</option>
                                        <option value="published">✨ Publiée</option>
                                        <option value="closed">🔒 Fermée</option>
                                    </Select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Slug
                                    </label>
                                    <Input value={campaign.slug} disabled className="bg-slate-100 dark:bg-white/10" />
                                </div>
                            </div>

                            <div className="grid gap-5 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Date début
                                    </label>
                                    <Input
                                        type="datetime-local"
                                        value={campaignForm.data.starts_at}
                                        onChange={(e) => campaignForm.setData('starts_at', e.target.value)}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        Date fin
                                    </label>
                                    <Input
                                        type="datetime-local"
                                        value={campaignForm.data.ends_at}
                                        onChange={(e) => campaignForm.setData('ends_at', e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button type="submit" disabled={campaignForm.processing}>
                                    {campaignForm.processing ? '💾 Enregistrement...' : '💾 Enregistrer les modifications'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                )}

                {/* Steps & Fields Tab */}
                {activeTab === 'steps' && (
                    <div className="space-y-8">
                        {/* Create Forms Section */}
                        <div className="grid gap-6 lg:grid-cols-2">
                            {/* Create Step Form */}
                            <Card>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 text-white shadow-lg">
                                        📝
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white">Créer une étape</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Ajoutez une nouvelle étape au formulaire</p>
                                    </div>
                                </div>

                                <form onSubmit={createStep} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Titre de l'étape
                                        </label>
                                        <Input
                                            value={stepForm.data.title}
                                            onChange={(e) => stepForm.setData('title', e.target.value)}
                                            placeholder="Ex: Informations personnelles"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Description
                                        </label>
                                        <Textarea
                                            rows={3}
                                            value={stepForm.data.description}
                                            onChange={(e) => stepForm.setData('description', e.target.value)}
                                            placeholder="Description optionnelle de l'étape"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Ordre d'affichage
                                        </label>
                                        <Input
                                            type="number"
                                            value={stepForm.data.sort_order}
                                            onChange={(e) => stepForm.setData('sort_order', Number(e.target.value))}
                                            min={1}
                                        />
                                    </div>

                                    <Button type="submit" disabled={stepForm.processing} className="w-full">
                                        {stepForm.processing ? '➕ Ajout en cours...' : '➕ Ajouter étape'}
                                    </Button>
                                </form>
                            </Card>

                            {/* Create Field Form */}
                            <Card>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg">
                                        🏷️
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white">Créer un champ</h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">Ajoutez un champ à une étape existante</p>
                                    </div>
                                </div>

                                <form onSubmit={createField} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Étape associée
                                        </label>
                                        <Select
                                            value={fieldForm.data.form_step_id}
                                            onChange={(e) => fieldForm.setData('form_step_id', Number(e.target.value))}
                                            disabled={sortedSteps.length === 0}
                                        >
                                            {sortedSteps.map((step) => (
                                                <option key={step.id} value={step.id}>
                                                    {step.sort_order}. {step.title}
                                                </option>
                                            ))}
                                        </Select>
                                        {sortedSteps.length === 0 && (
                                            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                                                ⚠️ Créez une étape d'abord
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                Label
                                            </label>
                                            <Input
                                                value={fieldForm.data.label}
                                                onChange={(e) => fieldForm.setData('label', e.target.value)}
                                                placeholder="Nom complet"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                Key technique
                                            </label>
                                            <Input
                                                value={fieldForm.data.key}
                                                onChange={(e) => fieldForm.setData('key', e.target.value)}
                                                placeholder="full_name"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                Type de champ
                                            </label>
                                            <Select
                                                value={fieldForm.data.type}
                                                onChange={(e) => {
                                                    const nextType = e.target.value;
                                                    fieldForm.setData('type', nextType);
                                                    if (nextType !== 'select') {
                                                        fieldForm.setData('data_source', 'manual');
                                                    }
                                                }}
                                            >
                                                {fieldTypes.map((type) => (
                                                    <option key={type.value} value={type.value}>
                                                        {type.icon} {type.label}
                                                    </option>
                                                ))}
                                            </Select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                Ordre du champ
                                            </label>
                                            <Input
                                                type="number"
                                                value={fieldForm.data.sort_order}
                                                onChange={(e) => fieldForm.setData('sort_order', Number(e.target.value))}
                                                min={1}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Placeholder
                                        </label>
                                        <Input
                                            value={fieldForm.data.placeholder}
                                            onChange={(e) => fieldForm.setData('placeholder', e.target.value)}
                                            placeholder="Ex: Entrez votre nom complet"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                            Texte d'aide
                                        </label>
                                        <Textarea
                                            rows={2}
                                            value={fieldForm.data.help_text}
                                            onChange={(e) => fieldForm.setData('help_text', e.target.value)}
                                            placeholder="Texte explicatif affiché sous le champ"
                                        />
                                    </div>

                                    {shouldShowDataSource(fieldForm.data.type, fieldForm.data.filled_by_agent) && (
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                Source des options
                                            </label>
                                            <Select
                                                value={fieldForm.data.data_source}
                                                onChange={(e) => fieldForm.setData('data_source', e.target.value)}
                                            >
                                                {dataSourceOptions.map((option) => (
                                                    <option key={option.value} value={option.value}>
                                                        {option.icon} {option.label}
                                                    </option>
                                                ))}
                                            </Select>
                                        </div>
                                    )}

                                    {shouldShowManualOptions(
                                        fieldForm.data.type,
                                        fieldForm.data.filled_by_agent,
                                        fieldForm.data.data_source,
                                    ) && (
                                        <div>
                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                Options (une par ligne)
                                            </label>
                                            <Textarea
                                                rows={4}
                                                value={fieldForm.data.options_text}
                                                onChange={(e) => fieldForm.setData('options_text', e.target.value)}
                                                placeholder="Option 1&#10;Option 2&#10;Option 3"
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={fieldForm.data.required}
                                                onChange={(e) => fieldForm.setData('required', e.target.checked)}
                                                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-white/10"
                                            />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                Champ obligatoire
                                            </span>
                                        </label>

                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={fieldForm.data.filled_by_agent}
                                                onChange={(e) => fieldForm.setData('filled_by_agent', e.target.checked)}
                                                className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 dark:border-white/10"
                                            />
                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                Rempli par le responsable
                                            </span>
                                        </label>
                                    </div>

                                    <Button type="submit" disabled={fieldForm.processing || sortedSteps.length === 0} className="w-full">
                                        {fieldForm.processing ? '➕ Ajout en cours...' : '➕ Ajouter champ'}
                                    </Button>
                                </form>
                            </Card>
                        </div>

                        {/* Steps and Fields Display */}
                        <Card>
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 text-white shadow-lg">
                                        📋
                                    </div>
                                    <div>
                                        <h2 className="font-bold text-slate-900 dark:text-white">Structure du formulaire</h2>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {sortedSteps.length} étape{sortedSteps.length > 1 ? 's' : ''} · {totalFields} champ{totalFields > 1 ? 's' : ''}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {sortedSteps.length === 0 ? (
                                    <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center dark:border-white/10 dark:bg-white/5">
                                        <div className="text-6xl mb-4">🧩</div>
                                        <p className="text-lg font-semibold text-slate-900 dark:text-white">
                                            Aucune étape
                                        </p>
                                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                            Créez une étape pour commencer à construire votre formulaire.
                                        </p>
                                    </div>
                                ) : (
                                    sortedSteps.map((step, stepIndex) => (
                                        <div
                                            key={step.id}
                                            className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-5 dark:border-white/10 dark:from-white/5 dark:to-transparent"
                                        >
                                            {editingStepId === step.id ? (
                                                <form onSubmit={updateStep} className="space-y-4">
                                                    <div className="grid gap-4 md:grid-cols-2">
                                                        <div>
                                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                Titre
                                                            </label>
                                                            <Input
                                                                value={stepEditForm.data.title}
                                                                onChange={(e) => stepEditForm.setData('title', e.target.value)}
                                                                required
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                Ordre
                                                            </label>
                                                            <Input
                                                                type="number"
                                                                value={stepEditForm.data.sort_order}
                                                                onChange={(e) => stepEditForm.setData('sort_order', Number(e.target.value))}
                                                                min={1}
                                                            />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                            Description
                                                        </label>
                                                        <Input
                                                            value={stepEditForm.data.description}
                                                            onChange={(e) => stepEditForm.setData('description', e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="flex gap-3">
                                                        <Button type="submit" variant="primary">
                                                            💾 Sauvegarder
                                                        </Button>
                                                        <Button type="button" variant="secondary" onClick={() => setEditingStepId(null)}>
                                                            Annuler
                                                        </Button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <>
                                                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                                        <div className="flex items-start gap-4">
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 text-sm font-bold text-white shadow-md">
                                                                {step.sort_order}
                                                            </div>
                                                            <div>
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                                                        {step.title}
                                                                    </h3>
                                                                    <Badge variant="default">
                                                                        {step.fields.length} champ{step.fields.length > 1 ? 's' : ''}
                                                                    </Badge>
                                                                </div>
                                                                {step.description && (
                                                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                                                        {step.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <Button type="button" variant="secondary" onClick={() => startEditStep(step)}>
                                                                ✏️ Modifier
                                                            </Button>
                                                            <Button type="button" variant="danger" onClick={() => deleteStep(step.id)}>
                                                                🗑️ Supprimer
                                                            </Button>
                                                        </div>
                                                    </div>

                                                    {step.fields.length > 0 && (
                                                        <div className="mt-4 space-y-3 pl-14">
                                                            {step.fields
                                                                .sort((a, b) => a.sort_order - b.sort_order)
                                                                .map((field) => (
                                                                    <div
                                                                        key={field.id}
                                                                        className="rounded-lg border border-slate-200 bg-white p-4 transition-all hover:shadow-md dark:border-white/10 dark:bg-slate-950/30"
                                                                    >
                                                                        {editingFieldId === field.id ? (
                                                                            <form onSubmit={updateField} className="space-y-4">
                                                                                <div className="grid gap-4 md:grid-cols-2">
                                                                                    <div>
                                                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                            Label
                                                                                        </label>
                                                                                        <Input
                                                                                            value={fieldEditForm.data.label}
                                                                                            onChange={(e) => fieldEditForm.setData('label', e.target.value)}
                                                                                            required
                                                                                        />
                                                                                    </div>
                                                                                    <div>
                                                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                            Key
                                                                                        </label>
                                                                                        <Input
                                                                                            value={fieldEditForm.data.key}
                                                                                            onChange={(e) => fieldEditForm.setData('key', e.target.value)}
                                                                                            required
                                                                                        />
                                                                                    </div>
                                                                                </div>

                                                                                <div className="grid gap-4 md:grid-cols-2">
                                                                                    <div>
                                                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                            Type
                                                                                        </label>
                                                                                        <Select
                                                                                            value={fieldEditForm.data.type}
                                                                                            onChange={(e) => {
                                                                                                const nextType = e.target.value;
                                                                                                fieldEditForm.setData('type', nextType);
                                                                                                if (nextType !== 'select') {
                                                                                                    fieldEditForm.setData('data_source', 'manual');
                                                                                                }
                                                                                            }}
                                                                                        >
                                                                                            {fieldTypes.map((type) => (
                                                                                                <option key={type.value} value={type.value}>
                                                                                                    {type.icon} {type.label}
                                                                                                </option>
                                                                                            ))}
                                                                                        </Select>
                                                                                    </div>
                                                                                    <div>
                                                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                            Ordre
                                                                                        </label>
                                                                                        <Input
                                                                                            type="number"
                                                                                            value={fieldEditForm.data.sort_order}
                                                                                            onChange={(e) => fieldEditForm.setData('sort_order', Number(e.target.value))}
                                                                                            min={1}
                                                                                        />
                                                                                    </div>
                                                                                </div>

                                                                                <div>
                                                                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                        Placeholder
                                                                                    </label>
                                                                                    <Input
                                                                                        value={fieldEditForm.data.placeholder}
                                                                                        onChange={(e) => fieldEditForm.setData('placeholder', e.target.value)}
                                                                                    />
                                                                                </div>

                                                                                <div>
                                                                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                        Texte d'aide
                                                                                    </label>
                                                                                    <Textarea
                                                                                        rows={2}
                                                                                        value={fieldEditForm.data.help_text}
                                                                                        onChange={(e) => fieldEditForm.setData('help_text', e.target.value)}
                                                                                    />
                                                                                </div>

                                                                                {shouldShowDataSource(fieldEditForm.data.type, fieldEditForm.data.filled_by_agent) && (
                                                                                    <div>
                                                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                            Source des options
                                                                                        </label>
                                                                                        <Select
                                                                                            value={fieldEditForm.data.data_source}
                                                                                            onChange={(e) => fieldEditForm.setData('data_source', e.target.value)}
                                                                                        >
                                                                                            {dataSourceOptions.map((option) => (
                                                                                                <option key={option.value} value={option.value}>
                                                                                                    {option.icon} {option.label}
                                                                                                </option>
                                                                                            ))}
                                                                                        </Select>
                                                                                    </div>
                                                                                )}

                                                                                {shouldShowManualOptions(
                                                                                    fieldEditForm.data.type,
                                                                                    fieldEditForm.data.filled_by_agent,
                                                                                    fieldEditForm.data.data_source,
                                                                                ) && (
                                                                                    <div>
                                                                                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                                                                                            Options (une par ligne)
                                                                                        </label>
                                                                                        <Textarea
                                                                                            rows={4}
                                                                                            value={fieldEditForm.data.options_text}
                                                                                            onChange={(e) => fieldEditForm.setData('options_text', e.target.value)}
                                                                                        />
                                                                                    </div>
                                                                                )}

                                                                                <div className="space-y-3 rounded-xl bg-slate-50 p-4 dark:bg-white/5">
                                                                                    <label className="flex items-center gap-3 cursor-pointer">
                                                                                        <input
                                                                                            type="checkbox"
                                                                                            checked={fieldEditForm.data.required}
                                                                                            onChange={(e) => fieldEditForm.setData('required', e.target.checked)}
                                                                                            className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 dark:border-white/10"
                                                                                        />
                                                                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                                                            Champ obligatoire
                                                                                        </span>
                                                                                    </label>

                                                                                    <label className="flex items-center gap-3 cursor-pointer">
                                                                                        <input
                                                                                            type="checkbox"
                                                                                            checked={fieldEditForm.data.filled_by_agent}
                                                                                            onChange={(e) => fieldEditForm.setData('filled_by_agent', e.target.checked)}
                                                                                            className="h-4 w-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 dark:border-white/10"
                                                                                        />
                                                                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                                                            Rempli par le responsable
                                                                                        </span>
                                                                                    </label>
                                                                                </div>

                                                                                <div className="flex gap-3">
                                                                                    <Button type="submit" variant="primary">
                                                                                        💾 Sauvegarder
                                                                                    </Button>
                                                                                    <Button type="button" variant="secondary" onClick={() => setEditingFieldId(null)}>
                                                                                        Annuler
                                                                                    </Button>
                                                                                </div>
                                                                            </form>
                                                                        ) : (
                                                                            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                                                                <div className="flex items-start gap-3">
                                                                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600 dark:bg-white/5 dark:text-slate-400">
                                                                                        {field.sort_order}
                                                                                    </div>
                                                                                    <div>
                                                                                        <div className="flex items-center gap-2 flex-wrap">
                                                                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                                                                {field.label}
                                                                                            </p>
                                                                                            <Badge variant="default">
                                                                                                {fieldTypes.find(t => t.value === field.type)?.icon} {field.type}
                                                                                            </Badge>
                                                                                            {field.required && (
                                                                                                <Badge variant="required">Obligatoire</Badge>
                                                                                            )}
                                                                                            {field.filled_by_agent && (
                                                                                                <Badge variant="agent">Agent</Badge>
                                                                                            )}
                                                                                        </div>
                                                                                        <p className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                                                                                            key: {field.key}
                                                                                        </p>
                                                                                        {field.placeholder && (
                                                                                            <p className="mt-1 text-xs text-slate-400">
                                                                                                placeholder: {field.placeholder}
                                                                                            </p>
                                                                                        )}
                                                                                    </div>
                                                                                </div>
                                                                                <div className="flex gap-2">
                                                                                    <Button type="button" variant="secondary" onClick={() => startEditField(field)}>
                                                                                        ✏️ Modifier
                                                                                    </Button>
                                                                                    <Button type="button" variant="danger" onClick={() => deleteField(field.id)}>
                                                                                        🗑️
                                                                                    </Button>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}