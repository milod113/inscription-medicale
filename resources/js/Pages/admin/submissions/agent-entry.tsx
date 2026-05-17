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
    agent_status: string;
    submitted_at?: string | null;
    campaign: Campaign | null;
    user: {
        id: number;
        name: string;
        email: string;
    } | null;
    agent_fields_count: number;
    completed_agent_fields_count: number;
    blocked_agent_fields_count: number;
};

type Filters = {
    status?: string;
    campaign?: number | null;
    search?: string;
};

const statusLabels: Record<string, string> = {
    submitted: 'Soumise',
    under_review: 'En revue',
    needs_correction: 'Correction demandee',
    validated: 'Validee',
    rejected: 'Rejetee',
};

const agentStatusLabels: Record<string, string> = {
    pending: 'En attente',
    in_progress: 'En cours',
    completed: 'Complété',
    blocked: 'Bloqué',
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

export default function AgentEntryIndex({
    submissions,
    campaigns,
    filters,
}: {
    submissions: Submission[];
    campaigns: Campaign[];
    filters: Filters;
}) {
    const [searchValue, setSearchValue] = useState(filters.search ?? '');

    const updateFilters = (next: Partial<Filters>) => {
        router.get(
            '/admin/submissions-agent',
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

    return (
        <AdminLayout
            title="Saisie RH / Paie"
            heading="Saisie RH / Paie"
            description="Choisissez un dossier puis ouvrez la page de remplissage des champs réservés à l'administration."
        >
            <div className="space-y-6">
                <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20">
                    <div className="grid gap-4 md:grid-cols-3">
                        <label className="block">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                Recherche
                            </span>
                            <input
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                onBlur={() => updateFilters({ search: searchValue })}
                                placeholder="Nom, email, ID..."
                                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            />
                        </label>

                        <label className="block">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                Campagne
                            </span>
                            <select
                                value={filters.campaign ?? ''}
                                onChange={(e) =>
                                    updateFilters({
                                        campaign: e.target.value ? Number(e.target.value) : null,
                                    })
                                }
                                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            >
                                <option value="">Toutes les campagnes</option>
                                {campaigns.map((campaign) => (
                                    <option key={campaign.id} value={campaign.id}>
                                        {campaign.title}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="block">
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                Statut
                            </span>
                            <select
                                value={filters.status ?? ''}
                                onChange={(e) => updateFilters({ status: e.target.value })}
                                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            >
                                {Object.entries(statusLabels).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                </section>

                <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/60 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20">
                    <div className="border-b border-slate-200 px-6 py-5 dark:border-white/10">
                        <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                            Dossiers à compléter
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Cliquez sur `Remplir` pour ouvrir la fiche du dossier.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 dark:divide-white/10">
                            <thead className="bg-slate-50 dark:bg-white/[0.03]">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Dossier
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Candidat
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Campagne
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Progression
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Suivi agent
                                    </th>
                                    <th className="px-6 py-4 text-right text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                        Action
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                                {submissions.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400"
                                        >
                                            Aucun dossier trouvé pour ces filtres.
                                        </td>
                                    </tr>
                                ) : (
                                    submissions.map((submission) => (
                                        <tr key={submission.id}>
                                            <td className="px-6 py-5">
                                                <div className="text-sm font-semibold text-slate-950 dark:text-white">
                                                    #{submission.id}
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {statusLabels[submission.status] ?? submission.status}
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {formatDate(submission.submitted_at)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="text-sm font-semibold text-slate-950 dark:text-white">
                                                    {submission.user?.name || 'Utilisateur inconnu'}
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                    {submission.user?.email || 'Email indisponible'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-sm text-slate-700 dark:text-slate-200">
                                                {submission.campaign?.title || 'Campagne indisponible'}
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="text-sm font-semibold text-slate-950 dark:text-white">
                                                    {submission.completed_agent_fields_count} / {submission.agent_fields_count}
                                                </div>
                                                <div className="mt-2 h-2 w-40 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500"
                                                        style={{
                                                            width: `${submission.agent_fields_count > 0
                                                                ? (submission.completed_agent_fields_count /
                                                                      submission.agent_fields_count) *
                                                                  100
                                                                : 0}%`,
                                                        }}
                                                    />
                                                </div>
                                                {submission.blocked_agent_fields_count > 0 && (
                                                    <div className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-300">
                                                        {submission.blocked_agent_fields_count} champ(s) bloqué(s)
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                                                    {agentStatusLabels[submission.agent_status] ?? submission.agent_status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Link
                                                    href={`/admin/submissions-agent/${submission.id}`}
                                                    className="inline-flex items-center justify-center rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
                                                >
                                                    Remplir
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
