import AdminLayout from '@/Layouts/AdminLayout';
import { Link, router } from '@inertiajs/react';
import { useMemo, useState, useEffect } from 'react';

type Campaign = {
    id: number;
    title: string;
    slug: string;
    status: string;
    starts_at?: string | null;
    ends_at?: string | null;
};

const statusStyles: Record<string, { label: string; badge: string; dot: string; icon: string }> = {
    draft: {
        label: 'Brouillon',
        badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
        dot: 'bg-amber-500 dark:bg-amber-400',
        icon: '📝',
    },
    published: {
        label: 'Publiée',
        badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
        dot: 'bg-emerald-500 dark:bg-emerald-400',
        icon: '✨',
    },
    closed: {
        label: 'Fermée',
        badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
        dot: 'bg-rose-500 dark:bg-rose-400',
        icon: '🔒',
    },
};

function getStatusStyle(status: string) {
    return statusStyles[status] ?? {
        label: status,
        badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        dot: 'bg-slate-500 dark:bg-slate-400',
        icon: '📄',
    };
}

function formatDate(value?: string | null) {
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

// Animation component for cards
const AnimatedCard = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${className}`}>
        {children}
    </div>
);

export default function CampaignIndex({ campaigns }: { campaigns: Campaign[] }) {
    const [search, setSearch] = useState('');
    const [activeStatus, setActiveStatus] = useState('all');
    const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const deleteCampaign = (id: number) => {
        if (confirm('⚠️ Supprimer définitivement cette campagne ? Cette action est irréversible.')) {
            setIsLoading(true);
            router.delete(`/admin/campaigns/${id}`, {
                onFinish: () => setIsLoading(false),
            });
        }
    };

    const stats = useMemo(() => ({
        total: campaigns.length,
        published: campaigns.filter((c) => c.status === 'published').length,
        draft: campaigns.filter((c) => c.status === 'draft').length,
        closed: campaigns.filter((c) => c.status === 'closed').length,
    }), [campaigns]);

    const filteredCampaigns = useMemo(() => {
        return campaigns.filter((campaign) => {
            const q = search.toLowerCase();

            return (
                (campaign.title.toLowerCase().includes(q) ||
                    campaign.slug.toLowerCase().includes(q)) &&
                (activeStatus === 'all' || campaign.status === activeStatus)
            );
        });
    }, [campaigns, search, activeStatus]);

    const copyPublicLink = async (slug: string) => {
        const url = `${window.location.origin}/inscriptions/${slug}`;

        try {
            await navigator.clipboard.writeText(url);
        } catch {
            const textarea = document.createElement('textarea');
            textarea.value = url;
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }

        setCopiedSlug(slug);
        setTimeout(() => setCopiedSlug(null), 2000);
    };

    const filters = [
        { key: 'all', label: 'Toutes', count: stats.total, icon: '🎯' },
        { key: 'published', label: 'Publiées', count: stats.published, icon: '✨' },
        { key: 'draft', label: 'Brouillons', count: stats.draft, icon: '📝' },
        { key: 'closed', label: 'Fermées', count: stats.closed, icon: '🔒' },
    ];

    const statCards = [
        { label: 'Total campagnes', value: stats.total, icon: '📊', gradient: 'from-blue-500 to-cyan-500' },
        { label: 'Publiées', value: stats.published, icon: '✨', gradient: 'from-emerald-500 to-teal-500' },
        { label: 'Brouillons', value: stats.draft, icon: '📝', gradient: 'from-amber-500 to-orange-500' },
        { label: 'Fermées', value: stats.closed, icon: '🔒', gradient: 'from-rose-500 to-pink-500' },
    ];

    return (
        <AdminLayout
            title="Campagnes"
            heading="Campagnes d'inscription"
            description="Créez, publiez et gérez les campagnes d'inscription depuis un espace admin centralisé."
        >
            <div className="space-y-8">
                {/* Hero Section with Glassmorphism */}
                <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-white to-slate-50 shadow-2xl shadow-slate-200/50 backdrop-blur-sm dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:shadow-slate-950/30">
                    <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-800/20" />
                    <div className="absolute -right-32 -top-32 h-64 w-64 rounded-full bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 blur-3xl" />
                    <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-gradient-to-tr from-blue-400/20 to-purple-400/20 blur-3xl" />

                    <div className="relative p-8 lg:p-10">
                        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-sm font-semibold text-emerald-700 backdrop-blur-sm dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <span className="relative flex h-2 w-2">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75 dark:bg-emerald-400" />
                                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-500" />
                                    </span>
                                    Gestion administrative
                                </div>

                                <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white md:text-5xl lg:text-6xl">
                                    Gérez vos campagnes
                                    <span className="bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-cyan-400">
                                        {" "}d'inscription
                                    </span>
                                </h1>

                                <p className="max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                                    Créez une campagne, ajoutez des champs dynamiques,
                                    publiez le formulaire et suivez les inscriptions des médecins résidents
                                    en temps réel.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                                <Link
                                    href="/admin/campaigns/create"
                                    className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition-all hover:scale-105 hover:shadow-xl dark:from-emerald-500 dark:to-emerald-400"
                                >
                                    <span className="relative z-10 flex items-center gap-2">
                                        <span className="text-xl">+</span>
                                        Nouvelle campagne
                                    </span>
                                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-500 group-hover:translate-x-full" />
                                </Link>

                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-700 backdrop-blur-sm transition-all hover:bg-white hover:shadow-lg dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                                >
                                    ← Retour dashboard
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats Cards with Glass Effect */}
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {statCards.map((stat, index) => (
                        <AnimatedCard key={stat.label}>
                            <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.gradient} p-6 shadow-lg transition-all hover:shadow-2xl`}>
                                <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-white/20 blur-2xl transition-all group-hover:scale-150" />
                                <div className="relative flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-white/80">{stat.label}</p>
                                        <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
                                    </div>
                                    <div className="text-4xl opacity-80">{stat.icon}</div>
                                </div>
                                <div className="relative mt-3 h-1 w-full overflow-hidden rounded-full bg-white/20">
                                    <div 
                                        className="h-full rounded-full bg-white/40 transition-all duration-1000"
                                        style={{ width: `${(stat.value / stats.total) * 100}%` }}
                                    />
                                </div>
                            </div>
                        </AnimatedCard>
                    ))}
                </div>

                {/* Search and Filters Section */}
                <section className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-lg backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/50">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative flex-1">
                            <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500">
                                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher par titre ou slug..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-emerald-400/50 dark:focus:bg-white/10"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {filters.map((filter) => {
                                const isActive = activeStatus === filter.key;

                                return (
                                    <button
                                        key={filter.key}
                                        type="button"
                                        onClick={() => setActiveStatus(filter.key)}
                                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                                            isActive
                                                ? 'bg-slate-900 text-white shadow-lg dark:bg-white dark:text-slate-900'
                                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                                        }`}
                                    >
                                        <span>{filter.icon}</span>
                                        <span>{filter.label}</span>
                                        <span className={`ml-1 rounded-full px-2 py-0.5 text-xs ${
                                            isActive 
                                                ? 'bg-white/20 text-white dark:bg-slate-900/20' 
                                                : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                                        }`}>
                                            {filter.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Campaigns Grid */}
                {filteredCampaigns.length === 0 ? (
                    <section className="rounded-2xl border border-dashed border-slate-300 bg-white/50 p-12 text-center backdrop-blur-sm dark:border-white/10 dark:bg-slate-950/30">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 text-4xl dark:from-white/10 dark:to-white/5">
                            📋
                        </div>
                        <h2 className="mt-6 text-2xl font-semibold text-slate-900 dark:text-white">
                            Aucune campagne trouvée
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-400">
                            Modifiez votre recherche ou créez une nouvelle campagne d'inscription.
                        </p>
                        <Link
                            href="/admin/campaigns/create"
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl dark:from-emerald-500 dark:to-emerald-400"
                        >
                            <span>+</span>
                            Créer une campagne
                        </Link>
                    </section>
                ) : (
                    <div className="grid gap-6 md:grid-cols-2">
                        {filteredCampaigns.map((campaign) => {
                            const status = getStatusStyle(campaign.status);

                            return (
                                <AnimatedCard key={campaign.id}>
                                    <article className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-lg transition-all hover:shadow-2xl dark:border-white/10 dark:bg-slate-950/50">
                                        {/* Animated gradient border */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                                        
                                        {/* Content */}
                                        <div className="relative space-y-5">
                                            <div className="flex items-start justify-between">
                                                <div className="space-y-3">
                                                    <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${status.badge}`}>
                                                        <span className={`relative flex h-2 w-2`}>
                                                            <span className={`absolute inline-flex h-full w-full animate-ping rounded-full ${status.dot} opacity-75`} />
                                                            <span className={`relative inline-flex h-2 w-2 rounded-full ${status.dot}`} />
                                                        </span>
                                                        <span>{status.icon}</span>
                                                        {status.label}
                                                    </div>

                                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                        {campaign.title}
                                                    </h2>

                                                    <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.102m1.858-2.828a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.102" />
                                                        </svg>
                                                        <code className="rounded bg-slate-100 px-2 py-1 text-xs dark:bg-white/5">
                                                            /inscriptions/{campaign.slug}
                                                        </code>
                                                    </div>
                                                </div>

                                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                                                    #{campaign.id}
                                                </div>
                                            </div>

                                            {/* Date Grid */}
                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {[
                                                    { label: '📅 Date début', value: campaign.starts_at },
                                                    { label: '🏁 Date fin', value: campaign.ends_at },
                                                ].map((item) => (
                                                    <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-white/10 dark:bg-white/[0.02]">
                                                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                            {item.label}
                                                        </p>
                                                        <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                            {formatDate(item.value)}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-5 dark:border-white/10">
                                                <Link
                                                    href={`/admin/campaigns/${campaign.id}/edit`}
                                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:scale-105 hover:shadow-lg dark:from-emerald-500 dark:to-emerald-400"
                                                >
                                                    ✏️ Modifier
                                                </Link>

                                                <a
                                                    href={`/inscriptions/${campaign.slug}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all hover:scale-105 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                                                >
                                                    👁️ Voir formulaire
                                                </a>

                                                <button
                                                    type="button"
                                                    onClick={() => copyPublicLink(campaign.slug)}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-2.5 text-sm font-semibold text-cyan-700 transition-all hover:scale-105 hover:shadow-md dark:border-cyan-500/20 dark:bg-cyan-500/10 dark:text-cyan-400"
                                                >
                                                    {copiedSlug === campaign.slug ? (
                                                        <>
                                                            ✅ Copié!
                                                        </>
                                                    ) : (
                                                        <>
                                                            🔗 Copier lien
                                                        </>
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => deleteCampaign(campaign.id)}
                                                    disabled={isLoading}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition-all hover:scale-105 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400"
                                                >
                                                    🗑️ Supprimer
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                </AnimatedCard>
                            );
                        })}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}