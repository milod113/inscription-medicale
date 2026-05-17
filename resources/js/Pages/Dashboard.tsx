import AdminLayout from '@/Layouts/AdminLayout';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

type User = {
    id: number;
    name: string;
    email: string;
    is_admin?: boolean;
};

type PageProps = {
    auth: {
        user: User | null;
    };
    availableCampaigns?: Array<{
        id: number;
        title: string;
        slug: string;
        description?: string | null;
        starts_at?: string | null;
        ends_at?: string | null;
        is_open: boolean;
    }>;
        mySubmissions?: Array<{
            id: number;
            status: string;
            review_comment?: string | null;
            submitted_at?: string | null;
            last_saved_at?: string | null;
            review_flags?: {
                missing: number;
                incorrect: number;
            };
        campaign: {
            id: number;
            title: string;
            slug: string;
            status: string;
        } | null;
    }>;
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

function AdminStatCard({
    label,
    value,
    description,
    tone = 'emerald',
}: {
    label: string;
    value: string;
    description: string;
    tone?: 'emerald' | 'cyan' | 'amber' | 'rose';
}) {
    const tones = {
        emerald:
            'border-emerald-400/15 bg-emerald-400/10 text-emerald-700 dark:text-emerald-200',
        cyan: 'border-cyan-400/15 bg-cyan-400/10 text-cyan-700 dark:text-cyan-200',
        amber: 'border-amber-400/15 bg-amber-400/10 text-amber-700 dark:text-amber-200',
        rose: 'border-rose-400/15 bg-rose-400/10 text-rose-700 dark:text-rose-200',
    };

    return (
        <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-5 shadow-lg shadow-slate-200/70 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20">
            <div
                className={[
                    'inline-flex rounded-2xl border px-3 py-1 text-xs font-medium',
                    tones[tone],
                ].join(' ')}
            >
                {label}
            </div>

            <p className="mt-5 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                {value}
            </p>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                {description}
            </p>
        </div>
    );
}

function AdminQuickAction({
    href,
    title,
    description,
    icon,
    primary = false,
}: {
    href: string;
    title: string;
    description: string;
    icon: string;
    primary?: boolean;
}) {
    return (
        <Link
            href={href}
            className={[
                'group rounded-[2rem] border p-5 transition hover:-translate-y-1',
                primary
                    ? 'border-cyan-400/20 bg-cyan-400/10 shadow-lg shadow-cyan-200/30 dark:shadow-cyan-950/20'
                    : 'border-slate-200 bg-white/80 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10',
            ].join(' ')}
        >
            <div className="flex items-start gap-4">
                <div
                    className={[
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl',
                        primary
                            ? 'bg-cyan-400/15 text-cyan-700 dark:text-cyan-200'
                            : 'bg-slate-100 text-slate-900 dark:bg-white/10 dark:text-white',
                    ].join(' ')}
                >
                    {icon}
                </div>

                <div>
                    <h3 className="font-semibold text-slate-950 dark:text-white">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                        {description}
                    </p>
                </div>
            </div>

            <div className="mt-5 text-sm font-medium text-cyan-700 transition group-hover:text-cyan-600 dark:text-cyan-300 dark:group-hover:text-cyan-200">
                Ouvrir {'->'}
            </div>
        </Link>
    );
}

function AdminDashboard() {
    return (
        <AdminLayout
            title="Dashboard"
            heading="Dashboard admin"
            description="Retrouvez vos acces rapides pour gerer les campagnes et piloter les inscriptions."
        >
            <Head title="Dashboard admin" />

            <div className="space-y-8">
                <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-br from-cyan-100 via-sky-50 to-white p-6 shadow-2xl shadow-slate-200/70 lg:p-8 dark:border-white/10 dark:from-cyan-500/15 dark:via-sky-500/10 dark:to-slate-950 dark:shadow-slate-950/30">
                    <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />

                    <div className="relative grid gap-8 lg:grid-cols-[1fr_360px] lg:items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-200">
                                <span className="h-2 w-2 rounded-full bg-cyan-500 dark:bg-cyan-300" />
                                Espace administrateur
                            </div>

                            <h1 className="mt-5 max-w-3xl text-3xl font-bold tracking-tight text-slate-950 md:text-5xl dark:text-white">
                                Pilotez les campagnes et le parcours d'inscription depuis un meme espace.
                            </h1>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 md:text-base dark:text-slate-300">
                                Creez des campagnes, structurez les formulaires, publiez les concours et
                                suivez l'ensemble des inscriptions avec une interface plus claire et plus moderne.
                            </p>

                            <div className="mt-7 flex flex-wrap gap-3">
                                <Link
                                    href="/admin/campaigns"
                                    className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-300/40 transition hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400 dark:shadow-cyan-950/30"
                                >
                                    Voir les campagnes
                                </Link>

                                <Link
                                    href="/admin/campaigns/create"
                                    className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
                                >
                                    Nouvelle campagne
                                </Link>
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200 bg-white/75 p-5 backdrop-blur dark:border-white/10 dark:bg-slate-950/50">
                            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                                Statut du compte
                            </p>

                            <div className="mt-4 rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-2xl text-cyan-700 dark:text-cyan-200">
                                        OK
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-950 dark:text-white">
                                            Connecte en admin
                                        </p>
                                        <p className="text-sm text-cyan-700/80 dark:text-cyan-200/80">
                                            Droits d'administration actifs
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 space-y-3">
                                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                                    <span className="text-sm text-slate-500 dark:text-slate-400">
                                        Gestion campagnes
                                    </span>
                                    <span className="text-sm font-medium text-cyan-600 dark:text-cyan-300">
                                        Active
                                    </span>
                                </div>

                                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                                    <span className="text-sm text-slate-500 dark:text-slate-400">
                                        Formulaires dynamiques
                                    </span>
                                    <span className="text-sm font-medium text-emerald-600 dark:text-emerald-300">
                                        Disponible
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    <AdminStatCard
                        label="Campagnes"
                        value="Gestion"
                        description="Creez, publiez et fermez les campagnes d'inscription."
                        tone="cyan"
                    />

                    <AdminStatCard
                        label="Formulaires"
                        value="Dynamiques"
                        description="Ajoutez les champs selon les besoins de chaque annee."
                        tone="emerald"
                    />

                    <AdminStatCard
                        label="Statuts"
                        value="Suivi"
                        description="Preparez le traitement des dossiers acceptes ou refuses."
                        tone="amber"
                    />

                    <AdminStatCard
                        label="Securite"
                        value="Admin"
                        description="Acces reserve aux utilisateurs avec droits administrateur."
                        tone="rose"
                    />
                </section>

                <section className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2">
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                                    Acces rapides
                                </h2>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Les actions principales de votre back-office.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <AdminQuickAction
                                href="/admin/campaigns"
                                icon="[]"
                                title="Gerer les campagnes"
                                description="Consultez la liste des campagnes, modifiez leur statut et ouvrez leurs formulaires."
                                primary
                            />

                            <AdminQuickAction
                                href="/admin/campaigns/create"
                                icon="+"
                                title="Creer une campagne"
                                description="Preparez une nouvelle periode d'inscription avec ses dates et sa description."
                            />

                            <AdminQuickAction
                                href="/admin/campaigns"
                                icon="{}"
                                title="Composer les champs"
                                description="Ajoutez nom, prenom, specialite, fichiers et choix multiples selon le besoin."
                            />

                            <AdminQuickAction
                                href="/dashboard"
                                icon="*"
                                title="Centre de controle"
                                description="Revenez au tableau de bord principal de l'application."
                            />
                        </div>
                    </div>

                    <div className="rounded-[2rem] border border-slate-200 bg-white/85 p-6 shadow-lg shadow-slate-200/70 dark:border-white/10 dark:bg-slate-950/45 dark:shadow-slate-950/20">
                        <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                            Workflow recommande
                        </h2>

                        <div className="mt-6 space-y-5">
                            {[
                                {
                                    step: '01',
                                    title: 'Creer une campagne',
                                    text: 'Definissez le titre, la periode et la description.',
                                },
                                {
                                    step: '02',
                                    title: 'Ajouter les champs',
                                    text: 'Construisez le formulaire selon les documents demandes.',
                                },
                                {
                                    step: '03',
                                    title: 'Publier',
                                    text: "Passez le statut a publie pour ouvrir les inscriptions.",
                                },
                                {
                                    step: '04',
                                    title: 'Suivre les dossiers',
                                    text: 'Consultez ensuite les inscriptions recues.',
                                },
                            ].map((item) => (
                                <div key={item.step} className="flex gap-4">
                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-xs font-bold text-cyan-700 dark:text-cyan-200">
                                        {item.step}
                                    </div>

                                    <div>
                                        <p className="font-semibold text-slate-950 dark:text-white">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                            {item.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}

function UserDashboard() {
    const { availableCampaigns = [], mySubmissions = [] } = usePage<PageProps>().props;
    const openCampaigns = availableCampaigns.filter((campaign) => campaign.is_open);

    const submissionStatusLabels: Record<string, string> = {
        draft: 'Brouillon',
        submitted: 'Soumise',
        under_review: 'En revue',
        needs_correction: 'Correction demandee',
        validated: 'Validee',
        rejected: 'Rejetee',
    };

    const submissionStatusClasses: Record<string, string> = {
        draft: 'bg-slate-200 text-slate-700',
        submitted: 'bg-sky-100 text-sky-700',
        under_review: 'bg-amber-100 text-amber-700',
        needs_correction: 'bg-orange-100 text-orange-700',
        validated: 'bg-emerald-100 text-emerald-700',
        rejected: 'bg-rose-100 text-rose-700',
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-semibold leading-tight text-gray-900">
                        Tableau de bord
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Suivez vos inscriptions et completez vos informations.
                    </p>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.14),_transparent_28%),linear-gradient(135deg,_#020617_0%,_#0f172a_46%,_#164e63_100%)]" />
                    <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:72px_72px]" />
                </div>

                <div className="relative mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
                    <section className="rounded-[2rem] border border-white/10 bg-white/8 p-6 shadow-[0_25px_80px_rgba(2,6,23,0.25)] backdrop-blur-xl lg:p-8">
                        <div className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-center">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100">
                                    Espace candidat
                                </div>

                                <h1 className="mt-6 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
                                    Votre espace personnel pour suivre les campagnes et vos dossiers.
                                </h1>

                                <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-200/80 md:text-base">
                                    Consultez les concours publies, deposez votre dossier et suivez l'etat de
                                    vos inscriptions depuis une interface plus lisible et coherente.
                                </p>

                                <div className="mt-7 flex flex-wrap gap-3">
                                    <Link
                                        href="/"
                                        className="inline-flex items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-cyan-50 dark:bg-slate-100"
                                    >
                                        Voir l'accueil
                                    </Link>

                                    <Link
                                        href="/profile"
                                        className="inline-flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/15"
                                    >
                                        Mon profil
                                    </Link>
                                </div>
                            </div>

                            <div className="rounded-[2rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
                                <p className="text-sm text-cyan-50/80">Resume rapide</p>

                                <div className="mt-4 space-y-3">
                                    <div className="rounded-2xl bg-white/10 px-4 py-3">
                                        <p className="text-sm text-cyan-50/70">Concours ouverts</p>
                                        <p className="mt-1 text-3xl font-bold text-white">{openCampaigns.length}</p>
                                    </div>

                                    <div className="rounded-2xl bg-white/10 px-4 py-3">
                                        <p className="text-sm text-cyan-50/70">Mes inscriptions</p>
                                        <p className="mt-1 text-3xl font-bold text-white">{mySubmissions.length}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid gap-5 lg:grid-cols-3">
                        <div className="rounded-[2rem] border border-white/10 bg-white/92 p-6 shadow-xl shadow-slate-950/10 backdrop-blur-xl dark:bg-slate-900/90 lg:col-span-2">
                            <div className="flex items-end justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-950 dark:text-white">Concours disponibles</h2>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">
                                        Campagnes publiees que vous pouvez consulter ou rejoindre.
                                    </p>
                                </div>
                            </div>

                            {availableCampaigns.length === 0 ? (
                                <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-white/10 dark:bg-slate-800/70">
                                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                                        Aucun concours publie pour le moment
                                    </p>
                                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">
                                        Les nouvelles campagnes apparaitront ici des leur publication.
                                    </p>
                                </div>
                            ) : (
                                <div className="mt-6 grid gap-4">
                                    {availableCampaigns.map((campaign) => (
                                        <div
                                            key={campaign.id}
                                            className="rounded-3xl border border-slate-200 bg-slate-50 p-5 transition hover:border-cyan-200 hover:shadow-md dark:border-white/10 dark:bg-slate-800/70"
                                        >
                                            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                                <div className="max-w-2xl">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                                                            {campaign.title}
                                                        </h3>
                                                        <span
                                                            className={[
                                                                'rounded-full px-3 py-1 text-xs font-semibold',
                                                                campaign.is_open
                                                                    ? 'bg-emerald-100 text-emerald-700'
                                                                    : 'bg-amber-100 text-amber-700',
                                                            ].join(' ')}
                                                        >
                                                            {campaign.is_open ? 'Ouverte' : 'Publiee'}
                                                        </span>
                                                    </div>

                                                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                                        {campaign.description ||
                                                            "Aucune description n'a ete ajoutee pour cette campagne."}
                                                    </p>

                                                    <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500 dark:text-slate-400">
                                                        <span>Debut: {formatDate(campaign.starts_at)}</span>
                                                        <span>Fin: {formatDate(campaign.ends_at)}</span>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-3">
                                                    <Link
                                                        href={route('registrations.show', campaign.slug)}
                                                        className="rounded-2xl bg-gradient-to-r from-cyan-600 via-sky-600 to-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:from-cyan-500 hover:via-sky-500 hover:to-emerald-400"
                                                    >
                                                        {campaign.is_open ? "S'inscrire" : 'Voir la campagne'}
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="rounded-[2rem] border border-white/10 bg-white/92 p-6 shadow-xl shadow-slate-950/10 backdrop-blur-xl dark:bg-slate-900/90">
                            <h2 className="text-xl font-bold text-slate-950 dark:text-white">Mes inscriptions</h2>

                            <div className="mt-5 space-y-3">
                                {mySubmissions.length === 0 ? (
                                    <div className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-800/70">
                                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                            Aucune inscription pour le moment
                                        </p>
                                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                            Vos dossiers soumis apparaitront ici campagne par campagne.
                                        </p>
                                    </div>
                                ) : (
                                    mySubmissions.map((submission) => (
                                        <div key={submission.id} className="rounded-3xl bg-slate-50 p-4 dark:bg-slate-800/70">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                                        {submission.campaign?.title || 'Campagne indisponible'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                                        {submission.status === 'draft'
                                                            ? `Derniere sauvegarde ${formatDate(submission.last_saved_at)}`
                                                            : `Soumise le ${formatDate(submission.submitted_at)}`}
                                                    </p>
                                                </div>

                                                <span
                                                    className={[
                                                        'rounded-full px-3 py-1 text-xs font-semibold',
                                                        submissionStatusClasses[submission.status] ||
                                                            'bg-slate-100 text-slate-700',
                                                    ].join(' ')}
                                                >
                                                    {submissionStatusLabels[submission.status] || submission.status}
                                                </span>
                                            </div>

                                            {!!submission.review_flags &&
                                                (submission.review_flags.missing > 0 ||
                                                    submission.review_flags.incorrect > 0) && (
                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {submission.review_flags.missing > 0 && (
                                                            <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
                                                                {submission.review_flags.missing} champ(s) manquant(s)
                                                            </span>
                                                        )}
                                                        {submission.review_flags.incorrect > 0 && (
                                                            <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                                                                {submission.review_flags.incorrect} champ(s) a corriger
                                                            </span>
                                                        )}
                                                    </div>
                                                )}

                                            {submission.review_comment && (
                                                <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                                    {submission.review_comment}
                                                </p>
                                            )}

                                            {submission.campaign && (
                                                <div className="mt-3 flex flex-wrap gap-3">
                                                    <Link
                                                        href={route(
                                                            'registrations.submissions.show',
                                                            submission.id,
                                                        )}
                                                        className="inline-flex text-sm font-medium text-cyan-700 hover:text-cyan-600"
                                                    >
                                                        {submission.status === 'draft' ||
                                                        submission.status === 'needs_correction'
                                                            ? 'Ouvrir ma candidature'
                                                            : 'Voir mon formulaire'}
                                                    </Link>

                                                    {(submission.status === 'draft' ||
                                                        submission.status === 'needs_correction') && (
                                                        <Link
                                                            href={route(
                                                                'registrations.show',
                                                                submission.campaign.slug,
                                                            )}
                                                            className="inline-flex text-sm font-medium text-slate-600 hover:text-slate-500"
                                                        >
                                                            Reprendre le formulaire
                                                        </Link>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

export default function Dashboard() {
    const { auth } = usePage<PageProps>().props;

    if (auth.user?.is_admin) {
        return <AdminDashboard />;
    }

    return <UserDashboard />;
}
