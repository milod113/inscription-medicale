import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

type Campaign = {
    id: number;
    title: string;
    slug: string;
    status: string;
};

type Submission = {
    id: number;
    status: string;
    submitted_at?: string | null;
    reviewed_at?: string | null;
    campaign: Campaign | null;
    user: {
        id: number;
        name: string;
        email: string;
    } | null;
    reviewer: {
        id: number;
        name: string;
    } | null;
};

type Filters = {
    status?: string;
    campaign?: number | null;
    search?: string;
};

type Stats = {
    total: number;
    submitted: number;
    under_review: number;
    needs_correction: number;
    validated: number;
    rejected: number;
};

const statusMap: Record<
    string,
    {
        label: string;
        badge: string;
        dot: string;
        icon: string;
    }
> = {
    submitted: {
        label: 'Soumise',
        badge:
            'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-200',
        dot: 'bg-sky-500 dark:bg-sky-300',
        icon: '📨',
    },
    under_review: {
        label: 'En revue',
        badge:
            'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200',
        dot: 'bg-amber-500 dark:bg-amber-300',
        icon: '🔍',
    },
    needs_correction: {
        label: 'Correction demandée',
        badge:
            'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-400/20 dark:bg-orange-400/10 dark:text-orange-200',
        dot: 'bg-orange-500 dark:bg-orange-300',
        icon: '✏️',
    },
    validated: {
        label: 'Validée',
        badge:
            'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200',
        dot: 'bg-emerald-500 dark:bg-emerald-300',
        icon: '✅',
    },
    rejected: {
        label: 'Rejetée',
        badge:
            'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200',
        dot: 'bg-rose-500 dark:bg-rose-300',
        icon: '❌',
    },
};

const panelClass =
    'rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20 transition-all duration-200 hover:shadow-2xl hover:shadow-slate-200/70 dark:hover:shadow-slate-950/30';

const inputClass =
    'mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400/40 dark:focus:bg-white/10 hover:border-slate-300 dark:hover:border-white/20';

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

function getStatus(statusValue: string) {
    return (
        statusMap[statusValue] ?? {
            label: statusValue,
            badge:
                'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-400/20 dark:bg-slate-400/10 dark:text-slate-200',
            dot: 'bg-slate-500 dark:bg-slate-300',
            icon: '📋',
        }
    );
}

function SectionBadge({ icon, label }: { icon: string; label: string }) {
    return (
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-sm dark:bg-emerald-400/20">
                {icon}
            </span>
            {label}
        </div>
    );
}

export default function SubmissionIndex({
    submissions,
    campaigns,
    filters,
    stats,
}: {
    submissions: Submission[];
    campaigns: Campaign[];
    filters: Filters;
    stats: Stats;
}) {
    const [searchValue, setSearchValue] = useState(filters.search ?? '');

    const updateFilters = (next: Partial<Filters>) => {
        router.get(
            '/admin/submissions',
            {
                status: next.status ?? filters.status ?? '',
                campaign: next.campaign ?? filters.campaign ?? '',
                search: next.search ?? filters.search ?? '',
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleSearch = (value: string) => {
        setSearchValue(value);
        const timeout = setTimeout(() => {
            updateFilters({ search: value });
        }, 300);
        return () => clearTimeout(timeout);
    };

    return (
        <AdminLayout
            title="Inscriptions"
            heading="Inscriptions"
            description="Consultez les dossiers soumis dans un tableau, recherchez rapidement et exportez les résultats."
        >
            <div className="space-y-10">
                {/* Hero Section */}
                <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-8 shadow-2xl shadow-slate-200/70 dark:border-white/10 dark:bg-gradient-to-br dark:from-emerald-500/20 dark:via-cyan-500/15 dark:to-slate-950 dark:shadow-slate-950/40 lg:p-10">
                    {/* Animated background orbs */}
                    <div className="absolute -right-24 -top-24 hidden h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl dark:block animate-pulse" />
                    <div className="absolute -bottom-24 -left-24 hidden h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl dark:block animate-pulse animation-delay-2000" />
                    <div className="absolute right-1/4 top-1/2 hidden h-48 w-48 rounded-full bg-violet-400/10 blur-3xl dark:block" />

                    <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <SectionBadge icon="📋" label="Suivi administratif" />

                            <h1 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight text-slate-950 dark:text-white md:text-5xl lg:text-6xl">
                                Gérez les dossiers
                                <br />
                                <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-cyan-400">
                                    soumis par les candidats
                                </span>
                            </h1>

                            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
                                Par défaut, la liste affiche les dossiers validés.
                                Utilisez les filtres, la recherche et l'export pour travailler plus vite.
                            </p>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-8 shadow-inner dark:border-white/10 dark:from-slate-950 dark:to-slate-900">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">📊</span>
                                <div>
                                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                        Total dossiers
                                    </p>
                                    <p className="text-5xl font-bold text-slate-950 dark:text-white">
                                        {stats.total}
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 flex gap-2">
                                <div className="h-2 flex-1 rounded-full bg-emerald-200 dark:bg-emerald-400/20">
                                    <div
                                        className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-500"
                                        style={{
                                            width: `${stats.total > 0 ? (stats.validated / stats.total) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                    {stats.total > 0 ? Math.round((stats.validated / stats.total) * 100) : 0}% validés
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Filters */}
                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20 transition-all duration-200 hover:shadow-2xl hover:shadow-slate-200/70 dark:hover:shadow-slate-950/30">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-2xl dark:bg-violet-400/10">
                            🔍
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                                Filtres de recherche
                            </h2>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Affinez les résultats par statut, campagne ou mot-clé
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        <div>
                            <label className={labelClass}>Rechercher</label>
                            <div className="relative">
                                <input
                                    value={searchValue}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    placeholder="Nom, email, campagne, ID..."
                                    className={`${inputClass} pl-10`}
                                />
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                                    🔍
                                </span>
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Filtrer par statut</label>
                            <select
                                value={filters.status ?? ''}
                                onChange={(e) => updateFilters({ status: e.target.value })}
                                className={inputClass}
                            >
                                <option value="">Tous les statuts</option>
                                {Object.entries(statusMap).map(([value, item]) => (
                                    <option key={value} value={value}>
                                        {item.icon} {item.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>Filtrer par campagne</label>
                            <select
                                value={filters.campaign ?? ''}
                                onChange={(e) =>
                                    updateFilters({
                                        campaign: e.target.value ? Number(e.target.value) : null,
                                    })
                                }
                                className={inputClass}
                            >
                                <option value="">Toutes les campagnes</option>
                                {campaigns.map((campaign) => (
                                    <option key={campaign.id} value={campaign.id}>
                                        {campaign.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                        <a
                            href="/admin/submissions-agent"
                            className="group inline-flex items-center gap-2 rounded-2xl border border-cyan-200 bg-cyan-50 px-5 py-3 text-sm font-semibold text-cyan-700 transition-all hover:bg-cyan-100 hover:shadow-md dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-200 dark:hover:bg-cyan-400/20"
                        >
                            <span>⚡</span>
                            Saisie RH / Paie
                        </a>

                        <a
                            href={`/admin/submissions?status=${encodeURIComponent(filters.status ?? '')}&campaign=${encodeURIComponent(
                                filters.campaign ?? '',
                            )}&search=${encodeURIComponent(filters.search ?? '')}&export=1`}
                            className="group inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-emerald-600/30 transition-all hover:bg-emerald-500 hover:shadow-2xl hover:shadow-emerald-600/40 hover:-translate-y-0.5 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                        >
                            <span>📥</span>
                            Exporter Excel
                            <span className="transition-transform group-hover:translate-x-0.5">→</span>
                        </a>

                        <button
                            type="button"
                            onClick={() => {
                                setSearchValue('');
                                updateFilters({
                                    status: 'validated',
                                    campaign: null,
                                    search: '',
                                });
                            }}
                            className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all hover:bg-slate-100 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                        >
                            <span className="transition-transform group-hover:rotate-180">🔄</span>
                            Réinitialiser
                        </button>
                    </div>
                </section>

                {/* Submissions Table */}
                <section className={panelClass}>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl dark:bg-emerald-400/10">
                                📄
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                                    Dossiers soumis
                                </h2>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Première étape de consultation avant validation détaillée
                                </p>
                            </div>
                        </div>

                        <span className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                            <span>{submissions.length}</span>
                            <span className="text-slate-300 dark:text-slate-600">·</span>
                            <span>résultat{submissions.length > 1 ? 's' : ''}</span>
                        </span>
                    </div>

                    {submissions.length === 0 ? (
                        <div className="mt-8 rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-12 text-center dark:border-white/10 dark:bg-white/[0.03]">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-4xl shadow-lg dark:bg-white/5">
                                📭
                            </div>

                            <p className="mt-6 text-lg font-semibold text-slate-950 dark:text-white">
                                Aucune inscription trouvée
                            </p>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                                Les dossiers apparaîtront ici après soumission par les candidats.
                                Modifiez les filtres pour voir plus de résultats.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10">
                                    <thead>
                                        <tr className="bg-gradient-to-r from-slate-50 to-white dark:from-white/[0.04] dark:to-transparent">
                                            <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <span></span>
                                                    Candidat
                                                </div>
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <span>📋</span>
                                                    Campagne
                                                </div>
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <span>🏷️</span>
                                                    Statut
                                                </div>
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                <div className="flex items-center gap-2">
                                                    <span>‍💼</span>
                                                    Agent
                                                </div>
                                            </th>
                                            <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white dark:divide-white/5 dark:bg-slate-950/30">
                                        {submissions.map((submission, index) => {
                                            const status = getStatus(submission.status);

                                            return (
                                                <tr
                                                    key={submission.id}
                                                    className="group transition-all duration-200 hover:bg-gradient-to-r hover:from-emerald-50/50 hover:to-transparent dark:hover:from-emerald-400/5 dark:hover:to-transparent"
                                                    style={{
                                                        animationDelay: `${index * 50}ms`,
                                                    }}
                                                >
                                                    <td className="px-6 py-4">
                                                        <div>
                                                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                                                {submission.user?.name || 'Utilisateur inconnu'}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                                {submission.user?.email || 'Email indisponible'}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div>
                                                            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                                {submission.campaign?.title || 'Campagne indisponible'}
                                                            </p>
                                                            {submission.campaign && (
                                                                <p className="mt-0.5 text-xs font-mono text-slate-400 dark:text-slate-500">
                                                                    /{submission.campaign.slug}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all group-hover:scale-105 ${status.badge}`}
                                                        >
                                                            <span
                                                                className={`h-2 w-2 rounded-full ${status.dot} animate-pulse`}
                                                            />
                                                            {status.label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 dark:bg-white/5 dark:text-slate-400">
                                                                {submission.reviewer?.name?.[0] || '?'}
                                                            </div>
                                                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                                                {submission.reviewer?.name || 'Non assigné'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Link
                                                            href={`/admin/submissions/${submission.id}`}
                                                            className="group/link inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 hover:shadow-xl hover:shadow-emerald-600/30 hover:-translate-y-0.5 dark:bg-emerald-500 dark:hover:bg-emerald-400"
                                                        >
                                                            Voir
                                                            <span className="transition-transform group-hover/link:translate-x-0.5">→</span>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
